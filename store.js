/* Stockage privé par utilisateur : cache localStorage + base de l'artifact.
   Une écriture est appliquée tout de suite, mise en file sur disque, puis envoyée.
   Tant qu'elle n'est pas confirmée, aucun instantané distant ne la remplace.
   Clés disque : pts1:last, pts1:<uid>:d:<id> (document), pts1:<uid>:q:<id> (en attente), pts1:<uid>:s (déjà lu en ligne). */
(function () {
  'use strict';
  const ROOT = 'pts1:', ANON = 'anon';
  const ID_OK = /^[A-Za-z0-9][A-Za-z0-9_.~:@+-]{0,199}$/;
  const PERMANENT = ['invalid_argument', 'transform_error', 'quota_exceeded'];
  const CLOSED = ['revoked', 'not_granted', 'capability_disabled', 'capability_removed'];
  const LOAD_MS = 10000, DEBOUNCE_MS = 400, MAX_DELAY = 60000, PARALLEL = 3;

  let uid = ANON, sure = false;            // sure : identité confirmée pour cette visite
  let docs = Object.create(null);          // vue locale, écritures en attente comprises
  let queue = Object.create(null);         // id -> {n, op:'put'|'del', v, blind, saved, bad}
  let early = Object.create(null);         // état d'avant les écritures faites sans identité confirmée
  const gone = Object.create(null);        // suppressions de cette visite
  const flying = Object.create(null);
  let synced = false, col = null, unsub = null;
  let diskOk = true, settled = false, cloudOk = false, seen = false, dead = false;
  let fails = 0, subFails = 0, sendTimer = null, waiting = false, subTimer = null;
  let cb = null, scheduled = false, inCb = false, lastStatus = 'chargement', opened = null, seq = 0;

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  // Comparaison indépendante de l'ordre des clés.
  function canon(o) {
    if (Array.isArray(o)) return '[' + o.map(canon).join() + ']';
    if (isObj(o)) return '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + canon(o[k])).join() + '}';
    return JSON.stringify(o);
  }
  const same = (a, b) => canon(a) === canon(b);

  // ---------- disque ----------
  function write(key, val) {
    try { window.localStorage.setItem(ROOT + key, JSON.stringify(val)); diskOk = true; return true; }
    catch (e) { diskOk = false; return false; }
  }
  function read(key) {
    try { const s = window.localStorage.getItem(ROOT + key); return s === null ? null : JSON.parse(s); }
    catch (e) { return null; }
  }
  function erase(key) { try { window.localStorage.removeItem(ROOT + key); } catch (e) { /* indisponible */ } }
  function diskKeys(prefix) {
    const out = [];
    try {
      const ls = window.localStorage;
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.startsWith(ROOT + prefix)) out.push(k.slice(ROOT.length));
      }
    } catch (e) { diskOk = false; }
    return out;
  }
  function saveDoc(id) { if (docs[id]) write(uid + ':d:' + id, docs[id]); else erase(uid + ':d:' + id); }
  function saveEntry(id) {
    const e = queue[id], key = uid + ':q:' + id;
    if (!e) return erase(key);
    e.saved = write(key, { n: e.n, op: e.op, v: e.v, blind: e.blind, base: e.base });
    // Quota plein : une ancienne version sur disque ne doit pas passer pour la plus récente.
    if (!e.saved) erase(key);
  }
  function loadBucket(who) {
    uid = who; docs = Object.create(null); queue = Object.create(null);
    synced = read(who + ':s') === 1;
    const d = who + ':d:', q = who + ':q:';
    diskKeys(d).forEach((k) => { const v = read(k); if (isObj(v)) docs[k.slice(d.length)] = v; });
    diskKeys(q).forEach((k) => {
      const e = read(k), id = k.slice(q.length);
      if (!e || !e.n || (e.op === 'put' && !isObj(e.v))) return;
      queue[id] = { n: e.n, op: e.op, v: e.v, blind: !!e.blind, base: e.base || null, saved: true };
      if (e.op === 'put') docs[id] = e.v; else delete docs[id];
    });
  }

  // ---------- état et notification ----------
  function status() {
    const refused = Object.keys(queue).some((id) => queue[id].bad);
    if (cloudOk && !dead && !refused) return 'cloud';
    if (!settled) return 'chargement';
    return diskOk ? 'local' : 'memoire';
  }
  function notify() {
    // Une écriture faite pendant cb() ne relance pas cb() : pas de boucle de rendu.
    if (scheduled || inCb || !cb) return;
    scheduled = true;
    Promise.resolve().then(() => {
      scheduled = false; lastStatus = status(); inCb = true;
      try { cb(); } catch (e) { console.error(e); } finally { inCb = false; }
    });
  }
  function checkStatus() { if (status() !== lastStatus) notify(); }

  // ---------- écritures ----------
  function enqueue(id, op, v, blind) {
    const old = queue[id];
    queue[id] = { n: Date.now().toString(36) + '-' + (++seq) + '-' + Math.random().toString(36).slice(2, 8),
      op: op, v: v, blind: old ? old.blind : blind, base: old ? old.base : (blind ? null : docs[id] || null) };
    if (op === 'put') { docs[id] = v; delete gone[id]; } else { delete docs[id]; gone[id] = true; }
    saveDoc(id); saveEntry(id);
  }
  function change(id, op, v) {
    if (!sure && !(id in early)) early[id] = { doc: docs[id] || null, entry: queue[id] || null };
    // « blind » : document modifié sans que la base ait jamais répondu à cet appareil.
    enqueue(id, op, v, !synced);
    notify(); later(DEBOUNCE_MS);
  }
  function put(id, obj) {
    if (!ID_OK.test(id) || !isObj(obj)) return false;
    let v;
    try { v = clone(obj); } catch (e) { return false; }
    if (docs[id] && same(docs[id], v)) return true;
    change(id, 'put', v);
    return true;
  }
  function del(id) {
    if (!ID_OK.test(id)) return false;
    // Avant la première lecture, le document peut exister en ligne sans être connu ici.
    if (!docs[id] && (synced || queue[id])) return true;
    change(id, 'del', null);
    return true;
  }

  // Réunion à trois : base = version de départ de l'appareil, local = sa version, remote = en ligne.
  // Vrai conflit : l'appareil gagne, sauf pour 'plan' (budget déjà calculé ailleurs).
  function merge(base, local, remote, mine) {
    if (Array.isArray(local) && Array.isArray(remote)) {
      const sansId = (l) => !l.some((x) => isObj(x) && x.i);
      if (Array.isArray(base) && sansId(base) && sansId(local) && sansId(remote)) return same(local, base) || (!mine && !same(remote, base)) ? remote : local;
      const key = (x) => (isObj(x) && x.i ? 'i:' + x.i : canon(x));
      const map = (l) => new Map((Array.isArray(l) ? l : []).map((x) => [key(x), x]));
      const B = map(base), L = map(local), R = map(remote), out = [];
      R.forEach((x, k) => {
        if (!L.has(k)) { if (!B.has(k)) out.push(x); }
        else out.push(B.has(k) && same(L.get(k), B.get(k)) ? x : B.has(k) && 'ok' in x ? merge(B.get(k), L.get(k), x, mine) : L.get(k));
      });
      L.forEach((x, k) => { if (!R.has(k) && !(B.has(k) && same(x, B.get(k)))) out.push(x); });
      return out;
    }
    if (isObj(local) && isObj(remote)) {
      const b = isObj(base) ? base : {}, out = {};
      new Set(Object.keys(remote).concat(Object.keys(local))).forEach((k) => {
        const v = k in local && k in remote ? merge(b[k], local[k], remote[k], mine)
          : k in local ? (k in b && same(b[k], local[k]) ? undefined : local[k])
          : (k in b && same(b[k], remote[k]) ? undefined : remote[k]);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    if (same(local, base === undefined ? null : base)) return remote;
    if (same(remote, base === undefined ? null : base)) return local;
    return mine ? local : remote;
  }
  function rebase(id, remote) {
    const e = queue[id];
    e.blind = false;
    if (e.op === 'put' && remote && !same(remote, e.base || null)) {
      const m = clone(merge(e.base || {}, e.v, remote, id !== 'plan'));
      if (!same(m, e.v)) { e.v = m; docs[id] = m; saveDoc(id); notify(); }
    }
    e.base = remote ? clone(remote) : null;
    saveEntry(id);
  }

  // ---------- envoi ----------
  function later(ms) {
    if (waiting || !col || dead) return;
    window.clearTimeout(sendTimer);
    sendTimer = window.setTimeout(flush, ms);
  }
  function backoff(n) { return Math.min(MAX_DELAY, 1000 * Math.pow(2, n)) * (0.75 + Math.random() / 2); }
  function pause() {
    if (waiting || dead) return;
    window.clearTimeout(sendTimer);
    waiting = true;
    sendTimer = window.setTimeout(() => { waiting = false; flush(); }, backoff(fails++));
  }
  function flush() {
    if (!col || dead || waiting) return;
    for (const id of Object.keys(queue)) {
      if (Object.keys(flying).length >= PARALLEL) return;
      if (!flying[id] && !queue[id].bad) send(id);
    }
  }
  async function send(id) {
    let e = queue[id];
    // Un autre onglet a pu confirmer ou remplacer cette écriture : le disque fait foi.
    if (e.saved && diskOk) {
      const disk = read(uid + ':q:' + id);
      if (!disk) { delete queue[id]; return checkStatus(); }
      if (disk.n !== e.n) {
        e = queue[id] = Object.assign(disk, { saved: true });
        if (e.op === 'put') docs[id] = e.v; else delete docs[id];
        notify();
      }
    }
    flying[id] = true;
    const n = e.n;
    let failed = false;
    try {
      const ref = col.doc(id);
      if (e.op === 'put' || e.blind) {
        const snap = await ref.get();
        if (snap.metadata && snap.metadata.fromCache) throw { code: 'unavailable' };
        if (queue[id] && queue[id].n === n) rebase(id, snap.exists ? snap.data() : null);
      }
      if (queue[id] && queue[id].n === n) {
        const sent = e.op === 'put' ? clone(e.v) : null;
        if (sent) await ref.set(sent); else await ref.delete();
        fails = 0;
        if (seen) cloudOk = true;
        if (queue[id] && queue[id].n === n) {
          delete queue[id];
          const disk = read(uid + ':q:' + id);
          if (disk && disk.n === n) erase(uid + ':q:' + id);
        } else if (queue[id]) { queue[id].base = sent; queue[id].blind = false; saveEntry(id); }
      }
    } catch (err) {
      failed = true;
      const code = err && err.code;
      if (CLOSED.includes(code)) close();
      else if (PERMANENT.includes(code) || err instanceof TypeError) {
        // Refus définitif : gardé sur l'appareil, retenté à la prochaine visite.
        if (queue[id] && queue[id].n === n) queue[id].bad = true;
        failed = false;
      } else { cloudOk = false; settled = true; }
    }
    delete flying[id];
    checkStatus();
    if (failed) pause(); else flush();
  }
  function close() {
    dead = true; settled = true; cloudOk = false;
    window.clearTimeout(sendTimer); window.clearTimeout(subTimer);
    if (unsub) { try { unsub(); } catch (e) { /* déjà fermé */ } unsub = null; }
    checkStatus();
  }

  // ---------- réception ----------
  function onSnap(snap) {
    const cached = !!(snap.metadata && snap.metadata.fromCache);
    let changed = false;
    if (cached) {
      // Copie non confirmée : elle peut compléter un cache vierge, jamais effacer ni remplacer.
      if (!synced) snap.docs.forEach((d) => {
        if (!d.exists || docs[d.id] || queue[d.id] || gone[d.id]) return;
        docs[d.id] = clone(d.data()); changed = true;
      });
      if (seen) { cloudOk = false; settled = true; }
    } else {
      const remote = Object.create(null);
      snap.docs.forEach((d) => { if (d.exists) remote[d.id] = d.data(); });
      Object.keys(queue).forEach((id) => { if (queue[id].blind) rebase(id, remote[id] || null); });
      Object.keys(remote).forEach((id) => {
        if (queue[id] || (docs[id] && same(docs[id], remote[id]))) return;
        docs[id] = clone(remote[id]); saveDoc(id); changed = true;
      });
      Object.keys(docs).forEach((id) => {
        if (queue[id] || remote[id]) return;
        delete docs[id]; saveDoc(id); changed = true;
      });
      if (!synced) {
        synced = true; write(uid + ':s', 1);
        Object.keys(docs).forEach(saveDoc);
      }
      seen = true; cloudOk = true; settled = true; subFails = 0;
      later(0);
    }
    if (changed) notify(); else checkStatus();
  }
  function subscribe() {
    if (dead) return;
    unsub = col.onSnapshot(onSnap, (err) => {
      unsub = null;
      const code = err && err.code;
      if (CLOSED.includes(code) || code === 'invalid_argument') return close();
      // Abonnement terminé par une panne passagère : seul un nouvel abonnement le relance.
      cloudOk = false; settled = true; checkStatus();
      subTimer = window.setTimeout(subscribe, backoff(2 + subFails++));
    });
  }

  // ---------- identité ----------
  function adopt(id) {
    if (id !== uid) {
      const moved = Object.create(null), from = uid;
      if (from === ANON) {
        // Saisies faites ici avant toute identité : rattachées à la personne connectée.
        Object.keys(queue).forEach((k) => { if (queue[k].op === 'put') moved[k] = queue[k].v; });
        diskKeys(ANON + ':').forEach(erase);
      } else {
        // Cache d'une autre personne : on le remet tel quel et on n'emporte rien qui en dérive.
        Object.keys(early).forEach((k) => {
          if (!early[k].doc && docs[k]) moved[k] = docs[k];
          if (early[k].doc) docs[k] = early[k].doc; else delete docs[k];
          if (early[k].entry) queue[k] = early[k].entry; else delete queue[k];
          saveDoc(k); saveEntry(k);
        });
      }
      Object.keys(gone).forEach((k) => { delete gone[k]; });
      loadBucket(id);
      Object.keys(moved).forEach((k) => {
        // Déjà connu pour cette personne : même réunion que pour une saisie à l'aveugle.
        const v = docs[k] ? merge({}, moved[k], docs[k], k !== 'plan') : moved[k];
        enqueue(k, 'put', v, true);
      });
      notify();
    }
    sure = true; early = Object.create(null);
    write('last', id);
  }
  async function use(name) {
    try { return (window.claude && await window.claude.use(name)) || null; } catch (e) { return null; }
  }
  async function connect() {
    const wantDb = use('db');
    const user = await use('user');
    let id = null;
    try { id = user ? await user.id() : null; } catch (e) { /* pas d'identité */ }
    if (id) adopt(id);
    const db = await wantDb;
    if (!id || !db) { settled = true; return checkStatus(); }
    try { col = db.collection('data/users/' + id); subscribe(); }
    catch (e) { return close(); }
    later(0);
  }
  function wake() { if (waiting) { waiting = false; fails = 0; } later(0); }

  function open(fn) {
    cb = typeof fn === 'function' ? fn : null;
    if (opened) { notify(); return opened; }
    write('t', 1); erase('t');              // sonde : diskOk
    const last = read('last');
    loadBucket(typeof last === 'string' ? last : ANON);
    notify();
    window.setTimeout(() => { if (!settled) { settled = true; checkStatus(); } }, window.claude ? LOAD_MS : 0);
    if (window.addEventListener) window.addEventListener('online', wake);
    if (window.document && window.document.addEventListener) {
      window.document.addEventListener('visibilitychange', () => {
        if (window.document.visibilityState === 'hidden') flush(); else wake();
      });
    }
    connect();
    opened = Promise.resolve();             // le cache est prêt, la connexion suit en arrière-plan
    return opened;
  }

  window.Store = {
    open: open,
    get: (id) => (docs[id] ? clone(docs[id]) : null),
    all: (prefix) => Object.keys(docs).filter((id) => id.startsWith(prefix || '')).sort()
      .map((id) => Object.assign(clone(docs[id]), { id: id })),
    put: put,
    del: del,
    get status() { return status(); },
    get pending() { return Object.keys(queue).length; },
    exportAll: () => ({ version: 1, docs: Object.assign({}, clone(docs)) }),
    // Accepte l'objet d'exportAll() ou {id: document}. Remplace les ids fournis, garde les autres.
    importAll: (obj) => {
      const src = isObj(obj) ? (isObj(obj.docs) ? obj.docs : obj) : {};
      return Object.keys(src).filter((id) => put(id, src[id])).length;
    }
  };
})();
