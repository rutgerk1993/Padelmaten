'use strict';
const byId = id => document.getElementById(id);
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = byId('animations');
const motionReady = typeof window.Motion?.animate === 'function';
let joined = false;
let active = 'home';
const running = new Map();

function enabled() {
  return motionReady && toggle.checked && !preference.matches;
}
function stop(element) {
  running.get(element)?.stop();
  running.delete(element);
}
function play(element, keyframes, options, finish) {
  stop(element);
  if (!enabled()) { finish?.(); return; }
  const controls = window.Motion.animate(element, keyframes, options);
  running.set(element, controls);
  // All final UI states are independent of animation completion.
  controls.then(() => {
    if (running.get(element) !== controls) return;
    running.delete(element);
    finish?.();
  }, () => {});
}
function updateMotionStatus() {
  toggle.disabled = !motionReady || preference.matches;
  byId('mode').textContent = !motionReady ? 'Zonder Motion' : enabled() ? 'Motion actief' : 'Zonder animatie';
  document.documentElement.dataset.motion = String(enabled());
  if (!enabled()) {
    for (const [el, control] of running) {
      control.stop();
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
    }
    running.clear();
    byId('fill').style.transform = 'scaleX(' + (joined ? 1 : .75) + ')';
  }
}
function selectPanel(id) {
  if (active === id) return;
  byId(active).hidden = true;
  active = id;
  const panel = byId(id);
  panel.hidden = false;
  document.querySelectorAll('[data-panel]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.panel === id)));
  play(panel, { opacity: [0.65, 1], y: [9, 0] }, { duration: .22, ease: 'easeOut' }, () => {
    panel.style.removeProperty('opacity'); panel.style.removeProperty('transform');
  });
}
function toggleJoin() {
  const previous = joined ? 1 : .75;
  joined = !joined;
  byId('occupancy').textContent = joined ? '4 van 4 spelers' : '3 van 4 spelers';
  const status = joined ? 'Groep compleet' : 'Nog 1 plek';
  byId('status-label').textContent = status;
  byId('sheet-status').textContent = status;
  const player = byId('player');
  player.textContent = joined ? 'RU' : '+';
  player.classList.toggle('empty', !joined);
  const join = byId('join');
  join.setAttribute('aria-pressed', String(joined));
  join.textContent = joined ? 'Je doet mee · afmelden' : 'Ik doe mee';
  const fill = byId('fill');
  if (enabled()) {
    play(fill, { scaleX: [previous, joined ? 1 : .75] }, { type: 'spring', stiffness: 260, damping: 27 });
    play(player, { scale: [.85, 1] }, { type: 'spring', stiffness: 360, damping: 22 }, () => player.style.removeProperty('transform'));
  } else {
    fill.style.transform = 'scaleX(' + (joined ? 1 : .75) + ')';
  }
}
function openSheet() {
  const sheet = byId('sheet');
  if (sheet.open) return;
  sheet.showModal();
  play(sheet, { opacity: [.65, 1], y: [26, 0] }, { type: 'spring', stiffness: 310, damping: 32 }, () => {
    sheet.style.removeProperty('opacity'); sheet.style.removeProperty('transform');
  });
}
function closeSheet() {
  const sheet = byId('sheet');
  stop(sheet);
  sheet.style.removeProperty('opacity'); sheet.style.removeProperty('transform');
  sheet.close();
}
document.querySelectorAll('[data-panel]').forEach(button => button.addEventListener('click', () => selectPanel(button.dataset.panel)));
byId('join').addEventListener('click', toggleJoin);
byId('details').addEventListener('click', openSheet);
byId('close').addEventListener('click', closeSheet);
byId('sheet-done').addEventListener('click', closeSheet);
byId('sheet').addEventListener('cancel', event => { event.preventDefault(); closeSheet(); });
toggle.addEventListener('change', updateMotionStatus);
preference.addEventListener('change', updateMotionStatus);
updateMotionStatus();
