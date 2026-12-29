import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { MOVES, BY_ID, GROUPS, MAIN, AREAS, THINGS, LENGTHS, GENTLE, KINDS, context, allowed, plan, revise, choose, step, others, learn, clean, week, period, iso, parse } from '../js/model.js';
import { TRADITIONS } from '../data/moves.js';
import { FIG } from '../data/figures.js';
import { solve, blend, BODY } from '../js/figure.js';

const pairs = [[], ...AREAS.map(a => [a]), ...AREAS.flatMap((a, i) => AREAS.slice(i + 1).map(b => [a, b]))];

test('every movement is complete in both languages, and has a picture', () => {
  assert.equal(new Set(MOVES.map(x => x.id)).size, MOVES.length);
  for (const x of MOVES) {
    assert.ok(FIG[x.id], `${x.id} has no picture`); assert.ok(GROUPS.includes(x.group)); assert.ok(x.level >= 1 && x.level <= 5); assert.ok(!x.from || TRADITIONS[x.from], x.from);
    for (const a of x.areas) assert.ok(AREAS.includes(a), `${x.id}: ${a}`); for (const a of x.things) assert.ok(THINGS.includes(a), `${x.id}: ${a}`);
    for (const a of x.light) { assert.ok(AREAS.includes(a) && a !== 'floor', `${x.id}: ${a}`); assert.ok(!x.areas.includes(a), `${x.id}: ${a} is both loaded and light`); }
    assert.equal(x.areas.includes('floor'), x.pos === 'floor', `${x.id}: the floor`);
    for (const l of ['sv', 'en']) for (const t of [x[l].name, ...x[l].steps, x[l].mind]) assert.ok(typeof t === 'string' && t.length > 2, `${x.id} ${l}`);
    for (const l of ['sv', 'en']) for (const t of [...x[l].steps, x[l].mind]) assert.match(t, /[.]$/, `${x.id} ${l}: ${t}`);
    assert.doesNotMatch(x.sv.name, /\s[A-ZÅÄÖ]/, `${x.sv.name}: Swedish names have one capital`);
  }
  assert.deepEqual(Object.keys(FIG).filter(id => !BY_ID[id]), []);
});

test('no picture stretches a limb, sinks through the floor or leaves the frame', () => {
  for (const [id, f] of Object.entries(FIG)) for (let i = 0; i < f.k.length; i++) for (let k = 0; k <= 1; k += .05) {
    const q = solve(blend(f.k[i], f.k[(i + 1) % f.k.length], k), f.v ?? 'side');
    for (const l of [...q.legs, ...q.arms]) { assert.ok(l.gap < .7, `${id}: a limb is ${l.gap.toFixed(1)} too short`); for (const p of [l.mid, l.end]) { assert.ok(p[1] > -1.2, `${id}: below the floor`); assert.ok(p[0] > 1 && p[0] < 131 && p[1] < 108, `${id}: outside the frame`); } }
    assert.ok(q.head[1] - BODY.skull > -1.2, `${id}: the head is below the floor`);
  }
});

test('with any one or two areas to go easy on, every session is full and never loads them', () => {
  for (const care of pairs) for (const base of [1, 2, 3]) for (const length of LENGTHS) for (const seed of [1, 7]) {
    const c = context({ settings: { base, care }, seed }), p = plan(length, c), label = `${care} level ${base}, ${length} min`;
    assert.equal(p.length, length, label);
    for (const i of p) { const x = BY_ID[i.id]; assert.ok(!x.areas.some(a => care.includes(a)), `${label}: ${i.id}`); assert.ok(x.level <= base + 1, `${label}: ${i.id} is too hard`); }
    if (length > 5) assert.equal(new Set(p.map(i => i.group)).size, 8, `${label}: groups`);
  }
});

test('in strict mode nothing uses those areas even lightly, and sessions get shorter instead of repeating themselves', () => {
  for (const care of [...pairs, AREAS]) for (const things of [THINGS, []]) for (const length of LENGTHS) {
    const c = context({ settings: { care, things, strict: true } }), p = plan(length, c), n = {};
    assert.ok(p.length <= length);
    for (const i of p) { const x = BY_ID[i.id]; assert.ok(![...x.areas, ...x.light].some(a => care.includes(a)), `${care}: ${i.id}`); n[i.id] = (n[i.id] ?? 0) + 1; }
    for (const k in n) assert.ok(n[k] <= (length === 15 ? 3 : 2), `${k} ${n[k]} times`);
  }
});

