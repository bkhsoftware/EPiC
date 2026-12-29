// The guided session: a clock that moves from one movement to the next, with tones, an optional voice, and a rug that grows.
import { BY_ID, PACE, START, MAIN, step, others } from './model.js';
import { FIG } from '../data/figures.js';
import { draw, play, weave, stillOf } from './figure.js';
import { t, lang } from './i18n.js';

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

/** Opens the player. `ctx` gives the current choices, `prefs` sound and voice, `onEnd(done items)` runs once, `onSwap(old, new)` when a movement is changed. */
export function openPlayer(box, items, { ctx, prefs, onEnd, onSound }) {
  const pace = PACE[ctx().s.pace]; let i = 0, phase = 'rest', length = START, end = now() + START * 1000, left = null, lastSecond = null, turned = false, over = false;
  const done = new Set(), cur = () => BY_ID[items[i].id], total = items.length, $ = s => box.querySelector(s);
  function now() { return performance.now(); }
  const remaining = () => left ?? Math.max(0, end - now());
  const sound = f => { if (prefs().sound) f(); };

  function begin(p, secs, quiet) {
    phase = p; length = secs; lastSecond = null; turned = false; if (left !== null) left = secs * 1000; end = now() + secs * 1000; paint();
    if (quiet) return;
    if (p === 'work') sound(() => { tone(660); tone(880, .16, .35); }); else sound(() => tone(440, 0, .5));
    if (p === 'rest' && prefs().voice) say(cur()[lang].name);
  }
  function advance() {
    if (phase === 'rest') return begin('work', pace.work);
    done.add(i); if (i === total - 1) return finish();
    i++; begin('rest', pace.rest);
  }
  function finish() {
    if (over) return; over = true; clearInterval(timer); stopFigure(); keepAwake(false); globalThis.speechSynthesis?.cancel(); document.removeEventListener('visibilitychange', seen);
    const list = [...done].sort((a, b) => a - b).map(n => items[n]); if (list.length === total) sound(() => [523, 659, 784].forEach((f, n) => tone(f, n * .18, .6)));
    onEnd(list, total);
  }
  function seen() { if (document.visibilityState === 'visible' && left === null && !over) keepAwake(true); }
  function tick() {
    if (left !== null) return;
    const ms = remaining(), s = Math.ceil(ms / 1000);
    if (ms <= 0) return advance();
    if (s !== lastSecond) {
      lastSecond = s; $('.clock').textContent = s; $('.bar i').style.width = `${100 - ms / length / 10}%`;
      if (s <= 3) sound(() => tone(330, 0, .12, .1));
      if (phase === 'work' && cur().sides && !turned && ms <= length * 500) { turned = true; $('.state').textContent = t.switchSide; $('.figure').classList.add('turn'); sound(() => { tone(587); tone(587, .22); }); if (prefs().voice) say(t.switchSide); }
    }
  }
  /** Changes this movement, and its later rounds, for another one. */
  function swap(id) { const old = items[i].id; for (let n = i; n < total; n++) if (items[n].id === old) items[n] = { ...items[n], id }; begin('rest', 10, true); $('.said').textContent = t.swapped(BY_ID[id][lang].name); }
  const taken = () => items.map(x => x.id), options = () => ({ easier: MAIN.includes(cur().group) ? step(cur().id, -1, ctx()) : null, harder: MAIN.includes(cur().group) ? step(cur().id, 1, ctx()) : null, else: others(cur().id, ctx(), taken())[0] });

  function paint() {
    const x = cur(), fig = FIG[x.id], o = options(), main = MAIN.includes(x.group), focus = document.activeElement?.dataset?.p, secs = Math.ceil(remaining() / 1000);
    stopFigure();
    box.innerHTML = `<div class="play g-${x.group} ${phase}"><div class="ptop"><button class="quiet" data-p="quit">${t.quit}</button><span>${t.of(i + 1, total)}</span><button class="quiet" data-p="sound" aria-pressed="${prefs().sound}">${prefs().sound ? t.soundOn : t.soundOff}</button></div>
    <div class="figure">${draw(fig, stillOf(fig), { still: true, label: x[lang].name, rug: weave(items.map(n => n.group), i + (phase === 'work' ? 1 : 0)) })}</div>
    <div class="ptext"><p class="state">${left !== null ? t.paused : phase === 'work' ? t.now : i ? t.next : t.ready}</p><h1 tabindex="-1">${x[lang].name}</h1>
      <div class="time"><span class="clock" role="timer" aria-live="off">${secs}</span><div class="bar" aria-hidden="true"><i style="width:${100 - remaining() / length / 10}%"></i></div></div>
      <div class="controls"><button class="round" data-p="back" aria-label="${t.back}"><svg viewBox="0 0 24 24"><path d="M18 5 8 12l10 7zM5 5h2.6v14H5z"/></svg></button><button class="btn" data-p="pause">${left !== null ? t.go : t.pause}</button><button class="round" data-p="skip" aria-label="${t.skipOne}"><svg viewBox="0 0 24 24"><path d="m6 5 10 7-10 7zM16.400 5H19v14h-2.600z"/></svg></button></div>
      <ol class="steps">${x[lang].steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="mind">${x.sides ? `${t.sides}. ` : ''}${x[lang].mind}</p>
      <div class="swaps">${(main ? ['easier', 'harder', 'else'] : ['else']).map(k => `<button class="quiet" data-p="to" data-id="${o[k]?.id ?? ''}" ${o[k] ? `title="${o[k][lang].name}"` : 'disabled'}>${t[k]}</button>`).join('')}</div><p class="said" role="status"></p></div></div>`;
    stopFigure = play($('.figure svg'), fig);
    if (focus) box.querySelector(`[data-p="${focus}"]:not(:disabled)`)?.focus();
  }
  const act = {
    pause: () => { if (left === null) { left = Math.max(1, end - now()); keepAwake(false); } else { end = now() + left; left = null; keepAwake(true); } paint(); },
    skip: () => { if (i === total - 1) return finish(); i++; begin('rest', Math.min(10, pace.rest)); },
    back: () => { if (phase === 'rest' && i) i--; begin('rest', 10); },
    quit: finish,
    sound: () => { onSound(!prefs().sound); wakeSound(); paint(); },
    to: b => { if (b.dataset.id) swap(b.dataset.id); },
  };
  box.onclick = e => { const b = e.target.closest('[data-p]'); if (b && !over) { wakeSound(); act[b.dataset.p](b); } };
  box.oncancel = e => { if (over) return; e.preventDefault(); if (left === null) act.pause(); };
  wakeSound(); keepAwake(true); document.addEventListener('visibilitychange', seen); paint(); if (!box.open) box.showModal(); $('h1').focus({ preventScroll: true });
  if (prefs().voice) say(cur()[lang].name);
  clearInterval(timer); timer = setInterval(tick, 100);
}
