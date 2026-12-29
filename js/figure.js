// Draws a person from a few joint positions. Limbs have fixed lengths, so a figure can bend but never stretch.
// x runs to the right, y runs up, and the floor is y = 0. Angles are in degrees: 0 is right, 90 is up.
export const BODY = { thigh: 23, shin: 23, foot: 7, torso: 28, head: 11.5, skull: 6.4, upper: 14, fore: 13, hip: 5, shoulder: 8 };
const rad = d => d * Math.PI / 180, go = ([x, y], a, l) => [x + l * Math.cos(rad(a)), y + l * Math.sin(rad(a))];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Finds the knee or elbow between two joints. `bend` chooses the side it points to. */
function between(from, to, l1, l2, bend) {
  const d = Math.min(dist(from, to), l1 + l2 - .01) || .01, ux = (to[0] - from[0]) / d, uy = (to[1] - from[1]) / d;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
  return [from[0] + a * ux - h * uy, from[1] + a * uy + h * ux];
}
/** A limb is ['a', upper angle, lower angle] when it is free, or [x, y, bend] when its end is planted. */
function limb(from, spec, l1, l2, bend) {
  if (spec[0] === 'a') { const mid = go(from, spec[1], l1); return { from, mid, end: go(mid, spec[2], l2), gap: 0 }; }
  const end = [spec[0], spec[1]];
  return { from, mid: between(from, end, l1, l2, spec[2] ?? bend), end, gap: Math.max(0, dist(from, end) - l1 - l2) };
}
/** Pose: h hip, t torso angle, n head angle, bow spine curve, lift shoulder lift, legs and arms [near, far], ft foot angles. */
export function solve(p, view) {
  const front = view === 'front', [hx, hy] = p.h, s = go(p.h, p.t, BODY.torso), lift = p.lift ?? 0;
  const side = i => front ? (i ? -1 : 1) : 0, off = (o, i, w) => { const a = rad(p.t - 90); return [o[0] + side(i) * w * Math.cos(a), o[1] + side(i) * w * Math.sin(a)]; };
  const legs = p.legs.map((l, i) => limb([hx + side(i) * BODY.hip, hy], l, BODY.thigh, BODY.shin, front && i ? -1 : 1));
  const arms = p.arms.map((a, i) => { const o = off(s, i, BODY.shoulder); return limb([o[0], o[1] + lift], a, BODY.upper, BODY.fore, front ? (i ? -1 : 1) : -1); });
  const feet = legs.map((l, i) => { const a = p.ft?.[i] ?? (front ? (i ? 200 : -20) : 0); return go(l.end, a, front ? 5 : BODY.foot); });
  const n = p.n ?? p.t, head = go([s[0], s[1]], n, BODY.head), mid = [(hx + s[0]) / 2, (hy + s[1]) / 2], b = rad(p.t + 90), bow = p.bow ?? 0;
  return { hip: p.h, shoulder: s, head, n, legs, arms, feet, belly: [mid[0] + bow * 2 * Math.cos(b), mid[1] + bow * 2 * Math.sin(b)] };
}
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((x, i) => mix(x, b[i], k)) : a;
export function blend(a, b, k) {
  const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const none = key === 'n' ? null : 0, x = a[key] ?? (key === 'n' ? a.t : none), y = b[key] ?? (key === 'n' ? b.t : none); o[key] = key === 'ft' ? mix(a.ft ?? [0, 0], b.ft ?? [0, 0], k) : mix(x, y, k); }
  return o;
}

