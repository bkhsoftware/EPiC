// Chooses the movements in a session, and learns from how they felt. No page or storage here, so it can be tested.
import { MOVES, BY_ID, GROUPS, MAIN, AREAS, THINGS } from '../data/moves.js';
export { MOVES, BY_ID, GROUPS, MAIN, AREAS, THINGS };
export const GENTLE = 3, LENGTHS = [GENTLE, 5, 10, 15], TOP = 5;
/** Seconds of movement and rest. Without a clock, you go on when you press. */
export const PACE = { calm: { work: 30, rest: 30 }, steady: { work: 40, rest: 20 }, free: { work: 30, rest: 30, free: true } };
export const START = 15; // seconds to get ready before the first movement
export const DEFAULTS = { base: 1, care: [], strict: false, things: [...THINGS], pace: 'calm', goal: 0 };
export const KINDS = ['walk', 'bike', 'swim', 'dance', 'garden', 'own'];

/** Everything the choice depends on: settings, a level and maybe a chosen movement per group, and what has been removed. */
export const context = ({ settings = {}, levels = {}, picks = {}, bans = [], hurts = [], log = [], seed = 1, period = 0 } = {}) =>
  ({ s: { ...DEFAULTS, ...settings }, levels, picks, bans, hurts, log, seed, period });
export const levelOf = (group, c) => c.levels[group] ?? c.s.base;
const body = x => x.areas.filter(a => a !== 'floor');
/** When a movement has hurt, those in the same group that are as heavy or heavier and load the same areas rest as well.
 *  If a strength movement loads no particular area, there is no telling what hurt, so everything as heavy or heavier in the group rests. */
export const resting = (x, c) => c.hurts.some(id => {
  const h = BY_ID[id]; if (h.id === x.id) return true; if (h.group !== x.group || x.level < h.level) return false;
  const main = MAIN.includes(h.group), where = body(h).length || main ? body(h) : h.light;
  return where.length ? where.some(a => x.areas.includes(a)) : main;
});
/** A movement is only allowed when it loads no area you go easy on, needs nothing you don't have, and isn't resting.
 *  In strict mode it may not even use those areas lightly. */
export const allowed = (x, c) => !resting(x, c) && !x.areas.some(a => c.s.care.includes(a)) && !(c.s.strict && x.light.some(a => c.s.care.includes(a))) && x.things.every(t => c.s.things.includes(t)) && !c.bans.includes(x.id);

