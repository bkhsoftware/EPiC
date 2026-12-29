import { MOVES, BY_ID, GROUPS, MAIN, AREAS, THINGS, LENGTHS, GENTLE, KINDS, PACE, context, allowed, plan, choose, step, others, learn, clean, week, period, iso, parse } from './model.js';
import { TRADITIONS } from '../data/moves.js';
import { FIG } from '../data/figures.js';
import { still, stillOf, play, room, weave } from './figure.js';
import { openPlayer, voiceFor } from './player.js';
import { kindOf, height, rugSvg, rugPng } from './rug.js';
import { aboutView } from './about.js';
import { t, lang, setLang, date, list, cap } from './i18n.js';

const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet'), player = $('#player');
const KEY = 'epic.v1', VIEWS = ['today', 'moves', 'rug', 'you'], REPO = 'https://github.com/bkhsoftware/EPiC', WALKS = [10, 20, 30, 45, 60];
const framed = (() => { try { return self !== top; } catch { return true; } })();

/* ---------- State ---------- */
const fresh = () => ({ ...clean({ settings: {}, lang: navigator.language?.toLowerCase().startsWith('sv') ? 'sv' : 'en' }), seed: 1 + Math.random() * 1e6 | 0 });
let S = load(), undoState, day = 0, kind = 'walk', other = '', filter = '', shown = 60, picked = null;
function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))) ?? fresh(); } catch { return fresh(); } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* still works, just isn't remembered */ } };
const ctx = () => context({ ...S, period: period(new Date()) });
const change = f => { undoState = JSON.stringify(S); f(); save(); render(); };
const today = () => iso(new Date()), yesterday = () => { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)); };
const note = e => { S.log.push(e); S.log.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); };
const again = id => { S.bans = S.bans.filter(x => x !== id); S.hurts = S.hurts.filter(x => x !== id); };
const esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const kindName = e => e.n ? esc(e.n) : t.kinds[kindOf(e)];
const mine = () => S.mine.filter(id => allowed(BY_ID[id], ctx()));
const nameOf = id => BY_ID[id][lang].name;

let toastTimer;
function toast(msg, undo) {
  clearTimeout(toastTimer); const box = $('#toast'); box.innerHTML = msg ? `<div>${msg}${undo ? `<button data-do="undo">${t.undo}</button>` : ''}</div>` : '';
  (sheet.open ? sheet : player.open ? player : document.body).append(box); if (msg) toastTimer = setTimeout(() => { box.innerHTML = ''; }, 7000);
}