const H = 124, FLOOR = 108, r = v => Math.round(v * 10) / 10, X = p => `${r(p[0])} ${r(FLOOR - p[1])}`;
const path = (cls, ...pts) => `<path class="${cls}" d="M${pts.map(X).join('L')}"/>`;
function person(q, view, bag) {
  const arm = (a, c) => path(`sleeve ${c}`, a.from, a.mid) + path(`fore ${c}`, a.mid, a.end), leg = (l, f, c) => path(`leg ${c}`, l.from, l.mid, l.end) + path(`foot ${c}`, l.end, f);
  const hold = bag === undefined ? '' : (([x, y]) => `<g class="bag" transform="translate(${r(x)} ${r(FLOOR - y)})"><path d="M-3.5 1.5a3.5 3.5 0 0 1 7 0"/><rect x="-7" y="1" width="14" height="15" rx="4"/><rect class="pocket" x="-4.5" y="8" width="9" height="5.5" rx="1.5"/></g>`)(q.arms[bag].end);
  const turn = view === 'front' ? '' : ` transform="rotate(${r(90 - q.n)} ${X(q.head)})"`, [hx, hy] = [r(q.head[0]), r(FLOOR - q.head[1])];
  const head = `<g${turn}>${view === 'side' ? `<circle class="skin" cx="${r(hx + 6)}" cy="${r(hy + .8)}" r="1.5"/>` : ''}<circle class="skin" cx="${hx}" cy="${hy}" r="6.4"/><path class="hair" d="${view === 'side' ? `M${r(hx + 4.6)} ${r(hy - 4.5)}A6.4 6.4 0 1 0 ${r(hx - 3)} ${r(hy + 5.6)}C${r(hx - 1.6)} ${r(hy + 1)} ${r(hx - .6)} ${r(hy - 2)} ${r(hx + 4.6)} ${r(hy - 4.5)}Z` : `M${r(hx - 6.4)} ${hy}A6.4 6.4 0 0 1 ${r(hx + 6.4)} ${hy}Q${hx} ${r(hy - 5)} ${r(hx - 6.4)} ${hy}Z`}"/></g>`;
  const neck = path('neck', q.shoulder, q.head), torso = `<path class="torso${view === 'front' ? ' wide' : ''}" d="M${X(q.hip)}Q${X(q.belly)} ${X(q.shoulder)}"/>`;
  return view === 'front'
    ? leg(q.legs[0], q.feet[0], '') + leg(q.legs[1], q.feet[1], '') + neck + torso + head + arm(q.arms[0], '') + arm(q.arms[1], '') + hold
    : arm(q.arms[1], 'far') + leg(q.legs[1], q.feet[1], 'far') + (bag === 1 ? hold : '') + leg(q.legs[0], q.feet[0], '') + neck + torso + head + arm(q.arms[0], '') + (bag === 0 ? hold : '');
}
function prop([kind, x, y]) {
  const f = FLOOR;
  if (kind === 'wall') return `<rect class="wall" x="${x < 66 ? x - 40 : x}" y="-10" width="40" height="${f + 10}"/>`;
  if (kind === 'counter') return `<rect class="wood" x="${x}" y="${f - y}" width="46" height="${y}"/><rect class="top" x="${x - 3}" y="${f - y}" width="49" height="4.5"/>`;
  // A chair seen from the side. y is 1 when the back is to the left of the seat, -1 when it is to the right.
  if (kind === 'chair') return `<path class="chair" d="M${x} ${f}V${f - 24}h20V${f}M${y > 0 ? x : x + 20} ${f - 24}v-26"/>`;
  return '';
}
const FRINGE = `<path class="fringe" d="${Array.from({ length: 5 }, (_, i) => `M1 ${FLOOR - 2.6 + i * 2.4}h6M125 ${FLOOR - 2.6 + i * 2.4}h6`).join('')}"/>`;
const rag = (x, w, c) => `<rect class="rag ${c}" x="${r(x)}" y="${FLOOR - 4}" width="${r(w)}" height="12"/>`;
// A rag rug, seen almost from the side. Its main colour comes from the group the movement belongs to.
const RUG = `<g>${FRINGE}<rect class="rug" x="5" y="${FLOOR - 4}" width="122" height="12"/>${[[9, 3, 'a'], [14, 1.6, 'b'], [30, 2, 'b'], [35, 5, 'a'], [43, 2, 'b'], [63, 6, 'c'], [87, 2, 'b'], [92, 5, 'a'], [100, 2, 'b'], [116.4, 1.6, 'b'], [120, 3, 'a']].map(x => rag(...x)).join('')}</g>`;
/** The rug of one session: a stripe for each movement. Those not yet done show as bare warp threads. */
export function weave(groups, done = groups.length) {
  const w = 122 / groups.length;
  return `<g class="weave">${FRINGE}<rect class="warp" x="5" y="${FLOOR - 4}" width="122" height="12"/><path class="threads" d="${Array.from({ length: 5 }, (_, i) => `M5 ${FLOOR - 2.6 + i * 2.4}h122`).join('')}"/>${groups.slice(0, done).map((g, i) => rag(5 + i * w, w + .1, `g-${g}`) + rag(5 + i * w, Math.min(1.4, w / 6), 'a') + rag(5 + i * w + w * .62, Math.min(1.8, w / 5), 'b')).join('')}</g>`;
}
const towel = (q, to) => `<path class="towel" d="M${X(q.arms[0].end)}L${X(to)}"/>`;