const hash = (...parts) => { let h = 2166136261; for (const ch of parts.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^ h >>> 16) >>> 0; };
const inGroup = (group, c) => MOVES.filter(x => x.group === group && allowed(x, c));
/** What may be suggested: never more than one step above the current level. */
function candidates(group, c) {
  const near = inGroup(group, c).filter(x => x.level <= levelOf(group, c) + 1), real = near.filter(x => !x.backup);
  return real.length ? real : near;
}
/** The movement for one group: the one you chose, or the one closest to your level. Equals take turns every other week. */
export function choose(group, c) {
  const pick = BY_ID[c.picks[group]]; if (pick?.group === group && allowed(pick, c)) return pick;
  const all = candidates(group, c); if (!all.length) return null;
  const level = levelOf(group, c), under = all.filter(x => x.level <= level), best = under.length ? Math.max(...under.map(x => x.level)) : Math.min(...all.map(x => x.level));
  const same = all.filter(x => x.level === best); return same[(hash(group, c.seed) + c.period) % same.length];
}
/** Several different movements for warming up or winding down, a new mix each time. */
function some(group, n, c) {
  const turn = c.log.filter(e => e.k === 's').length;
  const near = candidates(group, c), calm = near.filter(x => x.level <= c.s.base); // nothing new to learn before you are warm
  return (calm.length >= n ? calm : near).map(x => [hash(x.id, c.seed, turn), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}
const onFloor = x => x.pos === 'floor';

/** Builds a session of about `length` minutes, one movement a minute. It gets shorter, or empty, when too little is left to choose from. */
export function plan(length, c) {
  const [warmN, mainN, rounds, calmN] = { [GENTLE]: [1, 0, 0, 2], 5: [1, 3, 1, 1], 10: [2, 6, 1, 2], 15: [2, 6, 2, 1] }[length];
  // The groups that have rested longest come first. That matters in a short session, which has room for three.
  const last = g => c.log.findLastIndex(e => e.g?.includes(g)), found = MAIN.map(g => choose(g, c)).filter(Boolean);
  const main = found.map((x, i) => [last(x.group), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, mainN).map(x => x[2]);
  // Every group gets its turns first. A missing group is made up for with one extra turn each, never more.
  const turns = new Map(main.map(x => [x, rounds])); let left = mainN * rounds - main.length * rounds;
  for (const x of main) if (left > 0) { turns.set(x, rounds + 1); left--; }
  // Then they are put in order: standing first and the floor last, so that you only have to get down once.
  const inOrder = [...main].sort((a, b) => MAIN.indexOf(a.group) - MAIN.indexOf(b.group)), items = [];
  for (const block of [inOrder.filter(x => !onFloor(x)), inOrder.filter(onFloor)]) for (let r = 0; r <= rounds; r++) for (const x of block) if (turns.get(x) > r) items.push(x);
  const warm = some('warm', warmN, c).sort((a, b) => onFloor(b) - onFloor(a)), calm = some('calm', calmN, c).sort((a, b) => onFloor(b) - onFloor(a));
  return [...warm, ...items, ...calm].map(x => ({ id: x.id, group: x.group }));
}
/** Goes through the rest of a session after a refusal: what is no longer allowed is exchanged, or left out when nothing fits. */
export function revise(items, from, c) {
  const kept = items.slice(0, from), swaps = {};
  for (const x of items.slice(from)) {
    if (allowed(BY_ID[x.id], c)) { kept.push(x); continue; }
    if (!(x.id in swaps)) { const used = new Set([...items.map(y => y.id), ...Object.values(swaps)]), main = MAIN.includes(x.group); swaps[x.id] = main ? choose(x.group, c)?.id : candidates(x.group, c).find(y => !used.has(y.id))?.id; }
    if (swaps[x.id]) kept.push({ ...x, id: swaps[x.id] });
  }
  return kept;
}

const weight = x => x.level - (x.backup ? .5 : 0);
/** The nearest easier (-1) or harder (1) movement in the same group, or null. */
export function step(id, dir, c) {
  const from = BY_ID[id], w = weight(from), all = inGroup(from.group, c).filter(x => x.id !== id && (dir > 0 ? weight(x) > w && !x.backup : weight(x) < w));
  // Stand-ins come last, for when nothing else is left.
  return all.sort((a, b) => !!a.backup - !!b.backup || dir * (weight(a) - weight(b)))[0] ?? null;
}
/** Other movements that could take this one's place, closest in level first. */
export function others(id, c, taken = []) {
  const from = BY_ID[id], top = Math.max(from.level, levelOf(from.group, c)) + 1;
  return inGroup(from.group, c).filter(x => x.id !== id && !taken.includes(x.id) && x.level <= top).sort((a, b) => Math.abs(weight(a) - weight(from)) - Math.abs(weight(b) - weight(from)));
}

/** After pain: something no heavier, that loads as little as possible of what the painful one loaded. Null when there is nothing. */
export function gentler(id, c) {
  const from = BY_ID[id], shared = x => body(x).filter(a => from.areas.includes(a)).length;
  return inGroup(from.group, c).filter(x => x.id !== id && x.level <= from.level).sort((a, b) => shared(a) - shared(b) || weight(b) - weight(a))[0] ?? null;
}
/** Learns from a finished session. felt: { id: 'easy' | 'right' | 'hard' | 'pain' }. Returns the new state and what changed. */
export function learn(felt, c) {
  const levels = { ...c.levels }, picks = { ...c.picks }, hurts = [...c.hurts], changes = [];
  for (const [id, how] of Object.entries(felt)) {
    const x = BY_ID[id]; if (!x || how === 'right') continue;
    const now = { ...c, levels, picks, hurts };
    if (how === 'pain') {
      hurts.push(id); delete picks[x.group]; const to = MAIN.includes(x.group) ? gentler(id, now) : null;
      if (to) { picks[x.group] = to.id; levels[x.group] = to.level; }
      changes.push({ how, from: id, to: to?.id ?? null }); continue;
    }
    const to = step(id, how === 'easy' ? 1 : -1, now); if (!to) { changes.push({ how, from: id, to: null }); continue; }
    levels[x.group] = to.level; picks[x.group] = to.id; changes.push({ how, from: id, to: to.id });
  }
  return { levels, picks, hurts, changes };
}

/* ---------- Time ---------- */
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const monday = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
/** Changes every other Monday, counted in whole days so that summer time doesn't matter. */
export const period = d => { const m = monday(d); return Math.floor(Date.UTC(m.getFullYear(), m.getMonth(), m.getDate()) / 864e5 / 14); };
export function week(log, now) {
  const from = iso(monday(now)), to = iso(now), here = log.filter(e => e.d >= from && e.d <= to), other = here.filter(e => e.k === 'w');
  return { sessions: here.filter(e => e.k === 's').length, other: other.reduce((a, e) => a + e.min, 0), onlyWalks: other.every(e => (e.a ?? 'walk') === 'walk') };
}

/** Reads saved data from this or an older version, or from a file, and keeps only what makes sense. */
export function clean(o) {
  if (!o || typeof o !== 'object' || !o.settings) return null;
  const s = o.settings, pickFrom = (x, list) => Array.isArray(x) ? list.filter(v => x.includes(v)) : null, level = x => Number.isInteger(x) && x >= 1 && x <= TOP;
  const date = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && iso(parse(d)) === d;
  const ids = x => Array.isArray(x) ? [...new Set(x.filter(id => typeof id === 'string' && Object.hasOwn(BY_ID, id)))] : [], word = x => typeof x === 'string' ? x.trim().slice(0, 40) : '';
  return {
    lang: o.lang === 'en' ? 'en' : 'sv',
    settings: { base: [1, 2, 3].includes(s.base) ? s.base : 1, care: pickFrom(s.care, AREAS) ?? [], strict: s.strict === true, things: pickFrom(s.things, THINGS) ?? [...THINGS], pace: PACE[s.pace] ? s.pace : 'calm', goal: [0, 1, 2, 3, 4, 5].includes(s.goal) ? s.goal : 0 },
    levels: Object.fromEntries(MAIN.filter(g => level(o.levels?.[g])).map(g => [g, o.levels[g]])),
    picks: Object.fromEntries(MAIN.filter(g => BY_ID[o.picks?.[g]]?.group === g).map(g => [g, o.picks[g]])),
    bans: ids(o.bans), hurts: ids(o.hurts), mine: ids(o.mine).slice(0, 30), own: word(o.own),
    log: (Array.isArray(o.log) ? o.log : []).filter(e => e && date(e.d) && ['s', 'w'].includes(e.k) && Number.isFinite(e.min) && e.min > 0 && e.min <= 600).map(e => ({ d: e.d, k: e.k, min: Math.max(1, Math.round(e.min)), ...(e.k === 'w' && KINDS.includes(e.a) && e.a !== 'walk' ? { a: e.a, ...(e.a === 'own' && word(e.n) ? { n: word(e.n) } : {}) } : {}), ...(e.k === 's' ? { g: (Array.isArray(e.g) ? e.g : []).filter(g => GROUPS.includes(g)).slice(0, 60) } : {}) })).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0),
    length: LENGTHS.includes(o.length) ? o.length : 10, seed: Number.isInteger(o.seed) ? o.seed : 1, sound: o.sound !== false, voice: o.voice === true, welcomed: o.welcomed === true, read: o.read === true,
  };
}