test('a missing group never pushes another one out', () => {
  for (const base of [1, 2, 3]) for (const length of [10, 15]) for (const g of MAIN) {
    const c = context({ settings: { base }, bans: MOVES.filter(x => x.group === g).map(x => x.id) }), p = plan(length, c);
    assert.deepEqual(MAIN.filter(k => !p.some(i => i.group === k)), [g]); assert.equal(p.length, length);
  }
});

test('refusing everything gives an empty session, not a broken one', () => { for (const n of LENGTHS) assert.deepEqual(plan(n, context({ bans: MOVES.map(x => x.id) })), []); });

test('a gentle moment has no strength movements in it', () => { for (const care of pairs) assert.ok(plan(GENTLE, context({ settings: { base: 3, care } })).every(i => !MAIN.includes(i.group) && BY_ID[i.id].level <= 3)); });

test('refusing a movement in the middle of a session also changes what comes later', () => {
  for (const length of LENGTHS) for (const base of [1, 3]) for (const seed of [1, 2, 3]) {
    const c = context({ settings: { base }, seed }), p = plan(length, c);
    p.forEach((x, n) => { const l = learn({ [x.id]: 'pain' }, c), after = { ...c, ...l, s: { ...c.s, care: BY_ID[x.id].areas } }, r = revise(p, n, after); assert.deepEqual(r.slice(0, n), p.slice(0, n)); assert.ok(r.length <= p.length); for (const y of r.slice(n)) assert.ok(allowed(BY_ID[y.id], after), `${x.id} to ${y.id}`); });
  }
});

test('easier, harder and other choices respect the same limits', () => {
  for (const care of pairs) { const c = context({ settings: { care } }); for (const x of MOVES) for (const y of [step(x.id, 1, c), step(x.id, -1, c), ...others(x.id, c)].filter(Boolean)) { assert.ok(allowed(y, c), `${care}: ${x.id} to ${y.id}`); assert.equal(y.group, x.group); } }
  const c = context(); for (const x of MOVES) { const up = step(x.id, 1, c), down = step(x.id, -1, c); if (up) assert.ok(up.level >= x.level); if (down) assert.ok(down.level <= x.level); }
});

test('the ladder leads from the first movement to the last, one step at a time', () => {
  const c = context({ settings: { base: 1 } });
  for (const g of MAIN) { let x = choose(g, c), n = 0; while (step(x.id, 1, c) && n++ < 20) { const y = step(x.id, 1, c); assert.ok(y.level > x.level); x = y; } assert.equal(x.level, Math.max(...MOVES.filter(m => m.group === g).map(m => m.level)), g); }
});

test('you only have to get down on the floor once after the warm-up', () => {
  for (const length of LENGTHS) for (const seed of [1, 2, 3, 4, 5]) for (const base of [1, 2, 3]) {
    const p = plan(length, context({ settings: { base }, seed })).map(i => BY_ID[i.id].pos), down = p.slice(p.indexOf('stand')).join().match(/stand,floor/g) ?? [];
    assert.ok(down.length <= 1, p.join());
  }
});

test('short sessions take turns, so that two of them cover the whole body', () => {
  const log = [], seen = new Set();
  for (let i = 0; i < 2; i++) { const p = plan(5, context({ log })); p.forEach(x => MAIN.includes(x.group) && seen.add(x.group)); log.push({ d: '2026-01-01', k: 's', min: 5, g: p.map(x => x.group) }); }
  assert.equal(seen.size, 6);
});

test('the warm-up and the ending vary, while the strength movements stay for a while', () => {
  const log = [], ends = new Set(), mains = new Set();
  for (let i = 0; i < 8; i++) { const p = plan(10, context({ seed: 42, log })); ends.add(p.filter(x => !MAIN.includes(x.group)).map(x => x.id).join()); mains.add(p.filter(x => MAIN.includes(x.group)).map(x => x.id).join()); log.push({ d: '2026-01-01', k: 's', min: 10, g: p.map(x => x.group) }); }
  assert.ok(ends.size >= 5, `only ${ends.size} kinds`); assert.equal(mains.size, 1);
});