/** One picture. With `still`, the starting position shows as a pale shadow behind the figure. */
export function draw(fig, pose, { still = false, label = '', rug = RUG } = {}) {
  const view = fig.v ?? 'side', q = solve(pose, view), kind = view === 'front' ? 'front' : view;
  const ghost = still && !fig.quiet ? `<g class="ghost">${person(solve(fig.k[0], view), kind, fig.bag)}</g>` : '';
  return `<svg class="fig" viewBox="0 0 132 ${H}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${(fig.p ?? []).map(prop).join('')}${rug}<g class="live">${ghost}<g class="now">${inner(fig, q, kind)}</g></g></svg>`;
}
const inner = (fig, q, kind) => person(q, kind, fig.bag) + (fig.towel ? towel(q, fig.towel) : '');
export const stillOf = fig => fig.k[fig.still ?? Math.min(1, fig.k.length - 1)];
export const still = (fig, label) => draw(fig, stillOf(fig), { still: true, label });

/** Plays the movement in an existing picture. Returns a function that stops it. */
export function play(svg, fig) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return () => {};
  const now = svg.querySelector('.now'), kind = fig.v ?? 'side', move = fig.d ?? 1.5, rest = fig.r ?? .35, step = (move + rest) * 1000, t0 = performance.now(); let id;
  svg.querySelector('.ghost')?.remove();
  (function frame() {
    const t = (performance.now() - t0) / step, i = Math.floor(t) % fig.k.length, k = Math.min(1, (t % 1) * (move + rest) / move), e = (1 - Math.cos(Math.PI * k)) / 2;
    now.innerHTML = inner(fig, solve(blend(fig.k[i], fig.k[(i + 1) % fig.k.length], e), kind), kind);
    id = requestAnimationFrame(frame);
  })();
  return () => cancelAnimationFrame(id);
}

/** The living room on the start page, with the figure on today's rug. */
export function room(fig, pose, { rug, night, star, label }) {
  const inside = draw(fig, pose, { rug }).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const point = (i, l) => `${r(l * Math.sin(i * Math.PI / 7))} ${r(-l * Math.cos(i * Math.PI / 7))}`;
  return `<svg class="fig room" viewBox="0 0 300 150" preserveAspectRatio="xMaxYMax meet" role="img" aria-label="${label}">
  <rect class="boards" x="-1500" y="118" width="3300" height="60"/><path class="gap" d="M-1500 126h3300M-1500 137h3300"/><rect class="skirting" x="-1500" y="113" width="3300" height="6"/>
  <g transform="translate(34 14)"><rect class="frame" x="-3" y="-3" width="56" height="74" rx="1"/><rect class="sky${night ? ' night' : ''}" width="50" height="68"/>${night ? '<circle class="moon" cx="38" cy="13" r="4.5"/>' : '<circle class="sun" cx="37" cy="17" r="5.5"/>'}<path class="snow" d="M0 54q14-9 27-3t23-4v21H0z"/><path class="fir" d="M9 57l5-13 5 13zM11 49l3-9 3 9z"/><g class="flakes">${[[6, 9], [18, 20], [28, 6], [33, 30], [44, 24], [8, 33], [22, 38], [41, 41], [15, 6], [47, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g><path class="bars" d="M25 0v68M0 34h50"/>${star ? `<path class="cord" d="M12.5-3v14"/><circle class="glow dim" cx="12.5" cy="19" r="13"/><path class="star" transform="translate(12.5 19)" d="M${Array.from({ length: 14 }, (_, i) => point(i, i % 2 ? 4 : 9)).join('L')}Z"/>` : ''}<rect class="frame" x="-7" y="71" width="64" height="4" rx="1"/></g>
  <circle class="glow" cx="272" cy="38" r="34"/><path class="pole" d="M272 46v76M262 122h20"/><path class="shade" d="M263 24h18l8 24h-34z"/>
  <g class="cat" transform="translate(240 126)"><path d="M-15 4c-3-11 6-15 15-14 11 0 17 6 16 13-.5 4-5 5-9 5H-9c-3 0-5-1-6-4z"/><path d="M-17-2l1-7 4 3h5l4-3 1 8c0 4-4 6-8 6s-7-3-7-7z"/><path class="line" d="M-13-1.5q1.4 1.2 2.8 0M-8-1.5q1.4 1.2 2.8 0M15 4c1 4-8 5-16 4"/></g>
  <g transform="translate(84 18)">${inside}</g></svg>`;
}
