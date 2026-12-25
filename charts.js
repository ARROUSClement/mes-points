/* Graphiques SVG sans dépendance : window.Charts.weight et window.Charts.week.
   Le dessin suit la taille CSS de l'élément et se refait seul quand elle ou le thème change.
   Toute donnée passe par textContent / setAttribute, jamais par du HTML. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var LETTRES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  var states = new WeakMap();
  var live = new Set();

  /* ---------- Outils ---------- */
  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(n, dec) {
    var s = n.toFixed(dec === undefined ? 1 : dec).replace(/^-(0([.]0+)?)$/, '$1');
    return s.replace('.', ',').replace('-', '\u2212');
  }
  function kgText(n) { return fmt(n, 1).replace(/,0$/, '') + '\u00a0kg'; }
  // Numéro de jour, calculé en UTC pour ignorer les changements d'heure.
  function dayNum(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d));
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return isFinite(t) ? Math.round(t / 864e5) : null;
  }
  function parts(n) {
    var x = new Date(n * 864e5);
    return { y: x.getUTCFullYear(), m: x.getUTCMonth(), j: x.getUTCDate(), w: (x.getUTCDay() + 6) % 7 };
  }
  function dateText(n, year) {
    var p = parts(n);
    return (p.j === 1 ? '1er' : p.j) + ' ' + MOIS[p.m] + (year ? ' ' + p.y : '');
  }
  function todayNum() {
    var x = new Date();
    return Math.round(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5);
  }
  function node(parent, tag, attrs, styles) {
    var e = document.createElementNS(NS, tag), k;
    for (k in attrs) e.setAttribute(k, attrs[k]);
    for (k in styles) e.style.setProperty(k, styles[k]);
    parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, o) {
    o = o || {};
    var e = node(parent, 'text', { x: x, y: y, 'text-anchor': o.anchor || 'start' }, {
      fill: o.fill || 'var(--mute)', 'font-size': (o.size || 12) + 'px',
      'font-weight': o.bold ? '700' : '400', 'font-variant-numeric': 'tabular-nums', 'pointer-events': 'none'
    });
    e.textContent = str;
    return e;
  }
  function widthOf(el) {
    var w = 0;
    try { w = el.getComputedTextLength(); } catch (e) { /* élément non affiché */ }
    return w || el.textContent.length * 7;
  }
  function line(parent, x1, y1, x2, y2, color, w, extra) {
    var e = node(parent, 'line', { x1: x1, y1: y1, x2: x2, y2: y2 }, { stroke: color, 'stroke-width': w });
    for (var k in extra) e.setAttribute(k, extra[k]);
    return e;
  }
  // Couleur du fond réellement affiché derrière le graphique.
  function surface(svg) {
    for (var e = svg; e; e = e.parentElement) {
      var c = getComputedStyle(e).backgroundColor;
      if (c && c !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(c)) return c;
    }
    return 'Canvas';
  }
  function emptyState(svg, W, H, lines) {
    lines.forEach(function (s, i) {
      text(svg, W / 2, H / 2 + (i - (lines.length - 1) / 2) * 20 + 4, s,
        { anchor: 'middle', size: 14, fill: i ? 'var(--mute)' : 'var(--ink)' });
    });
  }
  function tooltip(layer, W, H, x, y, rows, bg) {
    var g = node(layer, 'g', {}, { 'pointer-events': 'none' });
    var box = node(g, 'rect', { rx: 8 }, { fill: bg, stroke: 'var(--mute)', 'stroke-width': 1 });
    var els = rows.map(function (r, i) {
      return text(g, 0, 0, r, { size: i ? 12 : 14, bold: !i, fill: i ? 'var(--mute)' : 'var(--ink)' });
    });
    var w = Math.max.apply(null, els.map(widthOf)) + 20, h = rows.length * 17 + 12;
    var bx = clamp(x - w / 2, 1, Math.max(1, W - w - 1));
    var by = y - h - 12;
    if (by < 1) by = y + 14;
    by = clamp(by, 1, Math.max(1, H - h - 1));
    // Si la bulle recouvre le point, elle passe à côté.
    if (y > by - 4 && y < by + h + 4) bx = x + 14 + w < W ? x + 14 : Math.max(1, x - 14 - w);
    box.setAttribute('x', bx); box.setAttribute('y', by);
    box.setAttribute('width', w); box.setAttribute('height', h);
    els.forEach(function (e, i) { e.setAttribute('x', bx + 10); e.setAttribute('y', by + 20 + i * 17); });
  }

  /* ---------- Cycle de vie ---------- */
  function draw(svg) {
    var st = states.get(svg);
    if (!st) return;
    var W = svg.clientWidth, H = svg.clientHeight;
    st.w = W; st.h = H;
    if (W < 40 || H < 40) return; // masqué : l'observateur redessine à l'affichage
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    st.pick = null; st.count = 0; st.show = null;
    st.render(svg, W, H, st);
    if (st.count) svg.setAttribute('tabindex', '0'); else svg.removeAttribute('tabindex');
    if (st.sel !== null && st.sel < st.count) st.show(st.sel); else st.sel = null;
  }
  function select(svg, i) {
    var st = states.get(svg);
    if (!st || !st.show || i === st.sel) return;
    st.sel = i;
    st.show(i);
  }
  var sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(function (list) {
    list.forEach(function (en) {
      var s = en.target, st = states.get(s);
      if (st && (s.clientWidth !== st.w || s.clientHeight !== st.h)) draw(s);
    });
  }) : null;
  function redrawAll() {
    live.forEach(function (s) {
      if (s.isConnected) draw(s);
      else { live.delete(s); states.delete(s); if (sizes) sizes.unobserve(s); }
    });
  }
  if (typeof matchMedia === 'function') {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', redrawAll);
  }
  if (typeof MutationObserver === 'function') {
    new MutationObserver(redrawAll).observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme', 'class'] });
  }
  function attach(svg, render) {
    if (!svg) return;
    var st = states.get(svg);
    if (st) { st.render = render; st.sel = null; live.add(svg); draw(svg); return; }
    st = { render: render, sel: null, w: 0, h: 0 };
    states.set(svg, st);
    live.add(svg);
    svg.setAttribute('role', 'img');
    var at = function (ev) {
      if (!st.pick) return null;
      var r = svg.getBoundingClientRect();
      return st.pick(ev.clientX - r.left, ev.clientY - r.top);
    };
    svg.addEventListener('pointermove', function (ev) { if (ev.pointerType === 'mouse') select(svg, at(ev)); });
    svg.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') select(svg, null); });
    svg.addEventListener('click', function (ev) { select(svg, at(ev)); });
    svg.addEventListener('blur', function () { select(svg, null); });
    svg.addEventListener('keydown', function (ev) {
      if (!st.count) return;
      var i = st.sel;
      if (ev.key === 'ArrowLeft') i = i === null ? st.count - 1 : Math.max(0, i - 1);
      else if (ev.key === 'ArrowRight') i = i === null ? 0 : Math.min(st.count - 1, i + 1);
      else if (ev.key === 'Escape') i = null;
      else return;
      ev.preventDefault();
      select(svg, i);
    });
    if (sizes) sizes.observe(svg); else window.addEventListener('resize', function () { draw(svg); });
    draw(svg);
  }

  /* ---------- Poids ---------- */
  function dateTicks(a, b, max) {
    var out = [], span = b - a, n, i;
    if (span <= 0) return [{ n: a, s: dateText(a) }];
    if (span / 28 <= max) {
      var step = [1, 2, 3, 7, 14, 28].filter(function (s) { return span / s <= max; })[0] || 28;
      for (n = b; n >= a; n -= step) out.unshift({ n: n, s: dateText(n) });
      return out;
    }
    var months = span / 30.4;
    var ms = [1, 2, 3, 6, 12, 24, 60].filter(function (s) { return months / s <= max; })[0] || 120;
    var p = parts(a), long = span > 330;
    for (i = p.y * 12 + p.m; ; i++) {
      n = Math.round(Date.UTC(Math.floor(i / 12), i % 12, 1) / 864e5);
      if (n > b) break;
      if (n >= a && i % ms === 0) {
        out.push({ n: n, s: long ? MOIS[i % 12] + ' ' + String(Math.floor(i / 12)).slice(2) : dateText(n) });
      }
    }
    return out;
  }

  function weight(svg, opt) {
    opt = opt || {};
    var goal = num(opt.goal), start = num(opt.start);
    var pts = (Array.isArray(opt.points) ? opt.points : []).map(function (p) {
      var kg = num(p && p.kg), t = num(p && p.t);
      return { n: dayNum(p && p.d), kg: kg, t: t === null ? kg : t };
    }).filter(function (p) { return p.n !== null && p.kg !== null; })
      .sort(function (a, b) { return a.n - b.n; });

    attach(svg, function (svg, W, H, st) {
      if (!pts.length) {
        svg.setAttribute('aria-label', 'Courbe de poids : aucune pesée pour le moment.');
        emptyState(svg, W, H, ['Aucune pesée pour le moment', 'Ta courbe apparaîtra ici.']);
        return;
      }
      var last = pts[pts.length - 1], first = pts[0];
      svg.setAttribute('aria-label', 'Courbe de poids, ' + pts.length + (pts.length > 1 ? ' pesées' : ' pesée') +
        ', du ' + dateText(first.n, true) + ' au ' + dateText(last.n, true) + '. Dernière pesée : ' + kgText(last.kg) +
        ', tendance : ' + kgText(last.t) + '.' + (start !== null ? ' Départ : ' + kgText(start) + '.' : '') +
        (goal !== null ? ' Objectif : ' + kgText(goal) + '.' : ''));

      var L = 38, R = W - 64, T = 24, B = H - 26;
      var lo = Infinity, hi = -Infinity;
      pts.forEach(function (p) { lo = Math.min(lo, p.kg, p.t); hi = Math.max(hi, p.kg, p.t); });
      var pad = Math.max((hi - lo) * 0.08, 0.3);
      lo -= pad; hi += pad;
      if (hi - lo < 2) { var mid = (hi + lo) / 2; lo = mid - 1; hi = mid + 1; }

      // Objectif proche : échelle continue. Objectif lointain : échelle coupée et signalée,
      // pour que la courbe garde au moins la moitié de la hauteur.
      var yT = T, yB = B, goalY = null, cut = 0;
      if (goal !== null) {
        var l2 = Math.min(lo, goal - pad), h2 = Math.max(hi, goal + pad);
        if ((hi - lo) / (h2 - l2) >= 0.5) { lo = l2; hi = h2; }
        else if (goal < lo) { cut = 1; yB = B - 46; goalY = B - 12; }
        else { cut = -1; yT = T + 46; goalY = T + 12; }
      }
      var Y = function (v) { return yB - (v - lo) / (hi - lo) * (yB - yT); };
      if (goal !== null && !cut) goalY = Y(goal);
      var span = last.n - first.n, inset = 7;
      var X = function (n) { return span ? L + inset + (n - first.n) / span * (R - L - 2 * inset) : (L + R) / 2; };

      // Grille
      var maxT = Math.max(2, Math.floor((yB - yT) / 34));
      var step = [0.5, 1, 2, 5, 10, 20, 50].filter(function (s) { return (hi - lo) / s <= maxT; })[0] || 100;
      text(svg, L - 8, 12, 'kg', { anchor: 'end' });
      for (var k = Math.ceil(lo / step); k * step <= hi; k++) {
        var gy = Y(k * step);
        line(svg, L, gy, R, gy, 'var(--line)', 1);
        text(svg, L - 8, gy + 4, fmt(k * step, step < 1 ? 1 : 0), { anchor: 'end' });
      }
      if (cut) {
        var cy = cut > 0 ? yB + 13 : yT - 13;
        line(svg, L - 20, cy + 1, L - 8, cy - 5, 'var(--mute)', 1.5);
        line(svg, L - 20, cy + 6, L - 8, cy, 'var(--mute)', 1.5);
        text(svg, L + inset, cy + 4, 'échelle coupée');
      }

      // Dates : on part de la plus récente et on saute tout ce qui se toucherait.
      var edge = Infinity;
      dateTicks(first.n, last.n, Math.max(1, Math.floor((R - L) / 56))).reverse().forEach(function (tk) {
        var e = text(svg, 0, H - 6, tk.s, { anchor: 'middle' }), half = widthOf(e) / 2;
        var x = clamp(X(tk.n), half, W - half);
        if (x + half > edge - 10) { svg.removeChild(e); return; }
        e.setAttribute('x', x);
        edge = x - half;
        line(svg, X(tk.n), B, X(tk.n), B + 4, 'var(--mute)', 1);
      });

      // Objectif
      if (goal !== null) {
        line(svg, L, goalY, R, goalY, 'var(--ink)', 1.5, { 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' });
      }

      // Pesées puis tendance
      var bg = surface(svg), r = pts.length > 90 ? 2 : pts.length > 40 ? 2.5 : 3.5;
      pts.forEach(function (p) {
        node(svg, 'circle', { cx: X(p.n), cy: Y(p.kg), r: r }, { fill: 'var(--mute)', opacity: 0.55 });
      });
      if (span) {
        node(svg, 'path', {
          d: pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.n).toFixed(1) + ' ' + Y(p.t).toFixed(1); }).join('')
        }, { fill: 'none', stroke: 'var(--brand)', 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      }
      node(svg, 'circle', { cx: X(last.n), cy: Y(last.kg), r: 5 }, { fill: 'var(--ink)', stroke: bg, 'stroke-width': 2 });

      // Étiquettes de droite, écartées si elles se gênent
      var ly = Y(last.kg), oy = goalY;
      if (goal !== null && Math.abs(ly - oy) < 30) {
        var below = oy >= ly, c = clamp((ly + oy) / 2, T + 15, B - 27);
        ly = c + (below ? -15 : 15); oy = c + (below ? 15 : -15);
      }
      if (oy !== null) oy = Math.min(oy, B - 12);
      text(svg, R + 5, ly + 5, kgText(last.kg), { size: 14, bold: true, fill: 'var(--ink)' });
      if (goal !== null) {
        text(svg, R + 5, oy - 2, 'Objectif');
        text(svg, R + 5, oy + 12, kgText(goal), { fill: 'var(--ink)' });
      }

      // Sélection
      var layer = node(svg, 'g', {}, { 'pointer-events': 'none' });
      st.count = pts.length;
      st.pick = function (x, y) {
        var best = null, bd = Infinity;
        pts.forEach(function (p, i) {
          var dx = X(p.n) - x, dy = (Y(p.kg) - y) * 0.35, d = dx * dx + dy * dy;
          if (d < bd) { bd = d; best = i; }
        });
        return best;
      };
      st.show = function (i) {
        while (layer.firstChild) layer.removeChild(layer.firstChild);
        if (i === null) return;
        var p = pts[i], x = X(p.n), y = Y(p.kg);
        line(layer, x, yT, x, yB, 'var(--mute)', 1);
        node(layer, 'circle', { cx: x, cy: y, r: 6 }, { fill: 'var(--ink)', stroke: bg, 'stroke-width': 2 });
        tooltip(layer, W, H, x, y, [kgText(p.kg), dateText(p.n, true), 'Tendance ' + kgText(p.t)], bg);
      };
    });
  }

  /* ---------- Semaine ---------- */
  function week(svg, opt) {
    opt = opt || {};
    var daily = Math.max(0, num(opt.daily) || 0), now = todayNum();
    var cols = JOURS.map(function () { return null; });
    (Array.isArray(opt.days) ? opt.days : []).slice(0, 7).forEach(function (d, i) {
      var n = dayNum(d && d.d), at = n === null ? i : parts(n).w;
      cols[at] = {
        n: n, eaten: Math.max(0, num(d && d.eaten) || 0), sport: Math.max(0, num(d && d.sport) || 0),
        future: n !== null && n > now, today: n === now
      };
    });

    attach(svg, function (svg, W, H, st) {
      var data = cols.map(function (c) {
        if (!c || c.future) return null;
        var budget = daily + c.sport;
        return { c: c, eaten: c.eaten, budget: budget, over: Math.max(0, c.eaten - budget) };
      });
      var noted = data.filter(function (d) { return d && d.eaten > 0; });
      svg.setAttribute('aria-label', 'Points de la semaine, budget de base ' + fmt(daily, 0) + ' par jour. ' +
        data.map(function (d, i) {
          if (!d) return JOURS[i] + ' : à venir';
          return JOURS[i] + ' : ' + (d.eaten ? fmt(d.eaten, 0) + ' sur ' + fmt(d.budget, 0) : 'rien de noté');
        }).join(', ') + '.');

      var T = 50, B = H - 26, slot = W / 7, bw = Math.min(34, slot * 0.56);
      var max = 1;
      data.forEach(function (d) { if (d) max = Math.max(max, d.eaten, d.budget); });
      max = Math.max(max, daily);
      var Y = function (v) { return B - v / max * (B - T); };
      var bg = surface(svg);

      // Clé de lecture
      line(svg, 2, 10, 18, 10, 'var(--ink)', 2);
      var key = text(svg, 24, 14, 'Budget du jour, sport compris');
      if (data.some(function (d) { return d && d.over; })) {
        var kx = 24 + widthOf(key) + 16;
        node(svg, 'rect', { x: kx, y: 5, width: 10, height: 10, rx: 2 }, { fill: 'var(--sun)' });
        text(svg, kx + 15, 14, 'Au-delà');
      }

      line(svg, 0, B, W, B, 'var(--line)', 1);
      function bar(x, top, bottom, color, round) {
        var h = Math.max(0, bottom - top), r = round ? Math.min(4, h, bw / 2) : 0;
        node(svg, 'path', {
          d: 'M' + x + ' ' + bottom + 'V' + (top + r) + 'Q' + x + ' ' + top + ' ' + (x + r) + ' ' + top +
            'H' + (x + bw - r) + 'Q' + (x + bw) + ' ' + top + ' ' + (x + bw) + ' ' + (top + r) + 'V' + bottom + 'Z'
        }, { fill: color });
      }
      data.forEach(function (d, i) {
        var cx = slot * (i + 0.5), x = cx - bw / 2;
        var today = d && d.c.today;
        text(svg, cx, H - 8, LETTRES[i], { anchor: 'middle', size: 13, bold: today, fill: today ? 'var(--ink)' : 'var(--mute)' });
        if (!d) return;
        var my = Y(d.budget), top = Y(d.eaten);
        if (d.over) top = Math.min(top, my - 5); // un petit dépassement reste visible
        if (d.eaten) {
          bar(x, d.over ? my + 2 : top, B, 'var(--brand)', !d.over);
          if (d.over) bar(x, top, Math.max(top + 1, my - 2), 'var(--sun)', true);
        }
        line(svg, cx - bw / 2 - 4, my, cx + bw / 2 + 4, my, 'var(--ink)', 2);
        // La valeur passe au-dessus du repère quand elle le toucherait.
        var ty = top - 7;
        if (!d.over && ty - 13 < my) ty = Math.min(ty, my - 7);
        text(svg, cx, ty, d.eaten ? fmt(d.eaten, 0) : '\u2013',
          { anchor: 'middle', size: 14, bold: !!d.eaten, fill: d.eaten ? 'var(--ink)' : 'var(--mute)' });
      });
      if (!noted.length) {
        text(svg, W / 2, 36, 'Aucun repas hors cheat meal cette semaine pour le moment.', { anchor: 'middle', size: 13, fill: 'var(--ink)' });
      }

      var layer = node(svg, 'g', {}, { 'pointer-events': 'none' });
      st.count = 7;
      st.pick = function (x) {
        var i = clamp(Math.floor(x / slot), 0, 6);
        return data[i] ? i : null;
      };
      st.show = function (i) {
        while (layer.firstChild) layer.removeChild(layer.firstChild);
        var d = i === null ? null : data[i];
        if (!d) return;
        var rows = [d.eaten ? fmt(d.eaten, 0) + (d.eaten > 1 ? ' points' : ' point') : 'Rien de noté',
          JOURS[i] + (d.c.n === null ? '' : ' ' + dateText(d.c.n)),
          'Budget ' + fmt(d.budget, 0) + (d.c.sport ? ' (dont sport ' + fmt(d.c.sport, 0) + ')' : '')];
        if (d.over) rows.push('Au-delà\u00a0: ' + fmt(d.over, 0));
        tooltip(layer, W, H, slot * (i + 0.5), Math.min(Y(d.eaten), Y(d.budget)), rows, bg);
      };
    });
  }

  window.Charts = { weight: weight, week: week };
})();