/* ---------- Today ---------- */
let session = [];
/** The figure in the living room does the first movement that needs no wall or furniture. */
const heroMove = () => session.find(x => !FIG[x.id].p) ?? session[0];
function lead(groups) {
  const mains = [...new Set(groups)].filter(g => MAIN.includes(g)), names = list(mains.map(g => t.low[g]));
  if (groups.length < S.length) return t.shorter(groups.length);
  if (S.length === GENTLE) return t.gentleLead;
  if (S.length === 5) return mains.length === 3 ? t.part(names) : t.mostly(names);
  return mains.length < MAIN.length ? t.mostly(names) : S.length === 15 ? t.twice : t.whole;
}
function todayView() {
  session = plan(S.length, ctx()); const now = new Date(), h = now.getHours(), m = now.getMonth() + 1, d = now.getDate(), winter = m > 10 || m < 3;
  const night = winter ? h < 8 || h >= 15 : h < 6 || h >= 20, star = m === 12 || (m === 11 && d > 26) || (m === 1 && d < 14);
  const groups = session.map(x => x.group), none = !session.length, fig = FIG[none ? 'rest' : heroMove().id], w = week(S.log, now), own = mine();
  const count = {}; for (const x of session) count[x.id] = (count[x.id] ?? 0) + 1; const ids = Object.keys(count);
  return `<section class="hero"><div class="scene">${room(fig, stillOf(fig), { rug: none ? weave(['calm'], 0) : weave(groups), night, star, label: t.room })}</div>
    <div class="intro"><h1>${none ? t.emptyTitle : t.titles[S.length]}</h1><p class="lead">${none ? t.empty : lead(groups)}</p>
      <div class="chips" role="radiogroup" aria-label="${t.howLong}">${LENGTHS.map(n => `<label><input type="radio" name="length" id="len-${n}" value="${n}" ${n === S.length ? 'checked' : ''}><span>${n === GENTLE ? t.gentle : t.minutes(n)}</span></label>`).join('')}</div>
      <div class="acts">${none ? `<a class="btn big" href="#you">${t.toYou}</a>` : `<button class="btn big" data-do="start" id="start">${t.start}</button>`}${own.length ? `<button class="quiet" data-do="startMine" id="startMine">${t.mineToday}</button>` : ''}</div></div></section>
  ${S.welcomed ? '' : `<section class="setup"><p>${t.setup}</p><div><button class="btn" data-do="setup">${t.setupBtn}</button><button class="quiet" data-do="welcomed">${t.setupClose}</button></div></section>`}
  <div class="page two"><section>${none ? '' : `<h2>${t.session}</h2><ol class="moves">${ids.map(id => moveButton(BY_ID[id], count[id] > 1 ? t.times(count[id]) : t.g[BY_ID[id].group])).join('')}</ol>`}</section>
  <aside><section><h2>${t.walkTitle}</h2><p>${t.walkHelp}</p>
    <div class="chips tight" role="radiogroup" aria-label="${t.kindLabel}">${KINDS.map(k => `<label><input type="radio" name="kind" id="kind-${k}" value="${k}" ${k === kind ? 'checked' : ''}><span>${t.kinds[k]}</span></label>`).join('')}</div>
    ${kind === 'own' ? `<input type="text" id="own" maxlength="40" value="${esc(S.own)}" placeholder="${t.ownName}" aria-label="${t.ownName}" autocomplete="off">` : ''}
    <div class="chips tight" role="radiogroup" aria-label="${t.dayLabel}">${t.days.map((x, i) => `<label><input type="radio" name="day" id="day-${i}" value="${i}" ${i === day ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>
    <div class="walks k-${kind}">${WALKS.map(n => `<button data-walk="${n}">${t.minutes(n)}</button>`).join('')}</div>
    <div class="othertime"><label for="other">${t.otherTime}</label><input type="number" id="other" inputmode="numeric" min="1" max="600" step="1" value="${esc(other)}"><button class="quiet" data-do="weave">${t.weaveIn}</button></div></section>
    <section><h2>${t.weekTitle}</h2>${w.sessions || w.other ? `<p class="figures">${w.sessions || S.settings.goal ? `<b>${t.week(w.sessions, S.settings.goal)}</b>` : ''}${w.other ? `<b>${(w.onlyWalks ? t.weekWalk : t.weekOther)(w.other)}</b>` : ''}</p>` : `<p>${t.weekEmpty}</p>`}${S.log.some(e => e.k === 's' && e.d === today()) ? `<p>${t.again}</p>` : ''}</section></aside></div>`;
}
const plus = x => { const on = S.mine.includes(x.id), label = (on ? t.mineDrop : t.mineAdd)(x[lang].name); return `<button class="plus" id="plus-${x.id}" data-plus="${x.id}" aria-pressed="${on}" aria-label="${label}" title="${label}">${on ? S.mine.indexOf(x.id) + 1 : '+'}</button>`; };
const moveButton = (x, small, faded, add) => `<li><button class="move g-${x.group}${faded ? ' faded' : ''}" data-move="${x.id}">${still(FIG[x.id])}<span><b>${x[lang].name}</b><small>${small}</small></span></button>${add ? plus(x) : ''}</li>`;

/* ---------- Movements ---------- */
function movesView() {
  const own = mine(), c = ctx(), froms = Object.keys(TRADITIONS), shownMoves = MOVES.filter(x => !filter || x.from === filter);
  return `<div class="page"><h1>${t.movesTitle(MOVES.length)}</h1><p class="lead">${t.movesLead}</p>
  <section class="mine"><h2>${t.mineTitle}</h2>${own.length ? `<div class="chips">${own.map(id => `<button data-plus="${id}" aria-label="${t.mineDrop(nameOf(id))}">${nameOf(id)} ×</button>`).join('')}</div><div class="acts"><button class="btn" data-do="startMine" id="startMine">${t.mineStart(own.length)}</button><button class="quiet" data-do="clearMine">${t.mineClear}</button></div><p>${t.minePace}</p>` : `<p>${t.mineEmpty}</p>`}</section>
  <div class="tools"><label for="from">${t.filter}</label><select id="from"><option value="">${t.all}</option>${froms.map(k => `<option value="${k}" ${k === filter ? 'selected' : ''}>${TRADITIONS[k][lang][0]}</option>`).join('')}</select></div>${MOVES.some(x => !allowed(x, c)) ? `<p>${t.faded}</p>` : ''}
  ${GROUPS.map(g => { const l = shownMoves.filter(x => x.group === g).sort((a, b) => a.level - b.level); return l.length ? `<section class="group g-${g}"><h2>${t.g[g]}</h2><p>${t.gHelp[g]}</p><ul class="moves">${l.map(x => moveButton(x, t.level[x.level], !allowed(x, c), allowed(x, c))).join('')}</ul></section>` : ''; }).join('')}</div>`;
}
let openId, stopFig = () => {};
function openMove(id) {
  openId = id; const x = BY_ID[id], c = ctx(), T = x[lang], ok = allowed(x, c), isMain = MAIN.includes(x.group), using = isMain && ok && choose(x.group, c)?.id === id, sw = [['easier', step(id, -1, c)], ['harder', step(id, 1, c)]].filter(y => y[1]);
  const near = isMain ? sw.map(([k, y]) => moveButton(y, t[k])) : others(id, c).slice(0, 4).map(y => moveButton(y, t.level[y.level])), facts = [x.areas.length && t.loads(list(x.areas.map(a => t.areas[a]))), x.light.length && t.uses(list(x.light.map(a => t.areas[a]))), x.things.length && t.needs(list(x.things.map(a => t.things[a]))), x.sides && t.sides].filter(Boolean);
  stopFig(); sheet.innerHTML = `<div class="detail g-${x.group}"><button class="quiet x" data-do="close">${t.close}</button><div class="figure">${still(FIG[id], T.name)}</div>
  <div class="text"><h1 id="mt" tabindex="-1">${T.name}</h1><p>${t.g[x.group]}, ${t.level[x.level].toLowerCase()}</p><ol class="steps">${T.steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="mind">${T.mind}</p>
    ${facts.length ? `<ul class="facts">${facts.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}${x.from ? `<p>${TRADITIONS[x.from][lang][1]}</p>` : ''}
    <div class="acts">${isMain && ok ? using ? `<p><b>${t.using}</b></p>` : `<button class="btn" data-do="use">${t.use}</button>` : ''}${S.bans.includes(id) || S.hurts.includes(id) ? `<button class="quiet" data-do="allow">${t.allow}</button>` : `<button class="quiet" data-do="ban">${t.ban}</button>`}</div>
    ${near.length ? `<h2>${t.instead}</h2><ul class="moves small">${near.join('')}</ul>` : ''}</div></div>`;
  sheet.setAttribute('aria-labelledby', 'mt'); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; $('#mt').focus({ preventScroll: true }); stopFig = play(sheet.querySelector('.figure svg'), FIG[id]);
}

/* ---------- The rug ---------- */
const stripes = e => e.k === 'w' ? `<i class="k-${kindOf(e)}"></i>` : (e.g?.length ? e.g : ['calm']).map(g => `<i class="g-${g}"></i>`).join('');
const label = e => `${date(parse(e.d), { day: 'numeric', month: 'long', ...(parse(e.d).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) })}, ${e.k === 'w' ? t.rugOther(e.min, e.n ? kindName(e) : kindName(e).toLowerCase()) : t.rugSession(e.min)}`;
function rugView() {
  const log = S.log.map((e, i) => [e, i]).reverse(), n = k => S.log.filter(e => e.k === k).length, used = [...GROUPS.filter(g => S.log.some(e => e.g?.includes(g))).map(g => ['g', g]), ...KINDS.filter(k => S.log.some(e => e.k === 'w' && kindOf(e) === k)).map(k => ['k', k])];
  return `<div class="page"><h1>${t.rugTitle}</h1><p class="lead">${log.length ? t.rugLead(n('s'), n('w'), S.log.every(e => e.k === 's' || kindOf(e) === 'walk')) : t.rugEmpty}</p>
  <div class="loom"><div class="woven"><div class="fringes"></div>${log.length ? log.slice(0, shown).map(([e, i]) => `<button class="band ${e.k}" data-band="${i}" aria-expanded="${picked === i}" style="height:${height(e)}px" aria-label="${label(e)}">${stripes(e)}</button>${picked === i ? `<div class="picked"><span>${label(e)}</span><button data-remove="${i}">${t.remove}</button></div>` : ''}`).join('') : '<div class="bare"></div>'}<div class="fringes"></div></div>
  <div class="side">${used.length ? `<h2>${t.key}</h2><ul class="key">${used.map(([x, g]) => `<li><i class="${x}-${g}"></i>${x === 'g' ? t.g[g] : t.kinds[g]}</li>`).join('')}</ul>` : `<a class="btn" href="#today">${t.toToday}</a>`}${log.length && !framed ? `<div class="acts"><button class="quiet" data-do="png">${t.asPng}</button><button class="quiet" data-do="svg">${t.asSvg}</button></div><p>${t.pictureHelp}</p>` : ''}${log.length > shown ? `<button class="quiet" data-do="more">${t.more}</button>` : ''}</div></div></div>`;
}

/* ---------- You ---------- */
function youView() {
  const s = S.settings, radio = (key, opts, text) => `<div class="chips" role="radiogroup">${opts.map(o => `<label><input type="radio" name="${key}" id="${key}-${o}" value="${o}" ${String(s[key]) === String(o) ? 'checked' : ''}><span>${text(o)}</span></label>`).join('')}</div>`;
  const check = (key, all, text) => `<div class="chips">${all.map(o => `<label><input type="checkbox" name="${key}" id="${key}-${o}" value="${o}" ${s[key].includes(o) ? 'checked' : ''}><span>${cap(text(o))}</span></label>`).join('')}</div>`;
  return `<div class="page"><h1>${t.youTitle}</h1><p class="lead">${t.youLead}</p><form class="form">
  <fieldset><legend>${t.base}</legend>${radio('base', [1, 2, 3], o => t.bases[o])}<p>${t.baseHelp}</p></fieldset>
  <fieldset><legend>${t.goal}</legend>${radio('goal', [0, 1, 2, 3, 4, 5], o => o || t.noGoal)}<p>${t.goalHelp}</p></fieldset>
  <fieldset class="wide"><legend>${t.care}</legend>${check('care', AREAS, o => t.areas[o])}<p>${t.careHelp}</p>${s.care.length ? `<label class="switch"><input type="checkbox" id="strict" ${s.strict ? 'checked' : ''}>${t.strict}</label>` : ''}</fieldset>
  <fieldset class="wide"><legend>${t.thingsTitle}</legend>${check('things', THINGS, o => t.things[o])}</fieldset>
  <fieldset><legend>${t.pace}</legend>${Object.keys(PACE).map(o => `<label class="switch"><input type="radio" name="pace" id="pace-${o}" value="${o}" ${s.pace === o ? 'checked' : ''}>${t.paces[o]}</label>`).join('')}</fieldset>
  <fieldset><legend>${t.help}</legend><label class="switch"><input type="checkbox" id="sound" ${S.sound ? 'checked' : ''}>${t.sound}</label><label class="switch"><input type="checkbox" id="voice" ${S.voice ? 'checked' : ''} ${voiceFor(lang) ? '' : 'disabled'}>${t.voice}</label>${voiceFor(lang) ? '' : `<p>${t.noVoice}</p>`}</fieldset>
  ${S.bans.length + S.hurts.length ? `<fieldset class="wide"><legend>${t.bansTitle}</legend>${S.hurts.length ? `<p>${t.hurtsHelp}</p>` : ''}<div class="chips">${[...new Set([...S.hurts, ...S.bans])].map(id => `<button type="button" data-allow="${id}" title="${t.allow}">${nameOf(id)} ×</button>`).join('')}</div></fieldset>` : ''}
  <div class="wide note"><h2>${t.notFor}</h2><p>${t.notForText}</p></div>
  <fieldset class="wide"><legend>${t.copyTitle}</legend><p>${t.copyHelp}</p><div class="acts">${framed ? '' : `<button type="button" class="quiet" data-do="save">${t.save}</button>`}<label class="quiet file"><input type="file" id="file" accept="application/json,.json">${t.load}</label><button type="button" class="quiet" data-do="reset">${t.reset}</button></div></fieldset></form></div>`;
}

/* ---------- A session ---------- */
let pending = [];
function begin() {
  sheet.innerHTML = `<div class="before"><h1 id="mt" tabindex="-1">${t.before}</h1><ul>${t.beforeList.map(x => `<li>${x}</li>`).join('')}</ul><p>${t.beforeAsk}</p><div class="acts"><button class="btn" data-do="go">${t.beforeBtn}</button><button class="quiet" data-do="close">${t.close}</button></div></div>`;
  sheet.setAttribute('aria-labelledby', 'mt'); sheet.showModal(); $('#mt').focus({ preventScroll: true });
}
let felt = {}, spare = new Set(), doneItems = [];
function go() { stopRoom(); openPlayer(player, pending.map(x => ({ ...x })), { ctx, prefs: () => S, onSound: on => { S.sound = on; save(); }, onEnd: ended, onRefuse: refused }); }
/** Saved at once, so that it holds even if the session is left. */
function refused(id, hurt, areas) {
  if (hurt) { const l = learn({ [id]: 'pain' }, ctx()); S.levels = l.levels; S.picks = l.picks; S.hurts = l.hurts; S.settings.care = AREAS.filter(a => S.settings.care.includes(a) || areas.includes(a)); }
  else { S.bans.push(id); const g = BY_ID[id].group; if (S.picks[g] === id) delete S.picks[g]; }
  save();
}
function ended(items, full, min) {
  // Leaving before the first one is finished leaves no trace.
  if (!items.length) { player.close(); return render(); }
  undoState = null; note({ d: today(), k: 's', min, g: items.map(x => x.group) }); S.welcomed = true; save(); felt = {}; spare = new Set(); doneItems = items; doneView(full, min);
}
function doneView(full, min) {
  const ids = [...new Set(doneItems.filter(x => MAIN.includes(x.group) && !S.hurts.includes(x.id) && !S.bans.includes(x.id)).map(x => x.id))];
  player.innerHTML = `<div class="done"><div class="donerug"><svg class="fig" viewBox="0 100 132 18" aria-hidden="true">${weave(doneItems.map(x => x.group))}</svg></div><h1 tabindex="-1">${full ? t.doneTitle : t.donePart}</h1><p class="lead">${t.doneLead(min)}</p>
  ${ids.length ? `<h2>${t.feltTitle}</h2><p>${t.feltHelp}</p><ul class="felt">${ids.map(id => `<li><b>${nameOf(id)}</b><div class="chips" role="radiogroup" aria-label="${nameOf(id)}">${['easy', 'right', 'hard', 'pain'].map(k => `<label><input type="radio" name="f-${id}" id="f-${id}-${k}" data-felt="${id}" value="${k}"><span>${t.felt[k]}</span></label>`).join('')}</div><div class="will" id="will-${id}" role="status"></div></li>`).join('')}</ul>` : ''}<button class="btn big" data-do="finish">${t.finish}</button></div>`;
  player.scrollTop = 0; player.querySelector('h1').focus({ preventScroll: true });
}
function showFelt(id) {
  // Worked out together, because "it hurt" can change what the others lead to.
  const ch = learn({ [id]: felt[id] }, ctx()).changes[0], w = t.will; let text = '';
  if (ch) text = ch.how === 'pain' ? `${w.pain(ch.to && nameOf(ch.to))}. ${t.painHelp}` : ch.to ? w.to(nameOf(ch.to)) : w[ch.how];
  const areas = felt[id] === 'pain' ? [...BY_ID[id].areas, ...BY_ID[id].light].filter(a => a !== 'floor' && !S.settings.care.includes(a)) : [];
  $(`#will-${id}`).innerHTML = text ? `<p>${text}</p>${areas.length ? `<p>${t.painWhere}</p><div class="chips">${areas.map(a => `<label><input type="checkbox" id="sp-${id}-${a}" data-spare="${a}" ${spare.has(a) ? 'checked' : ''}><span>${cap(t.areas[a])}</span></label>`).join('')}</div>` : ''}` : '';
}

/* ---------- Drawing and events ---------- */
let stopRoom = () => {};
const view = () => { const h = location.hash.slice(1); return VIEWS.includes(h) || h === 'about' ? h : 'today'; };
function render() {
  setLang(S.lang); document.documentElement.lang = lang; document.body.dataset.view = view(); stopRoom(); stopRoom = () => {};
  $('#skip').textContent = t.skip; $('#lang').textContent = t.other; $('#lang').lang = lang === 'sv' ? 'en' : 'sv';
  $('#nav').innerHTML = VIEWS.map(v => `<a href="#${v}" ${v === view() ? 'aria-current="page"' : ''}>${t[v]}</a>`).join('');
  const focus = document.activeElement?.id;
  main.innerHTML = { today: todayView, moves: movesView, rug: rugView, you: youView, about: () => aboutView(lang, REPO) }[view()]();
  $('#foot').innerHTML = `<a href="#about" ${view() === 'about' ? 'aria-current="page"' : ''}>${t.about}</a><a href="${REPO}">${t.code}</a>`;
  if (focus && focus !== 'main') document.getElementById(focus)?.focus({ preventScroll: true });
  if (view() === 'today' && !player.open) stopRoom = play($('.room'), FIG[session.length ? heroMove().id : 'rest']);
}
const keep = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `epic-${today()}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
const picture = () => { const probe = document.body.appendChild(document.createElement('i')), color = n => { probe.className = `${KINDS.includes(n) ? 'k' : 'g'}-${n}`; return getComputedStyle(probe).getPropertyValue('--g').trim(); }, p = rugSvg(S.log, color); probe.remove(); return p; };
function addOther(min) { const e = { d: day ? yesterday() : today(), k: 'w', min, ...(kind === 'walk' ? {} : { a: kind }), ...(kind === 'own' && S.own ? { n: S.own } : {}) }; change(() => note(e)); toast(t.walked(min, kindName(e)), true); }
const DO = {
  undo: () => { if (!undoState) return; S = clean(JSON.parse(undoState)); undoState = null; save(); picked = null; if (sheet.open) sheet.close(); render(); toast(t.undone); },
  setup: () => { S.welcomed = true; save(); location.hash = 'you'; }, welcomed: () => { S.welcomed = true; save(); render(); },
  start: () => { pending = session; S.read ? go() : begin(); }, startMine: () => { pending = mine().map(id => ({ id, group: BY_ID[id].group })); S.read ? go() : begin(); }, clearMine: () => { change(() => { S.mine = []; }); },
  weave: () => { const n = Math.round(+other); if (n >= 1 && n <= 600) { other = ''; addOther(n); } else $('#other').focus(); },
  svg: () => keep(new Blob([picture().svg], { type: 'image/svg+xml' }), 'svg'), png: async () => keep(await rugPng(picture()), 'png'), go: () => { S.read = true; save(); sheet.close(); go(); }, close: () => sheet.close(),
  finish: () => { const l = learn(felt, ctx()); S.levels = l.levels; S.picks = l.picks; S.hurts = l.hurts; S.settings.care = AREAS.filter(a => S.settings.care.includes(a) || spare.has(a)); save(); player.close(); location.hash = 'rug'; render(); scrollTo(0, 0); },
  use: () => { const x = BY_ID[openId]; change(() => { S.picks[x.group] = x.id; S.levels[x.group] = x.level; }); sheet.close(); toast(t.used(x[lang].name), true); },
  ban: () => { const x = BY_ID[openId]; change(() => { S.bans.push(x.id); if (S.picks[x.group] === x.id) delete S.picks[x.group]; }); sheet.close(); toast(t.banned(x[lang].name), true); },
  allow: () => { change(() => again(openId)); openMove(openId); },
  more: () => { shown += 120; render(); },
  save: () => keep(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), 'json'),
  reset: b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t.resetAsk; return; } try { localStorage.removeItem(KEY); } catch { /* nothing stored */ } const l = S.lang; S = { ...fresh(), lang: l }; undoState = null; picked = null; location.hash = 'today'; render(); },
};
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.do) DO[d.do](b);
  else if (d.move) openMove(d.move);
  else if (d.walk) addOther(+d.walk);
  else if (d.plus) { const id = d.plus, on = S.mine.includes(id); change(() => { S.mine = on ? S.mine.filter(x => x !== id) : [...S.mine, id].slice(0, 30); }); if (!on) toast(t.mineAdded(nameOf(id), mine().length)); }
  else if (d.band) { picked = picked === +d.band ? null : +d.band; render(); document.querySelector(`[data-band="${d.band}"]`)?.focus({ preventScroll: true }); }
  else if (d.remove) { change(() => { S.log.splice(+d.remove, 1); picked = null; }); toast(t.removed, true); }
  else if (d.allow) change(() => again(d.allow));
  else if (b.id === 'lang') { S.lang = lang === 'sv' ? 'en' : 'sv'; save(); render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'own') { S.own = e.target.value.trim().slice(0, 40); save(); } if (e.target.id === 'other') other = e.target.value; });
document.addEventListener('change', async e => {
  const x = e.target, s = S.settings;
  if (x.dataset.felt) { felt[x.dataset.felt] = x.value; return showFelt(x.dataset.felt); }
  if (x.dataset.spare) { spare[x.checked ? 'add' : 'delete'](x.dataset.spare); return document.querySelectorAll(`[data-spare=${x.dataset.spare}]`).forEach(i => { i.checked = x.checked; }); }
  if (x.id === 'from') { filter = x.value; return render(); }
  if (x.name === 'length') { S.length = +x.value; save(); return render(); }
  if (x.name === 'day') { day = +x.value; return; }
  if (x.name === 'kind') { kind = x.value; render(); return kind === 'own' && !S.own ? $('#own').focus() : undefined; }
  if (x.id === 'strict') { s.strict = x.checked; save(); return render(); }
  if (x.id === 'sound' || x.id === 'voice') { S[x.id] = x.checked; return save(); }
  if (x.id === 'file') { let o = null; try { o = clean(JSON.parse(await x.files[0].text())); } catch { /* not a copy */ } if (!o) return toast(t.badFile); change(() => { S = { ...o, lang: S.lang }; }); return toast(t.loaded, true); }
  if (x.name === 'base') { s.base = +x.value; S.levels = {}; S.picks = {}; S.welcomed = true; save(); render(); return toast(t.baseReset); }
  if (x.name === 'goal') s.goal = +x.value; else if (x.name === 'pace') s.pace = x.value;
  else if (x.name === 'care' || x.name === 'things') s[x.name] = [...document.querySelectorAll(`[name=${x.name}]:checked`)].map(i => i.value); else return;
  S.welcomed = true; save(); render();
});
document.addEventListener('submit', e => e.preventDefault());
sheet.addEventListener('close', () => { stopFig(); document.body.append($('#toast')); document.querySelector(`#main [data-move="${openId}"]`)?.focus({ preventScroll: true }); });
player.addEventListener('close', () => document.body.append($('#toast')));
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); picked = null; toast(); render(); scrollTo(0, 0); main.focus({ preventScroll: true }); });
globalThis.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (view() === 'you') render(); });

render();
if ('serviceWorker' in navigator && isSecureContext && !framed) navigator.serviceWorker.register('sw.js').catch(() => {});
