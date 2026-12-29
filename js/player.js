// The guided session: a clock that moves from one movement to the next, with tones, an optional voice, and a rug that grows.
import { BY_ID, PACE, START, MAIN, step, others, revise } from './model.js';
import { FIG } from '../data/figures.js';
import { draw, play, weave, stillOf } from './figure.js';
import { t, lang, list, cap } from './i18n.js';

let audio, lock, stopFigure = () => {}, timer;
/** Short soft tones. They have to be started by a press, or the browser keeps them silent. */
function wakeSound() { try { audio ??= new (window.AudioContext ?? window.webkitAudioContext)(); audio.resume(); } catch { /* no sound here */ } }
function tone(freq, at = 0, length = .22, loud = .16) {
  if (!audio || audio.state !== 'running') return;
  const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + at;
  o.frequency.value = freq; o.type = 'sine'; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(loud, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + length);
  o.connect(g).connect(audio.destination); o.start(s); o.stop(s + length + .05);
}
/** Only voices that live on the device, so that nothing is sent away. */
export const voiceFor = l => globalThis.speechSynthesis?.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(l));
function say(text) { const v = voiceFor(lang); if (!v) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .95; speechSynthesis.speak(u); }
const keepAwake = async on => { try { if (on && document.visibilityState === 'visible') lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { /* the screen may dim */ } };

/** Opens the player. `ctx` gives the current choices and `prefs` sound and voice. `onEnd(done items, all done, minutes)` runs once.
 *  `onRefuse(id, hurt, areas)` saves that a movement hurt or doesn't suit, before the rest of the session is gone through again. */
export function openPlayer(box, items, { ctx, prefs, onEnd, onSound, onRefuse }) {
  const pace = PACE[ctx().s.pace], free = !!pace.free; let i = 0, phase = free ? 'work' : 'rest', length = START, end = now() + START * 1000, left = null, lastSecond = null, turned = false, over = false, panel = '', since = now(), active = 0;
  const done = new Map(), cur = () => BY_ID[items[i].id], $ = s => box.querySelector(s);
  function now() { return performance.now(); }
  const remaining = () => left ?? Math.max(0, end - now());
  const sound = f => { if (prefs().sound) f(); };

  function begin(p, secs, quiet) {
    phase = free ? 'work' : p; length = secs; lastSecond = null; turned = false; if (left !== null) left = secs * 1000; end = now() + secs * 1000; paint();
    if (quiet) return;
    if (p === 'work') sound(() => { tone(660); tone(880, .16, .35); }); else sound(() => tone(440, 0, .5));
    if (p === 'rest' && prefs().voice) say(cur()[lang].name);
  }
  function advance() {
    if (phase === 'rest') return begin('work', pace.work);
    done.set(i, { ...items[i] }); if (i >= items.length - 1) return finish();
    i++; begin('rest', pace.rest);
  }
  function finish() {
    if (over) return; over = true; clearInterval(timer); stopFigure(); keepAwake(false); globalThis.speechSynthesis?.cancel(); document.removeEventListener('visibilitychange', seen);
    const list = [...done].sort((a, b) => a[0] - b[0]).map(x => x[1]), full = list.length >= items.length; if (full && list.length) sound(() => [523, 659, 784].forEach((f, n) => tone(f, n * .18, .6)));
    if (!panel) active += now() - since;
    // With a clock, each movement is a minute. Without one, the time is what it was, within reason.
    onEnd(list, full, free ? Math.min(list.length * 3, Math.max(1, Math.round(active / 6e4))) : list.length);
  }
  function seen() { if (document.visibilityState === 'visible' && left === null && !over) keepAwake(true); }
  function tick() {
    if (left !== null || free) return;
    const ms = remaining(), s = Math.ceil(ms / 1000);
    if (ms <= 0) return advance();
    if (s !== lastSecond) {
      lastSecond = s; $('.clock').textContent = s; $('.bar i').style.width = `${100 - ms / length / 10}%`;
      if (s <= 3) sound(() => tone(330, 0, .12, .1));
      if (phase === 'work' && cur().sides && !turned && ms <= length * 500) { turned = true; $('.state').textContent = t.switchSide; $('.figure').classList.add('turn'); sound(() => { tone(587); tone(587, .22); }); if (prefs().voice) say(t.switchSide); }
    }
  }
  /** Changes this movement, and its later rounds, for another one. */
  function swap(id) { const old = items[i].id; for (let n = i; n < items.length; n++) if (items[n].id === old) items[n] = { ...items[n], id }; begin('rest', 10, true); $('.said').textContent = t.swapped(BY_ID[id][lang].name); }
  const taken = () => items.map(x => x.id), options = () => ({ easier: MAIN.includes(cur().group) ? step(cur().id, -1, ctx()) : null, harder: MAIN.includes(cur().group) ? step(cur().id, 1, ctx()) : null, else: others(cur().id, ctx(), taken())[0] });
  function refuse(hurt) {
    const old = cur()[lang].name; onRefuse(items[i].id, hurt, hurt ? [...box.querySelectorAll('[data-spare]:checked')].map(x => x.dataset.spare) : []);
    items = revise(items, i, ctx()); panel = ''; since = now(); if (i >= items.length) return finish();
    if (left !== null) { left = null; keepAwake(true); } begin('rest', 10, true); $('.said').textContent = t.gone(old);
  }
  const areasOf = x => [...x.areas.filter(a => a !== 'floor'), ...x.light].filter(a => !ctx().s.care.includes(a));

  function side(x) {
    const o = options(), main = MAIN.includes(x.group), light = x.light.filter(a => ctx().s.care.includes(a)), T = x[lang];
    if (panel === 'ask') return `<h1 tabindex="-1">${t.askTitle}</h1><p>${T.name}</p><div class="asks"><button class="btn" data-p="hurts">${t.itHurts}</button><button class="quiet" data-p="not">${t.notMe}</button><button class="quiet" data-p="return">${t.back}</button></div>`;
    if (panel === 'pain') { const where = areasOf(x); return `<h1 tabindex="-1">${t.painStop}</h1><p>${t.painSoon}</p><p>${t.painAlarm}</p>${where.length ? `<p><b>${t.painWhere}</b></p><div class="chips">${where.map(a => `<label><input type="checkbox" id="pp-${a}" data-spare="${a}"><span>${cap(t.areas[a])}</span></label>`).join('')}</div>` : ''}<div class="asks"><button class="btn" data-p="painGo">${t.painGo}</button><button class="quiet" data-p="painQuit">${t.painQuit}</button></div>`; }
    const last = i >= items.length - 1;
    return `<p class="state">${free ? t.freeState : left !== null ? t.paused : phase === 'work' ? t.now : i ? t.next : t.ready}</p><h1 tabindex="-1">${T.name}</h1>
      ${free ? '' : `<div class="time"><span class="clock" role="timer" aria-live="off">${Math.ceil(remaining() / 1000)}</span><div class="bar" aria-hidden="true"><i style="width:${100 - remaining() / length / 10}%"></i></div></div>`}
      <div class="controls"><button class="round" data-p="back" aria-label="${t.back}"><svg viewBox="0 0 24 24"><path d="M18 5 8 12l10 7zM5 5h2.6v14H5z"/></svg></button>${free ? `<button class="btn" data-p="next">${last ? t.finish : t.nextOne}</button>` : `<button class="btn" data-p="pause">${left !== null ? t.go : t.pause}</button>`}<button class="round" data-p="skip" aria-label="${t.skipOne}" title="${t.skipOne}"><svg viewBox="0 0 24 24"><path d="m6 5 10 7-10 7zM16.400 5H19v14h-2.600z"/></svg></button></div><button class="quiet stop" data-p="stop">${t.stop}</button>
      <ol class="steps">${T.steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="mind">${x.sides ? `${t.sides}. ` : ''}${T.mind}${light.length ? ` ${t.uses(list(light.map(a => t.areas[a])))}.` : ''}</p>
      <div class="swaps">${(main ? ['easier', 'harder', 'else'] : ['else']).map(k => `<button class="quiet" data-p="to" data-k="${k}" data-id="${o[k]?.id ?? ''}" ${o[k] ? `title="${o[k][lang].name}"` : 'disabled'}>${t[k]}</button>`).join('')}</div><p class="said" role="status"></p>`;
  }
  function paint() {
    const x = cur(), fig = FIG[x.id], focus = document.activeElement?.dataset?.p, key = document.activeElement?.dataset?.k;
    stopFigure();
    box.innerHTML = `<div class="play g-${x.group} ${phase}"><div class="ptop"><button class="quiet" data-p="quit">${t.quit}</button><span>${t.of(i + 1, items.length)}</span><button class="quiet" data-p="sound" aria-pressed="${prefs().sound}">${prefs().sound ? t.soundOn : t.soundOff}</button></div>
    <div class="figure">${draw(fig, stillOf(fig), { still: true, label: x[lang].name, rug: weave(items.map(n => n.group), i + (phase === 'work' ? 1 : 0)) })}</div><div class="ptext">${side(x)}</div></div>`;
    if (panel) { $('.ptext h1').focus({ preventScroll: true }); return; }
    stopFigure = play($('.figure svg'), fig);
    if (focus) box.querySelector(`[data-p="${focus}"]${key ? `[data-k="${key}"]` : ''}:not(:disabled)`)?.focus();
  }
  const hold = () => { if (left === null) { left = Math.max(1, end - now()); keepAwake(false); } }, open = p => { if (!panel) active += now() - since; hold(); panel = p; paint(); };
  const act = {
    pause: () => { if (left === null) hold(); else { end = now() + left; left = null; keepAwake(true); } paint(); },
    next: advance,
    skip: () => { if (i >= items.length - 1) return finish(); i++; begin('rest', Math.min(10, pace.rest)); },
    back: () => { if ((free || phase === 'rest') && i) i--; begin('rest', 10); },
    quit: finish,
    sound: () => { onSound(!prefs().sound); wakeSound(); if (!panel) paint(); },
    to: b => { if (b.dataset.id) swap(b.dataset.id); },
    stop: () => open('ask'), hurts: () => open('pain'), not: () => refuse(false), painGo: () => refuse(true),
    painQuit: () => { onRefuse(items[i].id, true, [...box.querySelectorAll('[data-spare]:checked')].map(x => x.dataset.spare)); finish(); },
    return: () => { panel = ''; since = now(); if (free) left = null; paint(); },
  };
  box.onclick = e => { const b = e.target.closest('[data-p]'); if (b && !over) { wakeSound(); act[b.dataset.p](b); } };
  box.oncancel = e => { if (over) return; e.preventDefault(); if (panel) act.return(); else if (!free && left === null) act.pause(); };
  wakeSound(); keepAwake(true); document.addEventListener('visibilitychange', seen); paint(); if (!box.open) box.showModal(); $('h1').focus({ preventScroll: true });
  if (prefs().voice) say(cur()[lang].name);
  clearInterval(timer); timer = setInterval(tick, 100);
}
