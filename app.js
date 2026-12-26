{
const E = window.Engine, St = window.Store, FOODS = window.FOODS, RECIPES = window.RECIPES, SPORTS = window.SPORTS, TIPS = window.TIPS;
const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = (x, n = 1) => Number(x).toLocaleString('fr-FR', {maximumFractionDigits: n});
const pl = n => nf(n, 0) + (Math.abs(n) > 1 ? ' points' : ' point');
const num = id => { const v = parseFloat(String($('#' + id)?.value ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/’/g, "'");
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const copy = o => JSON.parse(JSON.stringify(o));
const dateFr = (d, o) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', o || {weekday: 'long', day: 'numeric', month: 'long'});
const MEALS = {pd: 'Petit-déjeuner', dej: 'Déjeuner', din: 'Dîner', col: 'Collation', cheat: 'Cheat meal'};
for (const f of FOODS) f.n = f.n.replace(/oe(?=uf|ur)/g, 'œ').replace(/Oe(?=uf|ur)/g, 'Œ');
for (const r of RECIPES) { r.n = r.n.replace(/oeuf/g, 'œuf').replace(/Oeuf/g, 'Œuf'); r.st = r.st.map(x => x.replace(/oeuf/g, 'œuf').replace(/Oeuf/g, 'Œuf')); for (const i of r.ing) i.n = i.n.replace(/oeuf/g, 'œuf').replace(/Oeuf/g, 'Œuf'); }
const TYPES = {'petit-dej': 'Petit-déj', repas: 'Repas', collation: 'Collation'};

const S = {tab: 'jour', day: null, sheet: null, week: null, rtype: 'repas', fit: true, veg: false, sub: 'idees', rf: '', rq: ''};
let formTouched = false, undo = null, toastT, dirty = false;

/* Données */
const n0 = v => Number.isFinite(+v) ? Math.max(0, +v) : 0, objs = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
const day = d => { const x = St.get('j-' + d) || {}; return {foods: objs(x.foods).map(f => ({...f, pts: n0(f.pts)})), sports: objs(x.sports).map(s => ({...s, min: n0(s.min), kcal: n0(s.kcal), pts: n0(s.pts)})), water: n0(x.water), steps: n0(x.steps)}; };
const saveDay = (d, x) => St.put('j-' + d, copy(x));
const profile = () => St.get('profil');
const weights = () => St.all('p-').filter(w => w.d && w.kg > 0).map(w => ({d: w.d, kg: w.kg, waist: w.waist})).sort((a, b) => a.d < b.d ? -1 : 1);
const curKg = () => { const t = E.trend(weights()); return t.length ? t[t.length - 1].t : profile().kg; };
const planDoc = () => St.get('plan') || {adj: 0, weeks: {}};
const today = () => E.today();
/* Meal prep : on peut planifier jusqu’à 7 jours à l’avance. */
const PLAN = 7, maxDay = () => E.addDays(today(), PLAN);
const dayName = d => d === today() ? 'Aujourd’hui' : d === E.addDays(today(), 1) ? 'Demain' : d === E.addDays(today(), -1) ? 'Hier' : dateFr(d);
const dayChips = (sel, skip) => `<div class="chips">${Array.from({length: PLAN + 1}, (_, i) => E.addDays(today(), i)).filter(d => d !== skip).map(d => `<button type="button" data-act="pday" data-v="${d}" aria-pressed="${sel.includes(d)}">${d <= E.addDays(today(), 1) ? dayName(d) : dateFr(d, {weekday: 'short', day: 'numeric'})}</button>`).join('')}</div>`;
function compute(p, adj) { const x = E.plan(p, curKg(), adj); return {daily: x.daily, reserve: x.reserve, atFloor: !!x.atFloor, maintain: !!x.maintain, target: Math.round(x.target), maint: Math.round(x.maint)}; }
function budget(d) {
  const w = planDoc().weeks || {}, mon = E.week(d)[0];
  const past = Object.keys(w).filter(k => k <= mon && w[k] && +w[k].daily > 0).sort().pop(), b = w[past];
  return b ? {...b, daily: n0(b.daily), reserve: n0(b.reserve), change: Number(b.change) || 0} : compute(profile(), planDoc().adj || 0);
}
/* Le budget est fixé chaque lundi, puis gardé toute la semaine. */
function ensureWeek() {
  const p = profile(); if (!p || St.status === 'chargement') return;
  const pd = copy(planDoc()); pd.weeks ||= {}; pd.adj ||= 0;
  const mon = E.week(today())[0]; const prev = Object.keys(pd.weeks).filter(k => k < mon).sort().pop() || '', cur = pd.weeks[mon], last = pd.weeks[prev]; if (cur && +cur.daily > 0 && (cur.prev ?? prev) === prev) return; if (last && Number.isFinite(last.adj)) pd.adj = last.adj;
  let r = {adj: pd.adj, change: 0, reason: 'Première semaine : le budget part de ton profil.'};
  if (last) r = E.weeklyAdjust(p, weights(), pd.adj, today());
  const c = compute(p, r.adj); let {change, reason} = r;
  if (last && +last.daily > 0) {
    if (pd.reset) { change = 0; reason = 'Budget recalculé avec les changements de ton profil.'; }
    else if (Math.abs(c.daily - last.daily) > 2) { c.daily = last.daily + 2 * Math.sign(c.daily - last.daily); c.reserve = Math.round(c.daily * 7 * p.res / (1 - p.res)); c.target = Math.round((c.daily * 7 + c.reserve) * 5 + 200); }
    const diff = c.daily - last.daily;
    if (!pd.reset && diff !== change) { change = diff; reason = (diff ? reason.replace('Ton budget est déjà au maximum prévu : mange', 'Mange').replace(/ Ton budget est déjà au minimum conseillé :[^.]*\./, '') : reason).replace(/\s*[:.]? [Tt]on budget (reste le même|baisse de[^.]*|augmente de[^.]*)\.$/, '.').replace(/\.\.$/, '.') + (diff ? ` Avec ton poids actuel, ton budget passe de ${last.daily} à ${c.daily} points par jour.` : ' Ton budget reste le même.'); }
  }
  delete pd.reset; pd.adj = r.adj; pd.weeks[mon] = {...c, change, reason, prev, adj: r.adj};
  for (const k of Object.keys(pd.weeks).sort().slice(0, -60)) delete pd.weeks[k];
  St.put('plan', pd);
}
function dayState(d) {
  const x = day(d), b = budget(d), eaten = x.foods.filter(f => f.m !== 'cheat').reduce((a, f) => a + f.pts, 0), sport = x.sports.reduce((a, s) => a + s.pts, 0);
  return {x, b, eaten, sport, cheat: x.foods.reduce((a, f) => a + (f.m === 'cheat' ? f.pts : 0), 0), left: b.daily + sport - eaten};
}
function reserveLeft(d) {
  const used = E.week(d).reduce((a, k) => { const s = dayState(k); return a + s.cheat + Math.max(0, -s.left); }, 0);
  return budget(d).reserve - used;
}

/* Vue du jour */
function plate(s) {
  const tot = Math.max(1, s.b.daily + s.sport), f = Math.min(1, s.eaten / tot), C = 2 * Math.PI * 122, over = s.left < 0;
  return `<svg class="plate" viewBox="0 0 440 300" role="img" aria-label="${pl(Math.abs(s.left))} ${over ? 'au-delà du budget du jour' : 'restants'}">
<g fill="var(--deep)"><path d="M28 48v62q0 20 14 24v118q0 12 9 12t9-12V134q14-4 14-24V48h-7v52h-9V48h-9v52h-9V48z"/><path d="M378 48c-20 14-28 58-22 112h14v92q0 12 9 12t9-12V48z"/></g>
<ellipse cx="226" cy="162" rx="137" ry="134" fill="var(--deep)"/><circle cx="220" cy="150" r="137" fill="#fff"/><circle cx="220" cy="150" r="122" fill="none" stroke="#f3dfd9" stroke-width="16"/>
<circle cx="220" cy="150" r="122" fill="none" stroke="${over ? '#f5b301' : '#1d6b3c'}" stroke-width="16" stroke-dasharray="${f * C} ${C}" transform="rotate(-90 220 150)"/><circle cx="220" cy="150" r="98" fill="#fff" stroke="#f3dfd9" stroke-width="2"/>
<text x="220" y="${over ? 160 : 166}" font-size="${over ? 66 : 80}">${over ? '+' : ''}${Math.abs(s.left)}</text><text class="s" x="220" y="194">${over ? 'au-delà du budget' : Math.abs(s.left) > 1 ? 'points restants' : 'point restant'}</text><text class="s" x="220" y="92" style="fill:#76564e">sur ${tot}</text></svg>`;
}
const I = p => `<svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function vJour() {
  const d = S.day, s = dayState(d), rl = reserveLeft(d), t = today(), title = dayName(d);
  const groups = Object.keys(MEALS).map(m => [m, s.x.foods.filter(f => f.m === m)]).filter(g => g[1].length);
  const streak = E.streak(Object.fromEntries(St.all('j-').map(x => [x.id.slice(2), day(x.id.slice(2))])), t);
  return `<section class="hero"><div class="wrap"><div class="day"><button data-act="day" data-v="-1" aria-label="Jour précédent">‹</button><h1>${esc(title)}</h1><button data-act="day" data-v="1" aria-label="Jour suivant" ${d >= maxDay() ? 'disabled' : ''}>›</button></div>
${plate(s)}
<div class="res"><span>Réserve cheat meal</span><span>${Math.max(0, rl)} sur ${s.b.reserve} cette semaine</span></div><div class="bar"><i style="width:${s.b.reserve ? Math.max(0, Math.min(100, rl / s.b.reserve * 100)) : 0}%"></i></div>
<div class="do"><button data-act="eat">${I('<path d="M8 3v22M4 3v6a4 4 0 008 0V3M21 25V3c-4 3-5 8-4 13h4"/>')}Manger</button><button data-act="move">${I('<circle cx="17" cy="5" r="2.5"/><path d="M6 13l5-4 5 2 2 5 5 1M14 11l-3 6 5 3 1 6M10 18l-2 4H4"/>')}Bouger</button><button data-act="weigh">${I('<rect x="4" y="4" width="20" height="20" rx="5"/><path d="M9 12a7 7 0 0110 0M14 12l2-3"/>')}Me peser</button></div></div></section>
<div class="wrap">${rl < 0 ? `<div class="note"><p><b>La réserve de la semaine est dépassée de ${pl(-rl)}.</b> Ça arrive. Reprends ton budget normal demain, sans sauter de repas pour compenser.</p></div>` : ''}
${groups.map(([m, fs]) => `<h2>${MEALS[m]}</h2>${fs.map(f => `<button class="row" data-act="edit" data-v="${esc(f.i)}"><span>${esc(f.n)}<small>${f.g ? qty(f, f.g) : '1 part'}</small></span><span class="pt">${f.pts}</span></button>`).join('')}<button class="alt" style="margin-top:10px" data-act="copymeal" data-v="${m}">Copier sur d’autres jours</button> <button class="alt" style="margin-top:10px" data-act="favmeal" data-v="${m}">Garder comme repas type</button>`).join('') || `<h2>${d > t ? 'Rien de prévu pour ce jour' : 'Rien de noté pour ce jour'}</h2><p class="mute">${d > t ? 'Prépare tes repas à l’avance : ils compteront ce jour-là. ' : ''}Touche « Manger » pour ajouter ton premier aliment. Fruits et légumes nature sont à 0 point.</p>`}
${s.x.sports.length ? `<h2>Sport</h2>${s.x.sports.map(a => `<button class="row" data-act="delsport" data-v="${esc(a.i)}" aria-label="Supprimer ${esc(a.n)}"><span>${esc(a.n)}<small>${a.min} min, environ ${a.kcal} kcal. Toucher pour supprimer</small></span><span class="pt plus">+${a.pts}</span></button>`).join('')}` : ''}
<h2>Eau et pas</h2><div class="row"><div>Eau<small>${nf(s.x.water * .25, 2)} l</small></div><button class="alt" data-act="water" data-v="-1" aria-label="Retirer un verre">−</button><span class="pt">${s.x.water}</span><button class="alt" data-act="water" data-v="1" aria-label="Ajouter un verre de 25 cl">+</button></div>
<button class="row" data-act="steps"><span>Pas<small>Pour ton suivi, sans points : ils comptent déjà dans ton activité</small></span><span class="pt">${s.x.steps ? nf(s.x.steps, 0) : 'Ajouter'}</span></button>
${streak > 1 ? `<p class="mute" style="margin-top:20px">${streak} jours notés dans ta série.</p>` : ''}</div>`;
}

/* Suivi */
function vSuivi() {
  const p = profile(), ws = weights(), tr = E.trend(ws), pd = planDoc(), t = today(), cur = curKg(), start = pd.startKg || p.kg, eta = E.eta(p, ws, t);
  const wk = E.week(S.week || t), b = budget(wk[0]), ds = wk.filter(d => d <= t).map(d => ({d, ...dayState(d)})), sum = k => ds.reduce((a, x) => a + x[k], 0);
  const mins = ds.reduce((a, x) => a + x.x.sports.reduce((q, s) => q + s.min, 0), 0), noted = ds.filter(x => x.x.foods.some(f => f.m !== 'cheat')).length, wp = tr.filter(x => x.d >= wk[0] && x.d <= wk[6]);
  const dw = wp.length > 1 ? Math.round((wp[wp.length - 1].t - wp[0].t) * 10) / 10 || 0 : 0;
  const wa = ws.filter(w => w.waist > 0), lost = start - cur;
  return `<div class="wrap"><h1 style="padding-top:24px">${cur <= p.goal ? 'Objectif atteint' : lost >= .1 ? `${nf(lost)} kg de moins depuis le départ` : 'Ton point de départ est posé'}</h1>
<div class="kpi"><div><span class="num">${nf(cur)} kg</span><small>tendance</small></div><div><span class="num">${nf(Math.max(0, cur - p.goal))} kg</span><small>avant l’objectif</small></div><div><span class="num">${eta ? dateFr(eta.date, {month: 'short', year: '2-digit'}) : '–'}</span><small>arrivée estimée</small></div></div>
<svg class="c" id="cw" height="250"></svg><p class="mute">La ligne lisse les variations d’eau d’un jour à l’autre. C’est elle qui règle ton budget.</p><button class="go" data-act="weigh">Me peser</button>
${E.plateau(ws, t) && cur > p.goal ? `<div class="note"><h3>Ton poids est stable depuis environ trois semaines</h3><p style="margin-top:8px">C’est fréquent. Une seule piste à la fois suffit :</p>${TIPS.map(x => `<details><summary style="padding:9px 0;font-weight:600">${esc(x.n)}</summary><p>${esc(x.x)}</p></details>`).join('')}</div>` : ''}
<h2>Étapes</h2><div class="steps">${E.milestones(start, p.goal, cur).map(m => `<span class="${m.done ? 'ok' : ''}">${nf(m.kg)} kg</span>`).join('')}</div>
${wa.length ? `<h2>Tour de taille</h2><p><b>${nf(wa[wa.length - 1].waist)} cm</b>${wa.length > 1 ? `, soit ${nf(wa[wa.length - 1].waist - wa[0].waist)} cm depuis le ${dateFr(wa[0].d, {day: 'numeric', month: 'long'})}` : ''}</p>` : ''}
<div class="day" style="margin-top:26px"><button data-act="week" data-v="-7" aria-label="Semaine précédente">‹</button><h2 style="margin:0">Semaine du ${dateFr(wk[0], {day: 'numeric', month: 'long'})}</h2><button data-act="week" data-v="7" aria-label="Semaine suivante" ${wk[6] >= t ? 'disabled' : ''}>›</button></div>
<svg class="c" id="cs" height="220"></svg>
<div class="kpi"><div><span class="num">${noted ? nf(sum('eaten') / noted, 0) : '–'}</span><small>points par jour noté, pour ${b.daily}</small></div><div><span class="num">${mins} min</span><small>de sport, +${sum('sport')} pts</small></div><div><span class="num">${wp.length > 1 ? (dw > 0 ? '+' : '') + nf(dw) + ' kg' : '–'}</span><small>tendance du poids</small></div></div>
${b.reason ? `<div class="note"><h3>${b.change ? `Budget ajusté de ${b.change > 0 ? '+' : ''}${pl(b.change)} par jour` : 'Budget de la semaine'}</h3><p style="margin-top:8px">${esc(b.reason)}</p></div>` : ''}
${ws.length ? `<h2>Pesées</h2>${ws.slice(-12).reverse().map(w => `<div class="row"><div>${dateFr(w.d, {day: 'numeric', month: 'long', year: 'numeric'})}${w.waist ? `<small>Taille ${nf(w.waist)} cm</small>` : ''}</div><span class="pt">${nf(w.kg)} kg</span><button data-act="delw" data-v="${esc(w.d)}">Supprimer</button></div>`).join('')}` : ''}</div>`;
}

/* Repas et courses */
const allTxt = it => it.every(x => x.ok) ? 'Tout désélectionner' : 'Tout sélectionner';
function vRepas() {
  const left = Math.max(0, dayState(today()).left), press = v => `aria-pressed="${!!v}"`;
  let h = `<div class="wrap"><h1 style="padding:24px 0 16px">${S.sub === 'idees' ? `Il te reste ${pl(left)}` : 'Liste de courses'}</h1><div class="chips"><button data-act="sub" data-v="idees" ${press(S.sub === 'idees')}>Idées de repas</button><button data-act="sub" data-v="courses" ${press(S.sub === 'courses')}>Courses</button></div>`;
  if (S.sub === 'courses') {
    const it = (St.get('courses') || {}).items || [], r = [...new Set(it.map(x => x.r))];
    return h + `<form data-form="course" style="display:flex;gap:8px"><input id="c-new" aria-label="Article à ajouter" placeholder="Ajouter un article" maxlength="80"><button class="alt">Ajouter</button></form>${it.length ? `<div class="chips" style="margin-top:12px"><button data-act="call">${allTxt(it)}</button><button data-act="cdone">Retirer les cochés</button><button data-act="ccopy">Copier la liste</button></div>` : ''}
${r.map(k => `<h2>${esc(k)}</h2>${it.filter(x => x.r === k).map(x => `<label class="chk"><input type="checkbox" data-c="${esc(x.i)}" ${x.ok ? 'checked' : ''}><span>${esc(x.n)}${x.g ? `, ${nf(x.g, 0)} g` : ''}</span></label>`).join('')}`).join('') || '<p class="mute" style="margin-top:20px">Ta liste est vide. Ouvre une idée de repas pour ajouter ses ingrédients d’un geste.</p>'}
</div>`;
  }
  return h + `<input id="rq" type="search" placeholder="Chercher un plat ou un ingrédient" aria-label="Chercher une recette" autocomplete="off" value="${esc(S.rq)}">
<div class="chips" style="margin-top:12px"><button data-act="rf" data-v="fav" ${press(S.rf === 'fav')}>Favorites</button><button data-act="rf" data-v="mes" ${press(S.rf === 'mes')}>Mes recettes</button>${Object.entries(TYPES).map(([k, n]) => `<button data-act="rtype" data-v="${k}" ${press(!S.rf && S.rtype === k)}>${n}</button>`).join('')}${S.rf ? '' : `<button data-act="fit" ${press(S.fit)}>Dans mes points</button><button data-act="veg" ${press(S.veg)}>Végétarien</button>`}</div>
<button class="go" data-act="newrecipe">Créer une recette</button><div id="rres" style="margin-top:10px">${recipeList()}</div></div>`;
}

/* Profil */
const opt = (o, v) => o.map(([k, n]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${n}</option>`).join('');
const form = p => `<form data-form="profil" novalidate><div class="grid">
<label>Sexe<select id="f-sex">${opt([['', 'Choisir'], ['f', 'Femme'], ['h', 'Homme']], p.sex || '')}</select></label><label>Âge<input id="f-age" inputmode="numeric" value="${esc(p.age)}"></label>
<label>Taille (cm)<input id="f-cm" inputmode="decimal" value="${esc(String(p.cm ?? '').replace('.', ','))}"></label><label>Poids (kg)<input id="f-kg" inputmode="decimal" value="${esc(String(p.kg ?? '').replace('.', ','))}"></label>
<label>Objectif (kg)<input id="f-goal" inputmode="decimal" value="${esc(String(p.goal ?? '').replace('.', ','))}"></label><label>Rythme<select id="f-pace">${opt([[.25, '0,25 kg/sem.'], [.5, '0,5 kg/sem.'], [.75, '0,75 kg/sem.'], [1, '1 kg/sem.']], p.pace || .5)}</select></label></div>
<label style="margin-top:14px">Tes journées, hors sport<select id="f-act">${opt([[1.3, 'Assis presque toute la journée'], [1.4, 'Assis, avec un peu de marche'], [1.55, 'Souvent debout'], [1.7, 'Travail physique']], p.act || 1.4)}</select></label>
<label style="margin-top:14px">Réserve cheat meal<select id="f-res">${opt([[.1, '10 % des points de la semaine'], [.15, '15 % des points de la semaine']], p.res || .1)}</select></label>
<p class="err" id="f-err" role="alert" style="margin-top:14px"></p><button class="go">Calculer mon budget</button></form>`;
const care = '<p class="mute" style="margin-top:16px">Ces calculs sont des estimations pour adulte. Enceinte, allaitante, sous traitement, avec une maladie chronique ou un antécédent de trouble alimentaire : vois ton médecin avant de commencer.</p>';
const vStart = () => `<section class="hero"><div class="wrap"><h1 style="padding:16px 0 8px">Mon compteur de points</h1><p>Quelques infos pour calculer tes points par jour et ta réserve cheat meal.</p></div></section><div class="wrap" style="padding-top:22px">${St.status === 'chargement' ? '<p>Recherche de tes données…</p>' : form({}) + care + '<button class="alt" style="width:100%" data-act="import">Restaurer une copie</button>'}</div>`;
function vProfil() {
  const p = profile(), b = budget(today()), k = curKg(), st = {cloud: 'Tes données sont enregistrées dans ton espace privé Claude.', local: 'Tes données restent uniquement sur cet appareil : rien n’est envoyé. Copie-les de temps en temps pour ne pas les perdre.', memoire: 'Attention : tes données ne peuvent pas être gardées ici. Copie-les avant de fermer.', chargement: 'Connexion à tes données…'}[St.status];
  return `<div class="wrap"><h1 style="padding:24px 0 6px">${b.daily} points par jour</h1><p>et ${b.reserve} en réserve par semaine${b.maintain ? ', en mode maintien' : ''}.</p>
<div class="note"><h3>D’où vient ce chiffre</h3><p style="margin-top:8px">Tu dépenses environ ${nf(b.maint, 0)} kcal par jour hors sport. Ton budget vise ${nf(b.target, 0)} kcal${b.atFloor ? ', le minimum fixé par l’app : le rythme ralentit plutôt que de descendre plus bas' : ''}. On retire 200 kcal pour les fruits et légumes à 0 point, puis 1 point vaut environ 35 kcal. Le budget est recalculé chaque lundi.</p></div>
<h2>Mes infos</h2>${form({...p, kg: Math.round(k * 10) / 10})}${care}
<h2>Mes données</h2><p>${st}</p><div class="chips"><button data-act="export">Copier mes données</button><button data-act="import">Restaurer une copie</button><button data-act="wipe">Tout effacer</button></div></div>`;
}

/* Feuilles */
const head = t => `<div class="top"><h2 style="margin:0">${esc(t)}</h2><button data-act="close">Fermer</button></div>`;
function show(o) { S.sheet = o; const f = SHEETS[o.k]; sheet.innerHTML = f(o); sheet.className = o.short ? 'short' : ''; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; live(); }
const close = () => { S.sheet = null; if (sheet.open) sheet.close(); };
const leave = () => { const o = S.sheet; if (o?.k === 'custom' && o.back) return show({k: 'redit', r: o.back}); if (o?.k === 'redit') syncR(); const r = o?.k === 'redit' && (o.r.n.trim() || o.r.ing.length || o.r.st.trim()) ? o.r : null; close(); if (r) toast('Recette non enregistrée', () => show({k: 'redit', r})); };
const autoMeal = () => { const h = new Date().getHours(); return h < 11 ? 'pd' : h < 15 ? 'dej' : h < 18 ? 'col' : 'din'; };
const mealChips = m => `<div class="chips">${Object.entries(MEALS).map(([k, n]) => `<button type="button" data-act="meal" data-v="${k}" aria-pressed="${k === m}">${n}</button>`).join('')}</div>`;
const allFoods = () => [...St.all('a-').filter(x => typeof x.n === 'string').map(x => ({...x, c: 'Mes aliments', perso: true})), ...FOODS];
const favs = () => St.all('f-').filter(f => Array.isArray(f.items) || (f.food && typeof f.food.n === 'string')).map(f => f.items ? {...f, items: objs(f.items).map(x => ({...x, pts: n0(x.pts)}))} : f);
/* Recettes perso : m-*, quantités totales pour « por » parts. Favorites : q-<id>. */
const AISLE = {'Fruits': 'Fruits et légumes', 'Légumes': 'Fruits et légumes', 'Viandes et poissons': 'Boucherie et poisson', 'Oeufs et laitages': 'Frais'};
const mine = () => St.all('m-').filter(r => typeof r.n === 'string').map(r => { const por = Math.max(1, n0(r.por)), ing = objs(r.ing).map(i => ({...i, g: n0(i.g)})); return {...r, t: TYPES[r.t] ? r.t : 'repas', min: n0(r.min), por, full: ing, ing: ing.map(i => ({...i, g: i.g / por})), st: Array.isArray(r.st) ? r.st : [], perso: true}; });
const allRecipes = () => [...mine(), ...RECIPES], findR = id => allRecipes().find(x => x.id === id), isFav = id => !!St.get('q-' + id);
const ingOf = (f, g) => ({n: f.n, g, k: f.k, s: f.s, a: f.a, p: f.p, f: f.f, z: f.z || 0, r: AISLE[f.c] || 'Épicerie', ...(f.sp ? {sp: true} : {})});
function recipeList() {
  const left = Math.max(0, dayState(today()).left), cut = x => x.length > 3 ? x.replace(/[sx]$/, '') : x, w = plain(S.rq || '').split(/[^a-z0-9]+/).filter(Boolean);
  const rs = allRecipes().map(r => ({r, p: E.recipePoints(r), q: isFav(r.id)})).filter(x => {
    if (w.length) { const t = plain(x.r.n + ' ' + x.r.ing.map(i => i.n).join(' ')).split(/[^a-z0-9]+/); return w.every(k => t.some(m => m.startsWith(k) || cut(m) === cut(k))); }
    if (S.rf === 'fav') return x.q; if (S.rf === 'mes') return x.r.perso;
    return x.r.t === S.rtype && (!S.fit || x.p <= left) && (!S.veg || x.r.veg);
  }).sort((a, b) => b.q - a.q || b.p - a.p);
  return rs.map(x => `<button class="row" data-act="recipe" data-v="${esc(x.r.id)}"><span>${esc(x.r.n)}<small>${[nf(x.r.min, 0) + ' min', x.r.veg && 'végétarien', x.q && 'favorite', x.r.perso && 'ma recette'].filter(Boolean).join(', ')}</small></span><span class="pt">${x.p}</span></button>`).join('') || `<p class="mute">${w.length ? 'Aucune recette trouvée avec ces mots.' : S.rf === 'fav' ? 'Pas encore de favorite. Ouvre une recette et touche « Mettre en favorite ».' : S.rf === 'mes' ? 'Pas encore de recette à toi. Touche « Créer une recette » pour ajouter la première.' : 'Aucune idée ne correspond. Désactive « Dans mes points » : ta réserve peut couvrir le reste, et un vrai repas vaut mieux que rien.'}</p>`;
}
/* Cuillères : grammes pour [c. à soupe, c. à café] rase à légèrement bombée, d'après le début du nom. */
const SPOONS = [[/^huile/, 10, 4], [/^beurre de cacah/, 15, 5], [/^(beurre|margarine)/, 15, 5], [/^creme (fraiche|legere|liquide|epaisse)/, 20, 7], [/^(vinaigrette)/, 12, 4], [/^ketchup/, 17, 6], [/^(miel|sirop(?! dilue)|confiture|gelee|pate a tartiner|pesto|houmous|guacamole|tzatziki|sauce tomate)/, 20, 7], [/^(sauce|mayonnaise|moutarde|vinaigre|lait de coco|tapenade|puree de|pate de curry|concentre|fromage frais|tahin)/, 15, 5], [/^sucre/, 12, 4], [/^(farine|parmesan|graines|flocons d|muesli)/, 10, 3], [/^cacao/, 8, 3], [/^(curry|cannelle|paprika|epices)/, 6, 2]];
const spoon = f => { const t = plain(f.n), s = SPOONS.find(x => x[0].test(t)); return s ? [s[1], s[2]] : f.sp ? [15, 5] : null; };
const isSpoon = u => /^[\d/,½ ]+c\. à |^[\d/,½ ]+cuill/.test(u[0]);
for (const f of FOODS) { const s = spoon(f); if (s && f.u) f.u = f.u.map(u => { if (!isSpoon(u)) return u; const n = parseFloat(u[0]) || 1, c = /café/.test(u[0]); return [`${n} c. à ${c ? 'café' : 'soupe'}`, n * s[c ? 1 : 0]]; }); }
/* Quantité en grammes → nombre de cuillères si ça tombe juste (à la demie près). */
function toSpoons(f, g) {
  const s = spoon(f); if (!s || !(g > 0)) return [0, 0];
  for (const k of [0, 1]) { const n = Math.round(g / s[k] * 2) / 2; if (n >= .5 && n <= 12 && Math.abs(n * s[k] - g) < .26) return k ? [0, n] : [n, 0]; }
  return [0, 0];
}
const half = n => n === .5 ? '½' : nf(n, 1);
const qty = (f, g) => { const [a, b] = toSpoons(f, g); return nf(g, 1) + ' g' + (a ? `, ${half(a)} c. à soupe` : b ? `, ${half(b)} c. à café` : ''); };
const portion = f => Array.isArray(f.u) && f.u[0] && +f.u[0][1] > 0 ? [f.u[0][0], +f.u[0][1]] : ['100 g', 100];
const foodRow = f => { const u = portion(f); return `<button class="row" data-act="pick" data-v="${esc(f.id)}"><span>${esc(f.n)}<small>${esc(u[0])}, ${u[1]} g</small></span><span class="pt">${E.foodPoints(f, u[1])}</span></button>`; };
function searchFoods(q) {
  const cut = s => s.length > 3 ? s.replace(/[sx]$/, '') : s, w = plain(q).split(/[^a-z0-9]+/).filter(Boolean).map(k => k === 'coca' ? 'cola' : cut(k)); if (!w.length) return [];
  const at = (t, k) => t.split(/[^a-z0-9]+/).some(m => cut(m) === k) ? 2 : t.split(/[^a-z0-9]+/).some(m => m.startsWith(k)) ? 1 : 0;
  const score = f => { const t = plain(f.n), h = w.map(k => at(t, k)); return h.every(Boolean) ? (f.perso ? 100 : 0) + (String(f.id).startsWith('b-') ? 7 : 0) + (t.startsWith(w[0]) ? 5 : 0) + 6 * Math.min(...h) - t.length / 100 : -1; };
  return allFoods().map(f => ({f, v: score(f)})).filter(x => x.v >= 0).sort((a, b) => b.v - a.v).map(x => x.f);
}
function results(q) {
  if (!q.trim()) {
    const fv = favs(), cnt = new Map();
    for (let i = 0; i < 30; i++) for (const f of day(E.addDays(today(), -i)).foods) if (f.x) { const c = cnt.get(f.n) || {f, c: 0}; c.c++; cnt.set(f.n, c); }
    const rec = [...cnt.values()].sort((a, b) => b.c - a.c).slice(0, 8), y = day(E.addDays(S.day, -1)).foods.filter(f => f.m === S.sheet.m), yp = y.reduce((a, f) => a + f.pts, 0);
    return `${y.length ? `<button class="row" data-act="yesterday"><span><b>${S.day === today() ? 'Comme hier' : 'Comme la veille'}</b><small>${esc(y.map(f => f.n).join(', '))}</small></span><span class="pt">${yp}</span></button>` : ''}
${fv.length ? `<h2>Favoris et repas types</h2>${fv.map(f => f.items ? `<div class="row"><button data-act="addmeal" data-v="${esc(f.id)}" style="flex:1;text-align:left;padding:0"><b>${esc(f.n)}</b><small>${esc(f.items.map(x => x.n).join(', '))}</small></button><span class="pt">${f.items.reduce((a, x) => a + x.pts, 0)}</span><button data-act="delfav" data-v="${esc(f.id)}" aria-label="Retirer ${esc(f.n)} des repas types">×</button></div>` : foodRow(f.food)).join('')}` : ''}
${rec.length ? `<h2>Souvent mangés</h2>${rec.map(x => `<button class="row" data-act="again" data-v="${esc(x.f.i)}"><span>${esc(x.f.n)}<small>${qty(x.f, x.f.g)}</small></span><span class="pt">${x.f.pts}</span></button>`).join('')}` : `<h2>Pour démarrer</h2>${FOODS.filter((f, i) => i % Math.ceil(FOODS.length / 10) === 3).map(foodRow).join('')}`}`;
  }
  const r = searchFoods(q).slice(0, 40).map(f => ({f}));
  return r.map(x => foodRow(x.f)).join('') || `<p class="mute">Aucun aliment trouvé. Recopie les valeurs de l’étiquette avec « Saisir les valeurs ».</p>`;
}
const SHEETS = {
  eat: o => head('Manger') + `<div class="in">${mealChips(o.m)}<input id="q" type="search" placeholder="Chercher un aliment" aria-label="Chercher un aliment" autocomplete="off" value="${esc(o.q)}"><button class="alt" style="width:100%;margin:10px 0 4px" data-act="custom">Saisir les valeurs d’une étiquette</button><div id="res">${results(o.q || '')}</div></div>`,
  food: o => { const f = o.f, isF = favs().some(x => x.food && x.food.id === f.id); return head(f.n) + `<div class="in">${mealChips(o.m)}${spoon(f) ? ['Cuillères à soupe', 'Cuillères à café'].map((n, k) => `<div class="row"><div>${n}<small>${nf(spoon(f)[k])} g l’une</small></div><button class="alt" data-act="spoon" data-v="${k}-" aria-label="Retirer : ${n}">−</button><span class="pt" id="sp-${k}" aria-live="polite">0</span><button class="alt" data-act="spoon" data-v="${k}+" aria-label="Ajouter : ${n}">+</button></div>`).join('') + '<div style="height:14px"></div>' : ''}${f.u?.some(u => !(spoon(f) && isSpoon(u))) ? `<div class="chips">${f.u.filter(u => !(spoon(f) && isSpoon(u))).map(u => `<button data-act="unit" data-v="${esc(u[1])}">${esc(u[0])}</button>`).join('')}</div>` : ''}<label>Quantité (g ou ml)<input id="g" inputmode="decimal" value="${esc(o.g)}"></label><div class="sim"><span class="num" id="g-p">0</span><p id="g-t" style="margin:0"></p></div><button class="go" data-act="${o.i ? 'savefood' : 'addfood'}">${o.i ? 'Enregistrer' : 'Ajouter au journal'}</button><div class="chips" style="margin-top:12px"><button data-act="fav" aria-pressed="${isF}">${isF ? 'Dans tes favoris' : 'Mettre en favori'}</button>${o.i ? '<button data-act="delfood">Supprimer du journal</button>' : ''}${f.perso ? '<button data-act="delcustom">Supprimer cet aliment</button>' : ''}</div><p class="mute">Pour 100 g : ${nf(f.k, 0)} kcal, sucres ${nf(f.s)} g, saturés ${nf(f.a)} g, protéines ${nf(f.p)} g, fibres ${nf(f.f)} g.${f.z ? ' Fruit ou légume nature : 0 point.' : ''}</p></div>`; },
  fixed: o => head(o.f.n) + `<div class="in">${mealChips(o.m)}<p>Une part, ${pl(o.f.pts)}.</p><button class="go" data-act="savefixed">Enregistrer</button><button class="alt" style="width:100%;margin-top:10px" data-act="delfood">Supprimer du journal</button></div>`,
  custom: () => head('Saisir une étiquette') + `<form class="in" data-form="custom" novalidate><p class="mute">Recopie la colonne « pour 100 g ». Les fibres peuvent rester vides.</p><label>Nom<input id="a-n" maxlength="60"></label><div class="grid" style="margin-top:14px"><label>Énergie (kcal)<input id="a-k" inputmode="decimal"></label><label>Dont sucres (g)<input id="a-s" inputmode="decimal"></label><label>Dont saturés (g)<input id="a-a" inputmode="decimal"></label><label>Protéines (g)<input id="a-p" inputmode="decimal"></label><label>Fibres (g)<input id="a-f" inputmode="decimal"></label><label>Ta portion (g)<input id="a-g" inputmode="decimal" value="100"></label></div><label class="veg"><input id="a-sp" type="checkbox">Se dose à la cuillère (sauce, sucre, huile…)</label><p class="err" id="a-err" role="alert" style="margin-top:14px"></p><button class="go">Voir les points</button></form>`,
  move: o => head('Bouger') + `<div class="in">${o.s ? `<div class="chips"><button data-act="unsport">${esc(SPORTS.find(x => x.id === o.s).n)} (changer)</button></div><div class="chips">${['Doux', 'Modéré', 'Intense'].map((n, i) => `<button data-act="lvl" data-v="${i}" aria-pressed="${o.l === i}">${n}</button>`).join('')}</div><label>Durée (minutes)<input id="min" inputmode="numeric" value="${esc(o.min)}"></label><div class="chips" style="margin-top:10px">${[20, 30, 45, 60, 90].map(x => `<button data-act="mins" data-v="${x}">${x}</button>`).join('')}</div><div class="sim"><span class="num" id="m-p">0</span><p id="m-t" style="margin:0"></p></div><button class="go" data-act="addsport">Ajouter</button>` : `<input id="sq" type="search" placeholder="Chercher un sport" aria-label="Chercher un sport" autocomplete="off"><div id="sres">${sports('')}</div>`}</div>`,
  weigh: o => head('Me peser') + `<form class="in" data-form="weigh" novalidate><p class="mute">Le matin à jeun, une à trois fois par semaine suffit.</p><div class="grid"><label>Poids (kg)<input id="w-kg" inputmode="decimal"></label><label>Tour de taille (cm)<input id="w-wa" inputmode="decimal" placeholder="Facultatif"></label></div><label style="margin-top:14px">Date<input id="w-d" type="date" value="${esc(o.d)}" max="${today()}"></label><p class="err" id="w-err" role="alert" style="margin-top:14px"></p><button class="go">Enregistrer</button></form>`,
  steps: () => head('Pas du jour') + `<form class="in" data-form="steps"><label>Nombre de pas<input id="st" inputmode="numeric" value="${day(S.day).steps || ''}"></label><button class="go" style="margin-top:14px">Enregistrer</button></form>`,
  recipe: o => { const r = findR(o.id), p = E.recipePoints(r); return head(r.n) + `<div class="in"><div class="sim"><span class="num">${p}</span><p id="r-t" style="margin:0"></p></div><div class="chips"><button data-act="favrecipe" aria-pressed="${isFav(r.id)}">${isFav(r.id) ? 'Dans tes favorites' : 'Mettre en favorite'}</button><button data-act="editrecipe">${r.perso ? 'Modifier' : 'Adapter à ma façon'}</button>${r.perso ? '<button data-act="delrecipe">Supprimer</button>' : ''}</div><h3>${r.por > 1 ? `Pour une part sur ${r.por}` : 'Pour une personne'}</h3>${r.ing.map(i => `<div class="row" style="min-height:44px"><div>${esc(i.n)}</div><span>${qty(i, i.g)}</span></div>`).join('')}<h3 style="margin:20px 0 8px">Préparation, ${nf(r.min, 0)} min</h3>${r.st.length ? `<ol style="padding-left:20px;margin:0 0 20px">${r.st.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '<p class="mute">Aucune étape notée.</p>'}<h3 style="margin:0 0 8px">Pour quels jours ?</h3>${dayChips(o.ds)}${mealChips(o.m)}<button class="go" data-act="addrecipe">Ajouter au journal</button><button class="alt" style="width:100%;margin-top:10px" data-act="shop">Mettre dans les courses</button><p class="mute" id="r-c" style="margin-top:8px"></p></div>`; },
  copymeal: o => { const fs = day(o.d).foods.filter(f => f.m === o.m); return head('Copier ce repas') + `<div class="in"><p><b>${MEALS[o.m]}</b>, ${pl(fs.reduce((a, f) => a + f.pts, 0))} : ${esc(fs.map(f => f.n).join(', '))}</p><h3 style="margin:0 0 8px">Pour quels jours ?</h3>${dayChips(o.ds, o.d)}<p class="err" id="t-err" role="alert"></p><button class="go" data-act="docopy">Copier</button></div>`; },
  redit: o => { const r = o.r; return head(r.id ? 'Modifier ma recette' : 'Ma recette') + `<div class="in"><label>Nom<input id="r-n" maxlength="80" value="${esc(r.n)}"></label><div class="grid" style="margin-top:14px"><label>Moment<select id="r-ty">${opt(Object.entries(TYPES), r.t)}</select></label><label>Durée (min)<input id="r-min" inputmode="numeric" value="${esc(r.min)}"></label><label>Nombre de parts<input id="r-por" inputmode="numeric" value="${esc(r.por)}"></label></div><label class="veg"><input id="r-veg" type="checkbox" ${r.veg ? 'checked' : ''}>Recette végétarienne</label>
<h3 style="margin:18px 0 4px">Ingrédients, pour toutes les parts</h3>${r.ing.map((i, k) => `<div class="row"><div>${esc(i.n)}${spoon(i) ? `<span class="spn"><button class="alt" data-act="ingspoon" data-v="${k}-0" aria-label="Ajouter une cuillère à soupe de ${esc(i.n)}">+1 c. à s.</button><button class="alt" data-act="ingspoon" data-v="${k}-1" aria-label="Ajouter une cuillère à café de ${esc(i.n)}">+1 c. à c.</button></span>` : ''}</div><input id="ri-${k}" class="qty" inputmode="decimal" aria-label="Quantité de ${esc(i.n)} en grammes" value="${esc(String(i.g).replace('.', ','))}"><span>g</span><button data-act="ingdel" data-v="${k}" aria-label="Retirer ${esc(i.n)}">×</button></div>`).join('') || '<p class="mute">Cherche un ingrédient ci-dessous pour l’ajouter.</p>'}
<input id="iq" type="search" placeholder="Ajouter un ingrédient" aria-label="Chercher un ingrédient à ajouter" autocomplete="off" style="margin-top:12px"><div id="ires"></div><button class="alt" style="width:100%;margin-top:10px" data-act="ingcustom">Ingrédient absent : saisir l’étiquette</button>
<label style="margin-top:18px">Préparation, une étape par ligne<textarea id="r-st" rows="5" maxlength="4000">${esc(r.st)}</textarea></label><div class="sim"><span class="num" id="r-p">0</span><p style="margin:0" id="r-pt"></p></div><p class="err" id="r-err" role="alert"></p><button class="go" data-act="saverecipe">Enregistrer la recette</button></div>`; },
  text: o => head(o.t) + `<form class="in" data-form="${o.form || ''}"><p>${esc(o.p)}</p>${o.area ? `<textarea id="tx" aria-label="Données" style="width:100%;height:220px;font:14px monospace;background:var(--bg);color:inherit;border:1.5px solid var(--line);border-radius:12px;padding:10px" ${o.v ? 'readonly' : ''}>${esc(o.v || '')}</textarea>` : ''}${o.name ? '<label>Nom<input id="fm" maxlength="60"></label>' : ''}<p class="err" id="t-err" role="alert" style="margin-top:10px"></p>${o.btn ? `<button class="go">${esc(o.btn)}</button>` : ''}</form>`
};
const sports = q => { const w = plain(q); return SPORTS.filter(s => plain(s.n).includes(w)).map(s => `<button class="row" data-act="sport" data-v="${esc(s.id)}"><span>${esc(s.n)}</span></button>`).join('') || '<p class="mute">Aucun sport trouvé. Choisis le plus proche en effort.</p>'; };
const worst = ds => ds.reduce((a, d) => dayState(d).left < dayState(a).left ? d : a, ds[0] || today());
const leftTxt = (l, m, p, old) => {
  if (m !== 'cheat' && l >= 0) return `Il te restera <b>${pl(l)}</b> pour la journée.`;
  const d = S.sheet?.k === 'recipe' ? worst(S.sheet.ds) : S.day, need = m === 'cheat' ? p : Math.min(p, -l), back = !old ? 0 : old.m === 'cheat' ? old.pts : Math.min(old.pts, Math.max(0, -dayState(d).left)), rl = Math.max(0, reserveLeft(d) + back);
  return need <= rl ? `<b>${pl(need)}</b> ${need > 1 ? 'viendront' : 'viendra'} de ta réserve cheat meal.` : rl ? `<b>${pl(rl)}</b> de ta réserve cheat meal, puis <b>${pl(need - rl)}</b> au-delà.` : `<b>${pl(need)}</b> au-delà : la réserve de la semaine est déjà utilisée.`;
};
/* Simulateur : effet d’un ajout avant de valider */
function live() {
  const o = S.sheet; if (!o) return;
  if (o.k === 'food') { const g = num('g'), p = g > 0 ? E.foodPoints(o.f, g) : 0, old = o.i ? day(S.day).foods.find(x => x.i === o.i) : null; o.g = $('#g').value; if (spoon(o.f)) (o.sp || toSpoons(o.f, g)).forEach((n, k) => { $('#sp-' + k).textContent = n ? half(n) : '0'; }); $('#g-p').textContent = p; $('#g-t').innerHTML = leftTxt(dayState(S.day).left + (old && old.m !== 'cheat' ? old.pts : 0) - p, o.m, p, old); }
  if (o.k === 'recipe') { const p = E.recipePoints(findR(o.id)); const d = worst(o.ds), n = o.ds.length; $('#r-t').innerHTML = (n > 1 ? `Sur ${n} jours. Le plus chargé, ${esc(dayName(d).toLowerCase())} : ` : d !== today() ? `${esc(dayName(d))} : ` : '') + leftTxt(dayState(d).left - p, o.m, p); $('#r-c').textContent = n > 1 ? `Les courses seront comptées pour ${Math.max(n, findR(o.id).por || 1)} parts.` : ''; }
  if (o.k === 'redit') { syncR(); const n = Math.max(1, Math.round(n0(o.r.por))); $('#r-p').textContent = E.recipePoints({ing: o.r.ing.map(i => ({...i, g: i.g / n}))}); $('#r-pt').textContent = n > 1 ? `points par part, pour ${n} parts` : 'points pour la recette entière'; }
  if (o.k === 'move' && o.s) { const r = sportCalc(); o.min = $('#min').value; $('#m-p').textContent = '+' + r.pts; $('#m-t').textContent = `Environ ${r.kcal} kcal en plus de ta dépense de repos. Points à utiliser le jour même.`; }
}
/* L’éditeur garde dans S.sheet.r ce qui est tapé, pour survivre à chaque réaffichage. */
function syncR() {
  const r = S.sheet.r, q = v => Number.isFinite(v) ? Math.max(0, v) : 0;
  Object.assign(r, {n: $('#r-n').value, t: $('#r-ty').value, min: $('#r-min').value, por: $('#r-por').value, veg: $('#r-veg').checked, st: $('#r-st').value});
  r.ing.forEach((i, k) => { i.g = q(num('ri-' + k)); });
}
function redo() { const y = sheet.scrollTop; show(S.sheet); sheet.scrollTop = y; }
const sportCalc = () => { const o = S.sheet, m = num('min'); return m > 0 && m <= 1000 ? E.sport(SPORTS.find(x => x.id === o.s).met[o.l], curKg(), m) : {kcal: 0, pts: 0}; };

/* Rendu */
function charts() {
  const cw = $('#cw'); if (!cw) return; const p = profile();
  window.Charts.weight(cw, {points: E.trend(weights()), goal: p.goal, start: planDoc().startKg || p.kg});
  const wk = E.week(S.week || today()); window.Charts.week($('#cs'), {days: wk.map(d => { const s = d > today() ? {eaten: 0, sport: 0} : dayState(d); return {d, eaten: s.eaten, sport: s.sport}; }), daily: budget(wk[0]).daily});
}
function render() {
  dirty = false; const p = profile(), nav = $('nav'); nav.hidden = !p; S.day ||= today();
  view.innerHTML = !p ? vStart() : {jour: vJour, suivi: vSuivi, repas: vRepas, profil: vProfil}[S.tab]();
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === S.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  charts();
}
const busy = () => formTouched || (view.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox');
function refresh() { ensureWeek(); if (S.sheet?.k === 'recipe' && !findR(S.sheet.id)) { close(); toast('Cette recette a été supprimée sur un autre appareil.'); } if (busy()) dirty = true; else render(); }
function toast(t, u) { clearTimeout(toastT); undo = u || null; const host = sheet.open ? sheet : document.body; host.append(toastEl); toastEl.innerHTML = `<span>${esc(t)}</span>${u ? '<button data-act="undo">Annuler</button>' : ''}`; toastEl.style.display = 'flex'; toastT = setTimeout(() => toastEl.style.display = 'none', 6000); }
/* Annuler ne défait que l’action, pas ce qui a été noté depuis. */
function revert(d, b, a) {
  const c = day(d);
  for (const k of ['foods', 'sports']) {
    const A = new Map(a[k].map(x => [x.i, x])), B = new Map(b[k].map(x => [x.i, x])), same = i => JSON.stringify(A.get(i)) === JSON.stringify(B.get(i));
    c[k] = c[k].filter(x => B.has(x.i) || !A.has(x.i)).map(x => A.has(x.i) && !same(x.i) ? B.get(x.i) : x).concat(b[k].filter(x => !A.has(x.i)));
  }
  if (a.steps !== b.steps) c.steps = b.steps;
  saveDay(d, c);
}
function changeDays(ds, fn, msg) {
  const done = ds.map(d => { const before = copy(day(d)), x = copy(before); fn(x); saveDay(d, x); return [d, before, x]; });
  close(); render(); toast(msg, () => done.forEach(a => revert(...a)));
}
function change(d, fn, msg) { const before = copy(day(d)), x = copy(before); fn(x); saveDay(d, x); close(); render(); if (msg) toast(msg, () => revert(d, before, x)); }
const entry = (f, g, m) => ({i: uid(), m, n: f.n, g, pts: E.foodPoints(f, g), x: {id: f.id, n: f.n, k: f.k, s: f.s, a: f.a, p: f.p, f: f.f, z: f.z || 0, u: f.u || [], ...(f.sp ? {sp: true} : {})}});
const openFood = (f, g, m, i) => show({k: 'food', f: {...f, u: f.u || []}, g: g ?? portion(f)[1], m, i});
const clone = (fs, m) => fs.map(f => ({...copy(f), i: uid(), m}));

const ACT = {
  tab: v => { formTouched = false; toastEl.style.display = 'none'; S.tab = v; S.day = today(); S.week = null; render(); scrollTo(0, 0); },
  day: v => { const d = E.addDays(S.day, +v); if (d <= maxDay()) { S.day = d; render(); } },
  week: v => { const d = E.addDays(S.week || today(), +v); if (E.week(d)[0] <= today()) { S.week = d; render(); } },
  eat: () => show({k: 'eat', m: autoMeal(), q: ''}), move: () => show({k: 'move'}), weigh: () => show({k: 'weigh', d: today(), short: true}), steps: () => show({k: 'steps', short: true}),
  close: leave, meal: v => { const o = S.sheet; o.m = v; sheet.querySelectorAll('[data-act=meal]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); if (o.k === 'eat') $('#res').innerHTML = results($('#q').value); live(); },
  custom: () => show({k: 'custom', m: S.sheet.m}),
  pick: v => { const f = allFoods().find(x => x.id === v) || favs().map(x => x.food).find(x => x && x.id === v); if (f) openFood(f, null, S.sheet.m); },
  again: v => { for (let i = 0; i < 30; i++) { const f = day(E.addDays(today(), -i)).foods.find(x => x.i === v); if (f) return openFood(f.x, f.g, S.sheet.m); } },
  unit: v => { S.sheet.sp = null; $('#g').value = v; live(); },
  spoon: v => {
    const o = S.sheet, s = spoon(o.f), k = +v[0], c = o.sp || toSpoons(o.f, num('g')), n = c[k];
    c[k] = v[1] === '+' ? (n === .5 ? 1 : Math.min(20, n + 1)) : n > 1 ? n - 1 : n === 1 ? .5 : 0;
    o.sp = c; $('#g').value = String(Math.round((c[0] * s[0] + c[1] * s[1]) * 10) / 10).replace('.', ','); live();
  },
  ingspoon: v => { const [k, c] = v.split('-').map(Number), i = S.sheet.r.ing[k], x = $('#ri-' + k), g = num('ri-' + k); x.value = String(Math.round(((g > 0 ? g : 0) + spoon(i)[c]) * 10) / 10).replace('.', ','); live(); },
 mins: v => { $('#min').value = v; live(); },
  addfood: () => { const o = S.sheet, g = num('g'); if (!(g > 0 && g <= 5000)) return toast('Indique une quantité entre 1 et 5 000 g.'); const e = entry(o.f, g, o.m); change(S.day, x => x.foods.push(e), `Ajouté : ${o.f.n}, ${pl(e.pts)}`); },
  edit: v => { const f = day(S.day).foods.find(x => x.i === v); if (!f) return; f.x ? openFood(f.x, f.g, f.m, f.i) : show({k: 'fixed', f, m: f.m, i: f.i, short: true}); },
  savefood: () => { const o = S.sheet, g = num('g'); if (!(g > 0 && g <= 5000)) return toast('Indique une quantité entre 1 et 5 000 g.'); change(S.day, x => { const k = x.foods.findIndex(f => f.i === o.i); if (k >= 0) x.foods[k] = {...entry(o.f, g, o.m), i: o.i}; }, 'Modifié'); },
  savefixed: () => { const o = S.sheet; change(S.day, x => { const f = x.foods.find(f => f.i === o.i); if (f) f.m = o.m; }, 'Modifié'); },
  delfood: () => { const o = S.sheet; change(S.day, x => { x.foods = x.foods.filter(f => f.i !== o.i); }, 'Supprimé du journal'); },
  yesterday: () => { const m = S.sheet.m, y = day(E.addDays(S.day, -1)).foods.filter(f => f.m === m); change(S.day, x => x.foods.push(...clone(y, m)), 'Repas de la veille recopié'); },
  addmeal: v => { const m = S.sheet.m, f = St.get(v); if (f) change(S.day, x => x.foods.push(...clone(f.items, m)), 'Ajouté : ' + f.n); },
  favmeal: v => show({k: 'text', t: 'Garder ce repas', p: 'Tu pourras l’ajouter en un geste la prochaine fois.', name: true, form: 'favmeal', m: v, btn: 'Enregistrer', short: true}),
  fav: () => { const o = S.sheet, x = favs().find(q => q.food && q.food.id === o.f.id); o.g = $('#g').value; if (x) St.del(x.id); else St.put('f-' + uid(), {food: copy(o.f)}); show(o); },
  delfav: v => { St.del(v); $('#res').innerHTML = results(''); },
  delcustom: () => { St.del(S.sheet.f.id); close(); toast('Aliment supprimé'); },
  sport: v => show({...S.sheet, s: v, l: 1, min: 30}), unsport: () => show({k: 'move'}),
  lvl: v => { S.sheet.l = +v; sheet.querySelectorAll('[data-act=lvl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); live(); },
  addsport: () => { const o = S.sheet, r = sportCalc(), s = SPORTS.find(x => x.id === o.s); if (!r.kcal) return toast('Indique une durée en minutes.'); const min = Math.round(num('min')); change(S.day, x => x.sports.push({i: uid(), n: s.n, min, l: o.l, ...r}), `Ajouté : ${s.n}, +${pl(r.pts)}`); },
  delsport: v => change(S.day, x => { x.sports = x.sports.filter(s => s.i !== v); }, 'Activité supprimée'),
  water: v => { const x = copy(day(S.day)); x.water = Math.max(0, Math.min(40, x.water + +v)); saveDay(S.day, x); render(); },
  delw: v => { const w = St.get('p-' + v); St.del('p-' + v); render(); toast('Pesée supprimée', () => St.put('p-' + v, copy({d: w.d, kg: w.kg, waist: w.waist ?? null}))); },
  sub: v => { toastEl.style.display = 'none'; S.sub = v; render(); }, rf: v => { S.rf = S.rf === v ? '' : v; S.rq = ''; render(); }, rtype: v => { S.rf = ''; S.rq = ''; S.rtype = v; render(); }, fit: () => { S.fit = !S.fit; render(); }, veg: () => { S.veg = !S.veg; render(); },
  recipe: v => { const r = findR(v); show({k: 'recipe', id: v, ds: [today()], m: r.t === 'petit-dej' ? 'pd' : r.t === 'collation' ? 'col' : autoMeal() === 'din' ? 'din' : 'dej'}); },
  newrecipe: () => show({k: 'redit', r: {n: '', t: S.rtype, veg: false, min: 20, por: 1, ing: [], st: ''}}),
  editrecipe: () => { const r = findR(S.sheet.id); show({k: 'redit', r: {id: r.perso ? r.id : null, n: r.perso ? r.n : r.n + ' (ma version)', t: r.t, veg: !!r.veg, min: r.min, por: r.por || 1, ing: copy(r.full || r.ing), st: r.st.join('\n'), o0: r.perso ? St.get(r.id) : null}}); },
  favrecipe: () => { const o = S.sheet, k = 'q-' + o.id; St.get(k) ? St.del(k) : St.put(k, {rid: o.id}); show(o); render(); },
  delrecipe: () => { const id = S.sheet.id, {id: _, ...b} = copy(St.get(id)), q = isFav(id); St.del(id); if (q) St.del('q-' + id); close(); render(); toast('Recette supprimée', () => { St.put(id, b); if (q) St.put('q-' + id, {rid: id}); }); },
  ingadd: v => { syncR(); const f = allFoods().find(x => x.id === v); if (f) S.sheet.r.ing.push(ingOf(f, portion(f)[1])); redo(); },
  ingdel: v => { syncR(); S.sheet.r.ing.splice(+v, 1); redo(); },
  ingcustom: () => { syncR(); show({k: 'custom', back: S.sheet.r}); },
  saverecipe: () => {
    syncR(); const r = S.sheet.r, por = Math.round(num('r-por')), er = !r.n.trim() ? 'Donne un nom à ta recette.' : !r.ing.length ? 'Ajoute au moins un ingrédient.' : r.ing.some(i => !(i.g > 0 && i.g <= 20000)) ? 'Indique une quantité entre 1 et 20 000 g pour chaque ingrédient.' : n0(num('r-min')) > 1440 ? 'La durée doit être en minutes, 1 440 au plus.' : !(por >= 1 && por <= 50) ? 'Le nombre de parts doit être entre 1 et 50.' : '';
    if (er) return $('#r-err').textContent = er; const id = r.id || 'm-' + uid();
    const doc = copy({n: r.n.trim(), t: r.t, veg: r.veg, min: Math.round(n0(num('r-min'))), por, ing: r.ing, st: r.st.split('\n').map(x => x.trim()).filter(Boolean)}), now = St.get(id);
    if (now && r.o0) for (const k in doc) if (JSON.stringify(doc[k]) === JSON.stringify(r.o0[k])) doc[k] = now[k];
    St.put(id, doc);
    close(); S.tab = 'repas'; S.sub = 'idees'; S.rf = 'mes'; S.rq = ''; render(); toast('Recette enregistrée');
  },
  addrecipe: () => { const o = S.sheet, r = findR(o.id), p = E.recipePoints(r), n = o.ds.length; if (!n) return toast('Choisis au moins un jour.'); changeDays(o.ds, x => x.foods.push({i: uid(), m: o.m, n: r.n, pts: p}), `Ajouté : ${r.n}, ${pl(p)}${n > 1 ? ` par jour sur ${n} jours` : o.ds[0] === today() ? '' : ', ' + dayName(o.ds[0]).toLowerCase()}`); },
  pday: v => { if ($('#t-err')) $('#t-err').textContent = ''; const o = S.sheet, k = o.ds.indexOf(v); k >= 0 ? o.ds.splice(k, 1) : o.ds.push(v); o.ds.sort(); sheet.querySelectorAll('[data-act=pday]').forEach(b => b.setAttribute('aria-pressed', o.ds.includes(b.dataset.v))); live(); },
  copymeal: v => show({k: 'copymeal', m: v, d: S.day, ds: S.day <= today() ? [E.addDays(today(), S.day < today() ? 0 : 1)] : [], short: true}),
  docopy: () => { const o = S.sheet, fs = day(o.d).foods.filter(f => f.m === o.m), n = o.ds.length; if (!n) return $('#t-err').textContent = 'Choisis au moins un jour.'; changeDays(o.ds, x => x.foods.push(...clone(fs, o.m)), n > 1 ? `Repas copié sur ${n} jours` : `Repas copié : ${dayName(o.ds[0]).toLowerCase()}`); },
  shop: () => { const r = findR(S.sheet.id), it = copy((St.get('courses') || {}).items || []); const n = Math.max(1, S.sheet.ds.length, r.por || 1); for (const i of r.ing) { const g = Math.round(i.g * n * 10) / 10, e = it.find(x => x.n === i.n && !x.ok); e ? e.g = (e.g || 0) + g : it.push({i: uid(), n: i.n, g, r: i.r, ok: false}); } St.put('courses', {items: it}); close(); render(); toast(n > 1 ? `Ingrédients ajoutés aux courses, pour ${n} parts` : 'Ingrédients ajoutés aux courses'); },
  cdone: () => { const it = St.get('courses').items; if (!it.some(x => x.ok)) return toast('Aucun article coché.'); const b = copy(it); St.put('courses', {items: copy(it.filter(x => !x.ok))}); render(); toast('Articles cochés retirés', () => St.put('courses', {items: [...copy((St.get('courses') || {}).items || []), ...b.filter(x => x.ok)]})); },
  call: () => { const it = copy(St.get('courses').items), v = !it.every(x => x.ok); it.forEach(x => { x.ok = v; }); St.put('courses', {items: it}); render(); },
  ccopy: () => clip(St.get('courses').items.filter((x, i, l) => !x.ok || l.every(y => y.ok)).map(x => `${x.n}${x.g ? `, ${Math.round(x.g)} g` : ''}`).join('\n'), 'Liste copiée'),
  export: () => clip(JSON.stringify(St.exportAll()), 'Données copiées. Colle-les dans une note pour les garder.'),
  import: () => show({k: 'text', t: 'Restaurer une copie', p: 'Colle les données copiées depuis cette app. Elles s’ajoutent à celles d’ici et remplacent les mêmes jours.', area: true, form: 'import', btn: 'Restaurer'}),
  wipe: () => show({k: 'text', t: 'Tout effacer ?', p: 'Journal, pesées, favoris et profil seront supprimés. C’est définitif : copie tes données avant si tu veux les garder.', form: 'wipe', btn: 'Effacer définitivement', short: true}),
  undo: () => { const u = undo; undo = null; toastEl.style.display = 'none'; if (u) { u(); render(); } }
};
async function clip(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { show({k: 'text', t: 'À copier', p: 'Sélectionne ce texte et copie-le.', area: true, v: t}); } }

const FORM = {
  profil: () => {
    const first = !profile(), v = {sex: $('#f-sex').value, age: num('f-age'), cm: num('f-cm'), kg: num('f-kg'), goal: num('f-goal'), act: +$('#f-act').value, pace: +$('#f-pace').value, res: +$('#f-res').value}, was = profile(), kept = e => e.tagName === 'SELECT' ? !!e.selectedOptions[0]?.defaultSelected : e.value === e.defaultValue;
    if (was) for (const k of ['sex', 'age', 'cm', 'goal', 'act', 'pace', 'res']) if (kept($('#f-' + k))) v[k] = was[k] ?? v[k];
    const er = !v.sex ? ['Choisis un sexe : la formule de dépense en dépend.'] : E.checkProfile(first || v.goal !== profile().goal ? v : {...v, kg: Math.max(v.kg, v.goal)}); if (er.length) return $('#f-err').textContent = er.join(' ');
    const t = today(), kgSaisi = !kept($('#f-kg')); formTouched = false;
    St.put('profil', v); if (first || kgSaisi) St.put('p-' + t, {...(St.get('p-' + t) || {}), id: undefined, d: t, kg: v.kg});
    const pd = copy(planDoc()); pd.weeks ||= {}; if (first) { pd.startKg = v.kg; pd.startD = t; }
    pd.adj ||= 0; const mon = E.week(t)[0], now = first || !E.week(t).some(d => day(d).foods.length);
    if (now) pd.weeks[mon] = {...compute(v, pd.adj), change: 0, reason: first ? 'Première semaine : le budget part de ton profil.' : 'Budget recalculé après la mise à jour de ton profil.'}; else pd.reset = true;
    St.put('plan', pd); document.activeElement?.blur(); S.tab = 'jour'; S.day = t; render(); scrollTo(0, 0); toast(now ? `${pl(pd.weeks[mon].daily)} par jour et ${pd.weeks[mon].reserve} en réserve` : 'Profil enregistré. Le nouveau budget commence lundi.');
  },
  custom: () => {
    const n = $('#a-n').value.trim(), z = id => { const v = num(id); return Number.isNaN(v) ? 0 : v; }, f = {id: 'a-' + uid(), n, k: num('a-k'), s: z('a-s'), a: z('a-a'), p: z('a-p'), f: z('a-f'), z: 0, ...($('#a-sp').checked ? {sp: true} : {})}, g = num('a-g');
    const bad = !n ? 'Donne un nom à cet aliment.' : !(f.k >= 0 && f.k <= 900) ? 'L’énergie doit être en kcal pour 100 g, entre 0 et 900.' : [f.s, f.a, f.p, f.f].some(x => x < 0 || x > 100) || f.s + f.a + f.p + f.f > 101 ? 'Vérifie les grammes : ils dépassent 100 g pour 100 g.' : !(g > 0 && g <= 5000) ? 'Indique ta portion en grammes.' : '';
    if (bad) return $('#a-err').textContent = bad; f.u = [['Ma portion', g]]; const m = S.sheet.m; const {id, ...body} = f; St.put(id, body); if (S.sheet.back) { const b = S.sheet.back; b.ing.push(ingOf(f, g)); return show({k: 'redit', r: b}); } openFood({...f, perso: true}, g, m);
  },
  weigh: () => {
    const kg = num('w-kg'), wa = num('w-wa'), d = $('#w-d').value, er = !(kg >= 30 && kg <= 350) ? 'Indique un poids en kg, par exemple 82,4.' : !d || d > today() ? 'Choisis une date passée ou aujourd’hui.' : $('#w-wa').value && !(wa >= 40 && wa <= 250) ? 'Le tour de taille doit être en cm.' : '';
    if (er) return $('#w-err').textContent = er; const old = St.get('p-' + d); St.put('p-' + d, {d, kg, waist: wa > 0 ? wa : old?.waist ?? null}); close(); render(); toast(`${nf(kg)} kg enregistrés`, () => old ? St.put('p-' + d, copy({d, kg: old.kg, waist: old.waist ?? null})) : St.del('p-' + d));
  },
  steps: () => { const v = num('st'); change(S.day, x => { x.steps = v > 0 ? Math.min(100000, Math.round(v)) : 0; }, 'Pas enregistrés'); },
  favmeal: () => { const n = $('#fm').value.trim(); if (!n) return $('#t-err').textContent = 'Donne un nom à ce repas.'; St.put('f-' + uid(), {n, items: copy(day(S.day).foods.filter(f => f.m === S.sheet.m))}); close(); toast('Repas type enregistré'); },
  course: () => { const n = $('#c-new').value.trim(); if (!n) return; const it = copy((St.get('courses') || {}).items || []); it.push({i: uid(), n, r: 'Autres', ok: false}); St.put('courses', {items: it}); render(); $('#c-new').focus(); },
  import: () => { try { const o = JSON.parse($('#tx').value); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; const src = o.docs || o, ok = Object.fromEntries(Object.entries(src).filter(([k]) => /^((j|p)-\d{4}-\d\d-\d\d|[fam]-[a-z0-9]+|q-[a-z0-9-]+|plan|profil|courses)$/.test(k))); if (!Object.keys(ok).length || (ok.profil && E.checkProfile({...ok.profil, kg: Math.max(ok.profil.kg, ok.profil.goal)}).length)) throw 0; if (ok.plan) ok.plan = {...ok.plan, weeks: {...planDoc().weeks, ...ok.plan.weeks}}; St.importAll(ok); close(); render(); toast('Données restaurées'); } catch { $('#t-err').textContent = 'Ce texte n’est pas une copie valide de cette app.'; } },
  wipe: () => { for (const k of ['j-', 'p-', 'f-', 'a-', 'm-', 'q-', 'plan', 'courses', 'profil']) for (const x of St.all(k)) St.del(x.id); close(); S.tab = 'jour'; render(); toast('Toutes tes données sont effacées'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) { if (b.form && b.type !== 'button') e.preventDefault(); ACT[b.dataset.act](b.dataset.v); } });
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.form]?.(); });
document.addEventListener('input', e => {
  const i = e.target.id; if (e.target.closest('[data-form=profil]')) formTouched = true;
  if (i === 'q') { S.sheet.q = e.target.value; $('#res').innerHTML = results(e.target.value); } else if (i === 'rq') { S.rq = e.target.value; $('#rres').innerHTML = recipeList(); } else if (i === 'iq') $('#ires').innerHTML = searchFoods(e.target.value).slice(0, 8).map(f => `<button class="row" data-act="ingadd" data-v="${esc(f.id)}"><span>${esc(f.n)}</span><span aria-hidden="true">Ajouter</span></button>`).join(''); else if (S.sheet?.k === 'redit') live(); else if (i === 'sq') $('#sres').innerHTML = sports(e.target.value); else if (i === 'g' || i === 'min') { if (i === 'g') S.sheet.sp = null; live(); }
});
document.addEventListener('change', e => { const c = e.target.dataset?.c; if (c) { const it = copy(St.get('courses').items), x = it.find(q => q.i === c); if (x) x.ok = e.target.checked; St.put('courses', {items: it}); const b = $('[data-act=call]'); if (b) b.textContent = allTxt(it); } });
view.addEventListener('focusout', () => setTimeout(() => { if (dirty && !busy()) render(); }));
sheet.addEventListener('close', () => { S.sheet = null; document.body.append(toastEl); });
sheet.addEventListener('click', e => { if (e.target === sheet) leave(); });
sheet.addEventListener('cancel', e => { e.preventDefault(); leave(); });
let last = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== last) { if (S.day === last) S.day = today(); last = today(); if (busy()) dirty = true; else render(); setTimeout(refresh, 5000); } });
let wT, wW = innerWidth; addEventListener('resize', () => { if (innerWidth === wW) return; wW = innerWidth; clearTimeout(wT); wT = setTimeout(charts, 150); });

/* Une nouvelle version recharge la page : on garde l’écran et la saisie en cours. */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({S: copy(S), t: formTouched, v: [...document.querySelectorAll('#view input[id],#view select[id],#sheet input[id],#sheet textarea[id]')].map(x => [x.id, x.value])}));
function start(d) {
  if (d?.S) Object.assign(S, d.S); const sh = S.sheet; S.sheet = null; let back = d?.v;
  const restore = () => { if (!back) return; if (sh && !S.sheet && profile()) { try { show(sh); } catch { S.sheet = null; } } let miss = false; for (const [i, v] of back) { const x = document.getElementById(i); if (x) x.type === 'checkbox' || (x.value = v); else miss = true; } if (d.t) formTouched = true; if (!miss) back = null; live(); };
  St.open(() => { refresh(); restore(); }); refresh(); restore();
}
hot?.ready ? hot.ready(start) : start(hot?.data);
}