test('it learns from how a movement felt', () => {
  const c = context(), up = learn({ 'wall-push': 'easy' }, c); assert.equal(up.picks.push, 'counter-push'); assert.equal(choose('push', { ...c, ...up }).id, 'counter-push');
  const down = learn({ 'counter-push': 'hard' }, { ...c, ...up }); assert.equal(down.picks.push, 'wall-push');
  const pain = learn({ 'wall-push': 'pain' }, c); assert.ok(pain.hurts.includes('wall-push')); for (const n of LENGTHS) assert.ok(!plan(n, { ...c, ...pain }).some(i => i.id === 'wall-push'));
  assert.deepEqual(learn({ 'wall-push': 'right' }, c).changes, []);
});

test('after pain comes something gentler, never something as heavy that loads the same area', () => {
  const body = x => x.areas.filter(a => a !== 'floor');
  for (const care of pairs) for (const x of MOVES.filter(m => MAIN.includes(m.group) && allowed(m, context({ settings: { care } })))) {
    // Report pain again and again, until the whole group rests.
    let c = context({ settings: { care } }), now = x, hurt = [];
    for (let n = 0; now && n < 15; n++) {
      c = { ...c, ...learn({ [now.id]: 'pain' }, c) }; hurt.push(now); const next = choose(now.group, c);
      if (next) { assert.ok(allowed(next, c)); for (const h of hurt) { assert.notEqual(next.id, h.id); assert.ok(next.level < h.level || (body(h).length && !body(h).some(a => next.areas.includes(a))), `${h.id} hurt, then ${next.id}`); } }
      for (const n of LENGTHS) assert.ok(plan(n, c).length <= n); now = next;
    }
    assert.equal(now, null);
  }
  assert.equal(learn({ 'chair-stand': 'pain' }, context()).picks.legs, 'calf-raise');
});

test('saved data survives being damaged, and never brings anything unknown in', () => {
  assert.equal(clean(null), null); assert.equal(clean({ a: 1 }), null);
  const o = clean({ settings: { base: 9, care: ['knees', '<b>'], things: 'x' }, levels: { push: 99 }, picks: { push: 'squat', legs: 'squat' }, bans: ['plank', 'constructor'], hurts: ['squat', 7], log: [{ d: '2026-02-30', k: 's', min: 5 }, { d: '2026-02-03', k: 'w', min: 20 }, { d: '2026-02-01', k: 's', min: 10, g: ['push', '<i>'] }] });
  assert.deepEqual(o.settings.care, ['knees']); assert.equal(o.settings.base, 1); assert.deepEqual(o.levels, {}); assert.deepEqual(o.picks, { legs: 'squat' }); assert.deepEqual(o.bans, ['plank']); assert.deepEqual(o.hurts, ['squat']); assert.deepEqual(o.log.map(e => e.d), ['2026-02-01', '2026-02-03']); assert.deepEqual(o.log[0].g, ['push']);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(o))), o);
});

test('other kinds of movement are kept, and data from version 1.0 still loads', () => {
  const o = clean({ settings: { base: 2, care: ['back'], things: ['wall'], pace: 'steady', goal: 3 }, log: [{ d: '2026-12-29', k: 'w', min: 20 }, { d: '2026-12-29', k: 'w', min: 45, a: 'bike' }, { d: '2026-12-29', k: 'w', min: 15, a: 'own', n: '  Paddla  ' }, { d: '2026-12-29', k: 'w', min: 15, a: 'nonsense' }] });
  assert.equal(o.settings.goal, 3); assert.equal(o.settings.strict, false); assert.deepEqual(o.log.map(e => [e.a, e.n]), [[undefined, undefined], ['bike', undefined], ['own', 'Paddla'], [undefined, undefined]]); assert.deepEqual(o.mine, []);
});

test('weeks start on Monday, also across the new year and summer time', () => {
  const log = [{ d: '2026-12-27', k: 's', min: 10 }, { d: '2026-12-28', k: 's', min: 10 }, { d: '2027-01-02', k: 'w', min: 30 }];
  assert.deepEqual(week(log, parse('2027-01-03')), { sessions: 1, other: 30, onlyWalks: true });
  assert.equal(iso(parse('2026-03-29')), '2026-03-29'); const a = []; for (let i = 0; i < 400; i++) a.push(period(new Date(2026, 0, 5 + i))); for (let i = 1; i < a.length; i++) assert.ok(a[i] - a[i - 1] === 0 || a[i] - a[i - 1] === 1);
});

test('the offline list holds every file the app uses', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const d of ['js', 'data', 'css', 'fonts', 'icons']) for (const f of readdirSync(new URL(`../${d}`, import.meta.url)).filter(f => !f.endsWith('.txt'))) assert.ok(sw.includes(`'${d}/${f}'`), `${d}/${f}`);
});
