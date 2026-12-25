/* Moteur de calcul : fonctions pures, sans DOM. Expose window.Engine. */
(function (root) {
  'use strict';

  var KCAL_PT = 35;          // 1 point aliment = 35 kcal
  var KCAL_KG = 7700;        // énergie d'un kilo de masse corporelle
  var FREE_KCAL = 200;       // part réservée aux aliments à 0 point
  var ADJ_MAX = 8;
  var DAY_MS = 86400000;

  // ---------- Outils ----------
  // Nombre fini, ou def. Accepte '72,5'. null, '' et booléens => def.
  function num(v, def) {
    if (typeof v === 'string') {
      v = v.trim().replace(',', '.');
      v = v === '' ? NaN : Number(v);
    }
    return typeof v === 'number' && isFinite(v) ? v : def;
  }
  function pos(v) { return Math.max(0, num(v, 0)); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function round(v, dec) {
    var m = Math.pow(10, dec || 0);
    return Math.round(v * m) / m + 0;
  }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function fr(v, dec) { return String(round(v, dec == null ? 1 : dec)).replace('.', ','); }

  // ---------- Dates ----------
  // Calculs en UTC sur le calendrier : insensibles au changement d'heure.
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toIndex(s) {
    var m = typeof s === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    var t = Date.UTC(+m[1], m[2] - 1, +m[3]);
    var i = Math.round(t / DAY_MS);
    return fromIndex(i) === s ? i : null;
  }
  function fromIndex(i) {
    var d = new Date(i * DAY_MS);
    return String(d.getUTCFullYear()).padStart(4, '0') + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  // Une date invalide est remplacée par aujourd'hui.
  function indexOr(s) {
    var i = toIndex(s);
    return i === null ? toIndex(today()) : i;
  }
  function addDays(d, n) { return fromIndex(indexOr(d) + Math.round(num(n, 0))); }
  function week(d) {
    var i = indexOr(d);
    var monday = i - (((i + 3) % 7) + 7) % 7; // l'indice 0 (1970-01-01) est un jeudi
    return [0, 1, 2, 3, 4, 5, 6].map(function (k) { return fromIndex(monday + k); });
  }

  // ---------- Points ----------
  function rawKcal(x, grams) {
    return (pos(x.k) + 2 * pos(x.s) + 5 * pos(x.a) - 2 * pos(x.p) - 2 * pos(x.f)) * grams / 100;
  }
  function foodPoints(food, grams) {
    if (!food || food.z) return 0;
    var g = grams === undefined || grams === null ? 100 : pos(grams);
    return Math.max(0, Math.round(rawKcal(food, g) / KCAL_PT));
  }
  function recipePoints(recipe) {
    var sum = arr(recipe && recipe.ing).reduce(function (acc, i) {
      return !i || i.z ? acc : acc + rawKcal(i, pos(i.g));
    }, 0);
    return Math.max(0, Math.round(sum / KCAL_PT));
  }
  function sport(met, kg, min) {
    var kcal = Math.round(Math.max(0, num(met, 0) - 1) * pos(kg) * pos(min) / 60);
    return { kcal: kcal, pts: Math.round(kcal / 70) };
  }

  // ---------- Profil ----------
  function checkProfile(p) {
    p = p || {};
    var out = [];
    var age = num(p.age, null), cm = num(p.cm, null), kg = num(p.kg, null), goal = num(p.goal, null);
    var cmOk = cm !== null && cm >= 120 && cm <= 230;
    var kgOk = kg !== null && kg >= 30 && kg <= 300;
    var goalOk = goal !== null && goal >= 30 && goal <= 300;

    if (p.sex !== 'h' && p.sex !== 'f') out.push('Indique ton sexe : il sert au calcul de ta dépense.');
    if (age === null || age < 0 || age > 100) out.push('Indique un âge valide, entre 18 et 100 ans.');
    else if (age < 18) out.push('Cette application est réservée aux adultes. Avant 18 ans, parles-en à un médecin.');
    if (!cmOk) out.push('Indique une taille valide, entre 120 et 230 cm.');
    if (!kgOk) out.push('Indique un poids valide, entre 30 et 300 kg.');
    if (!goalOk) out.push('Indique un objectif valide, entre 30 et 300 kg.');

    var m2 = cmOk ? cm * cm / 10000 : 0;
    var minKg = 18.5 * m2;
    var underweight = cmOk && kgOk && kg < minKg - 1e-9;
    if (underweight) {
      out.push('Ton poids actuel est déjà sous la zone de référence pour ta taille. Une perte de poids n\'est pas adaptée : parles-en à un médecin.');
    } else {
      if (cmOk && goalOk && goal < minKg - 1e-9) {
        out.push('Cet objectif est trop bas pour ta taille. Choisis au moins ' + fr(Math.ceil(minKg * 10 - 1e-9) / 10) + ' kg.');
      }
      if (kgOk && goalOk && goal > kg) out.push('Ton objectif doit être inférieur ou égal à ton poids actuel.');
    }

    [['act', 1.2, 2, 'Choisis ton niveau d\'activité.'],
     ['pace', 0.25, 1, 'Choisis un rythme entre 0,25 et 1 kg par semaine.'],
     ['res', 0, 0.3, 'Choisis la taille de ta réserve.']].forEach(function (r) {
      var v = num(p[r[0]], null);
      if (v === null || v < r[1] || v > r[2]) out.push(r[3]);
    });
    return out;
  }

  // ---------- Plan ----------
  function plan(p, kg, adj) {
    p = p || {};
    var female = p.sex === 'f';
    var w = num(kg, null);
    if (w === null || w <= 0) w = num(p.kg, null);
    if (w === null || w <= 0) w = 75;
    w = clamp(w, 30, 350);
    var goal = num(p.goal, w);
    var age = clamp(num(p.age, 40), 18, 100);
    var cm = clamp(num(p.cm, 170), 120, 230);
    var act = clamp(num(p.act, 1.4), 1.2, 2);
    var want = clamp(num(p.pace, 0.5), 0.25, 1);
    var res = clamp(num(p.res, 0.1), 0, 0.3);
    adj = clamp(num(adj, 0), -ADJ_MAX, ADJ_MAX);

    var bmr = 10 * w + 6.25 * cm - 5 * age + (female ? -161 : 5);
    var maint = Math.round(bmr * act);
    var floor = female ? 1200 : 1500;
    var low = Math.ceil(FREE_KCAL + (floor - FREE_KCAL) / (1 - res));
    var maintain = w <= goal;
    var target;
    if (maintain) {
      target = maint + Math.max(0, adj) * KCAL_PT; // déficit 0 : l'ajustement ne doit pas recréer de déficit
    } else {
      var deficit = want * KCAL_KG / 7 * clamp((w - goal) / 2, 0.4, 1);
      target = Math.max(Math.min(low, maint), maint - deficit) + adj * KCAL_PT;
      target = Math.round(Math.max(Math.min(low, maint), target));
    }
    var weekly = Math.round((target - FREE_KCAL) / KCAL_PT * 7);
    var reserve = Math.round(weekly * res);
    return {
      bmr: Math.round(bmr),
      maint: maint,
      target: target,
      floor: floor,
      atFloor: target <= low,
      weekly: weekly,
      daily: Math.ceil((weekly - reserve) / 7),
      reserve: reserve,
      pace: round((maint - target) * 7 / KCAL_KG, 3),
      maintain: maintain
    };
  }

  // ---------- Pesées ----------
  // Pesées valides, triées ; une seule par jour (la dernière fournie) ; rien après maxIdx.
  function clean(weights, maxIdx) {
    var byDay = {};
    arr(weights).forEach(function (x) {
      var i = x ? toIndex(x.d) : null, kg = x ? num(x.kg, null) : null;
      if (i === null || kg === null || kg < 20 || kg > 400) return;
      if (maxIdx !== undefined && i > maxIdx) return;
      byDay[i] = { i: i, d: x.d, kg: kg };
    });
    return Object.keys(byDay).map(function (k) { return byDay[k]; })
      .sort(function (a, b) { return a.i - b.i; });
  }
  function smooth(list) {
    var t = null, prev = 0;
    return list.map(function (x) {
      t = t === null ? x.kg : t + (1 - Math.exp(-(x.i - prev) / 7)) * (x.kg - t);
      prev = x.i;
      return { d: x.d, kg: x.kg, t: round(t, 2) };
    });
  }
  function trend(weights) { return smooth(clean(weights)); }
  function lastTrend(weights, maxIdx) {
    var t = smooth(clean(weights, maxIdx));
    return t.length ? t[t.length - 1].t : null;
  }
  // Pente en kg/jour (moindres carrés).
  function slope(list) {
    var n = list.length, mx = 0, my = 0, sxy = 0, sxx = 0;
    list.forEach(function (x) { mx += x.i / n; my += x.kg / n; });
    list.forEach(function (x) { sxy += (x.i - mx) * (x.kg - my); sxx += (x.i - mx) * (x.i - mx); });
    return sxx > 0 ? sxy / sxx : 0;
  }
  function rate(weights, day) {
    var end = indexOr(day);
    var list = clean(weights, end).filter(function (x) { return x.i >= end - 28; });
    if (list.length < 4 || end - list[list.length - 1].i > 7 || list[list.length - 1].i - list[0].i < 10) return null;
    return round(-slope(list) * 7, 3);
  }

  function weeklyAdjust(p, weights, adj, day) {
    adj = clamp(Math.round(num(adj, 0)), -ADJ_MAX, ADJ_MAX);
    function result(change, reason) {
      var next = clamp(adj + change, -ADJ_MAX, ADJ_MAX);
      return { adj: next, change: next - adj, reason: reason };
    }
    var r = rate(weights, day);
    if (r === null) {
      return result(0, 'Pas encore assez de pesées pour ajuster : il en faut 4, sur au moins 10 jours. Ton budget reste le même.');
    }
    var kg = lastTrend(weights, indexOr(day));
    var now = plan(p, kg, adj);
    // Rythme visé : celui du plan sans ajustement, sinon la cible suivrait la correction.
    var aim = plan(p, kg, 0).pace;
    var gap = r - aim;
    var seen = r >= 0.05 ? 'Tu perds environ ' + fr(r) + ' kg par semaine'
      : r <= -0.05 ? 'Ton poids monte d\'environ ' + fr(-r) + ' kg par semaine'
      : 'Ton poids est stable';
    var fast = r > Math.max(1, kg * 0.01);
    var step = Math.abs(gap) > 0.3 ? 2 : 1;

    if (fast || gap > 0.15) {
      var up = result(fast ? 2 : step, '');
      var why = seen + (fast ? ', c\'est plus rapide que conseillé' : ', un peu plus vite que prévu');
      if (up.change === 0) {
        up.reason = why + '. Ton budget est déjà au maximum prévu : mange à ta faim, et parles-en à un médecin si cela continue.';
      } else {
        up.reason = why + '. Ton budget augmente de ' + up.change + (up.change > 1 ? ' points' : ' point') + ' par jour.';
      }
      return up;
    }
    if (gap < -0.15) {
      if (now.maintain && adj <= 0) return result(0, seen + '. Tu es à ton objectif : ton budget reste le même.');
      if (now.atFloor) return result(0, seen + '. Ton budget est déjà au minimum conseillé : il ne baisse pas, la perte sera simplement plus lente.');
      var down = result(-step, '');
      down.reason = down.change === 0
        ? seen + '. L\'ajustement est déjà à sa limite : ton budget reste le même.'
        : seen + ', un peu moins vite que prévu. Ton budget baisse de ' + -down.change + (down.change < -1 ? ' points' : ' point') + ' par jour.';
      return down;
    }
    return result(0, seen + ', comme prévu. Ton budget reste le même.');
  }

  function eta(p, weights, day) {
    p = p || {};
    var now = indexOr(day), goal = num(p.goal, null);
    var kg = lastTrend(weights, now);
    if (kg === null) kg = num(p.kg, null);
    if (kg === null || goal === null || kg <= 0 || goal <= 0) return null;
    if (kg <= goal) return { date: fromIndex(now), weeks: 0 };
    var r = rate(weights, day);
    if (r === null) r = plan(p, kg, 0).pace;
    if (r <= 0.05) return null;
    var days = Math.ceil((kg - goal) / r * 7);
    if (days > 3 * 365) return null;
    return { date: fromIndex(now + days), weeks: Math.ceil(days / 7) };
  }

  function plateau(weights, day) {
    var end = indexOr(day);
    var list = clean(weights, end).filter(function (x) { return x.i >= end - 35; });
    var last = list[list.length - 1];
    if (!last || end - last.i > 10) return false;
    // Plus courte période récente avec au moins 5 pesées et 18 jours de recul.
    for (var s = list.length - 5; s >= 0; s--) {
      var span = last.i - list[s].i;
      if (span >= 18) return Math.abs(slope(list.slice(s)) * span) < 0.3;
    }
    return false;
  }

  function milestones(startKg, goal, current) {
    var a = num(startKg, null), b = num(goal, null), c = num(current, null);
    if (a === null || b === null || b <= 0 || a > 400 || a <= b) return [];
    var out = [];
    for (var kg = a - 2; kg > b + 0.05; kg -= 2) out.push(round(kg, 1));
    out.push(round(b, 1));
    return out.map(function (k) { return { kg: k, done: c !== null && c > 0 && c <= k }; });
  }

  // ---------- Journal ----------
  function dayTotals(day) {
    function sum(list) {
      return arr(list).reduce(function (acc, x) { return acc + (x ? pos(x.pts) : 0); }, 0);
    }
    return { eaten: sum(day && day.foods), sport: sum(day && day.sports) };
  }
  function reserveUsed(days, daily) {
    var budget = num(daily, null);
    if (budget === null || !days || typeof days !== 'object') return 0;
    return Object.keys(days).reduce(function (acc, k) {
      var t = dayTotals(days[k]);
      return acc + Math.max(0, t.eaten - budget - t.sport);
    }, 0);
  }
  function noted(day) {
    return !!day && (arr(day.foods).length > 0 || arr(day.sports).length > 0);
  }
  function streak(days, day) {
    days = days || {};
    var i = indexOr(day), count = 0, miss = null;
    if (!noted(days[fromIndex(i)])) i--; // aujourd'hui encore vide : neutre
    for (;; i--) {
      if (noted(days[fromIndex(i)])) count++;
      else if (miss !== null && miss - i < 7) return count;
      else miss = i;
    }
  }

  root.Engine = {
    foodPoints: foodPoints, recipePoints: recipePoints, sport: sport,
    checkProfile: checkProfile, plan: plan,
    trend: trend, rate: rate, weeklyAdjust: weeklyAdjust, eta: eta, plateau: plateau,
    milestones: milestones, reserveUsed: reserveUsed, dayTotals: dayTotals, streak: streak,
    week: week, today: today, addDays: addDays
  };
})(typeof window !== 'undefined' ? window : globalThis);
