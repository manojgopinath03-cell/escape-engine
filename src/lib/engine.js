// The recommendation engine. Pure functions: no React, no network.
// Ported from legacy.html, with improvements:
//   1. Vehicle capacity (a group of 6 needs 3 bikes, not 1).
//   2. Starting area changes the distance (estimate).
//   3. An optional "home by" time sets the hours available.
//   4. evaluate() scores ALL destinations (used by the "All escapes" view);
//      rank() keeps only the ones that fit, exactly as before.
// Everything here is an ESTIMATE, never live data.

import { SPEED, CAPACITY, TIME_PRESETS, MOODS, TRANSPORT, AREAS } from '../data/options';
import { DESTINATIONS } from '../data/destinations';

/* ---------- formatting ---------- */

export const R = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

export const pm = (s) => {
  const [a, b] = (s || '06:00').split(':').map(Number);
  return a * 60 + (b || 0);
};

export const tmin = (m) => {
  m = Math.round(m);
  const d = Math.floor(m / 1440);
  const x = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(x / 60);
  return `${(h % 12) || 12}:${String(x % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` + (d ? ` (day ${d + 1})` : '');
};

export const hm = (m) => {
  m = Math.round(m);
  return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m}m`;
};

/* ---------- geography (estimates) ---------- */

const rad = (x) => (x * Math.PI) / 180;

export function haversine(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(x));
}

export const areaOf = (name) => AREAS.find((a) => a.name === name || a.alias === name) || AREAS[0];

// One-way road km. For the city centre we use the curated figure. For other
// starting areas we scale the straight-line distance by the same
// "road winding" factor the curated figure implies for that destination.
export function oneWayKm(d, q) {
  const start = areaOf(q.start);
  const centre = AREAS[0];
  if (start === centre) return d.km;
  const straightFromCentre = haversine(centre, d);
  const factor = Math.min(1.6, Math.max(1.1, d.km / straightFromCentre));
  return Math.max(5, Math.round(haversine(start, d) * factor));
}

/* ---------- query helpers ---------- */

export function initialQuery(profile) {
  return {
    bud: +profile.bud || 2000,
    scope: 'g', // 'g' = whole group, 'p' = per person
    grp: +profile.grp || 2,
    tk: 'c', // time preset key
    tmc: 8, // custom hours
    dep: profile.dep || '06:00',
    homeBy: '', // optional "be home by" time
    mo: [],
    tr: profile.tr || 'bike',
    start: areaOf(profile.start).name,
    mil: { bike: 40, car: 15, rent: 30, ...(profile.mil || {}) },
    fuel: +profile.fuel || 102,
  };
}

export const budTotal = (q) => (q.scope === 'p' ? q.bud * Math.max(1, q.grp) : q.bud);
export const isWeekend = (q) => q.tk === 'd';

export function availH(q) {
  if (q.homeBy && !isWeekend(q)) {
    const m = (pm(q.homeBy) - pm(q.dep) + 1440) % 1440;
    return m / 60;
  }
  return q.tk === 'x' ? +q.tmc || 0 : TIME_PRESETS[q.tk][1];
}

export function validateQuery(q) {
  if (!(budTotal(q) > 0)) return 'Enter a budget above ₹0.';
  if (!(q.grp >= 1)) return 'Group size must be at least 1.';
  if (!(availH(q) > 0)) {
    return q.homeBy && !isWeekend(q)
      ? 'Your home-by time must be later than your leave time.'
      : 'Enter how many hours you have.';
  }
  return '';
}

export const vehicles = (q) => (q.tr === 'bus' ? 1 : Math.ceil(Math.max(1, +q.grp || 1) / CAPACITY[q.tr]));

/* ---------- time and cost model ---------- */

export const outMin = (d, q) => (oneWayKm(d, q) / SPEED[q.tr]) * 60;

export function stopsOf(d, q) {
  const s = d.stops.slice();
  if (isWeekend(q)) s.push(['Overnight stay', 600], ['Slow morning and second visit', 120]);
  return s;
}

export const stayMin = (d, q) => stopsOf(d, q).reduce((a, s) => a + s[1], 0);
export const needH = (d, q) => (2 * outMin(d, q) + stayMin(d, q)) / 60;

export function costs(d, q, ov = {}) {
  const g = Math.max(1, +q.grp || 1);
  const dd = oneWayKm(d, q) * 2; // round trip km
  const f = +q.fuel || 100;
  const veh = vehicles(q);
  let t;
  if (q.tr === 'bike' || q.tr === 'car') t = (dd / (+q.mil[q.tr] || 30)) * f * veh;
  else if (q.tr === 'bus') t = dd * 1.4 * g;
  else if (q.tr === 'rent') t = (900 + (dd / (+q.mil.rent || 30)) * f) * veh;
  else t = dd * 14 * veh;

  const park = q.tr === 'bus' ? 0 : q.tr === 'bike' ? Math.min(d.park, 30) * veh : d.park * veh;
  const stay = isWeekend(q) ? Math.ceil(g / 2) * 1400 : 0;

  const items = [
    ['tr', q.tr === 'bus' ? 'Bus and train fares (sample)' : 'Fuel or transport', t],
    ['food', 'Food and drinks', d.food * g * (isWeekend(q) ? 2 : 1)],
    ['fee', 'Entry tickets', d.fee * g],
    ['act', 'Activities', d.act * g],
    ['park', 'Parking', park],
    ['stay', 'Accommodation', stay],
  ];
  const sub = items.reduce((a, x) => a + (ov[x[0]] ?? x[2]), 0);
  items.push(['misc', 'Miscellaneous', Math.round((sub * 0.05) / 10) * 10]);
  return items.map((x) => ({ k: x[0], l: x[1], v: Math.round(ov[x[0]] ?? x[2]) }));
}

export const total = (d, q, ov) => costs(d, q, ov).reduce((a, x) => a + x.v, 0);

/* ---------- scoring ---------- */

// Scores EVERY destination. `ok` says whether it fits the plan.
export function evaluate(q, list = DESTINATIONS) {
  const need = availH(q);
  const B = budTotal(q);

  return list.map((d) => {
    const km = oneWayKm(d, q);
    const out = outMin(d, q);
    const nh = needH(d, q);
    const c = total(d, q);
    const mm = q.mo.filter((m) => d.mo.includes(m));
    const mfit = q.mo.length ? mm.length / q.mo.length : 0.5;
    const bf = c <= B ? 1 : Math.max(0, 1 - ((c - B) / B) * 3);
    const tf = nh <= need ? 1 - Math.min(0.5, (nh / need) * 0.5) : 0;
    const trf = d.tr.includes(q.tr) ? 1 : 0;

    const why = [];
    if (c <= B) why.push(['Fits your budget', 'ok']);
    else if (bf > 0) why.push(['Slightly over budget', 'w']);
    else why.push(['Over budget', 'w']);
    if (nh <= need) why.push(['Within your time window', 'ok']);
    else why.push(['Needs more time', 'w']);
    if (!trf) why.push([`Not by ${TRANSPORT[q.tr].toLowerCase()}`, 'w']);
    mm.slice(0, 2).forEach((m) => why.push(['Good for: ' + MOODS[m].toLowerCase(), 'ok']));

    const parts = [
      c <= B
        ? `Estimated ${R(c)} leaves ${R(B - c)} of your ${R(B)}.`
        : `Estimated ${R(c)} is ${R(c - B)} over your ${R(B)}.`,
      nh <= need
        ? `About ${hm(nh * 60)} door to door, inside your ${hm(need * 60)}.`
        : `Needs about ${hm(nh * 60)}, more than your ${hm(need * 60)}.`,
    ];
    if (mm.length) parts.push(`Matches ${mm.map((m) => MOODS[m].toLowerCase()).join(' and ')}.`);

    return {
      d, c, km, out, nh, mm, why,
      reason: parts.join(' '),
      ok: !!trf && tf > 0 && bf > 0 && (!q.mo.length || mm.length > 0),
      s: mfit * 40 + bf * 30 + tf * 20 + trf * 10,
    };
  });
}

// Only the destinations that fit, best first (same behaviour as Batch 1).
export function rank(q, list = DESTINATIONS) {
  return evaluate(q, list)
    .filter((x) => x.ok)
    .sort((a, b) => b.s - a.s);
}

/* ---------- itinerary ---------- */

export function build(p, list = DESTINATIONS) {
  const d = list.find((x) => x.id === p.did);
  const q = p.q;
  const out = outMin(d, q);
  const st = [];
  let t = pm(p.dep);
  st.push([t, 'Leave ' + q.start]);
  t += out;
  st.push([t, 'Arrive at ' + d.n + ' (' + hm(out) + ' travel)']);
  const go = t;
  stopsOf(d, q).forEach((s) => {
    st.push([t, s[0] + ' · ' + hm(s[1])]);
    t += s[1];
  });
  st.push([t, 'Start heading back']);
  const back = t;
  t += out;
  st.push([t, 'Estimated home arrival']);
  return { d, st, leave: pm(p.dep), back, home: t, go, out };
}
