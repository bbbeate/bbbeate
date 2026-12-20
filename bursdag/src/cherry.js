import { bindVideoSound } from './video-sound.js';

const template = document.querySelector('.cherry-fruit');

const COUNT = 14;
const FRICTION = 0.97;
const EASE = 0.02;
const MAX_FLING = 30;

function rand(min, max) { return Math.random() * (max - min) + min; }
function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }

function createCherry() {
  const el = template.cloneNode();
  document.body.appendChild(el);
  const cherry = {
    el,
    scale: rand(0.7, 1.2),
    fall: rand(0.5, 1.4),
    x: rand(0, Math.max(0, window.innerWidth - el.offsetWidth)),
    y: rand(-window.innerHeight, window.innerHeight),
    vx: 0,
    vy: 0,
    r: rand(0, 360),
    vr: rand(-0.6, 0.6),
    dragging: false
  };
  cherry.vy = cherry.fall;
  bindDrag(cherry);
  return cherry;
}

function bindDrag(cherry) {
  const { el } = cherry;
  let grabX = 0;
  let grabY = 0;
  let last = { x: 0, y: 0, time: 0 };

  el.addEventListener('pointerdown', e => {
    cherry.dragging = true;
    grabX = e.clientX - cherry.x;
    grabY = e.clientY - cherry.y;
    last = { x: e.clientX, y: e.clientY, time: performance.now() };
    cherry.vx = 0;
    cherry.vy = 0;
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
  });

  el.addEventListener('pointermove', e => {
    if (!cherry.dragging) return;
    const now = performance.now();
    const frames = Math.max((now - last.time) / 16.67, 0.5);
    cherry.vx = clamp((e.clientX - last.x) / frames, -MAX_FLING, MAX_FLING);
    cherry.vy = clamp((e.clientY - last.y) / frames, -MAX_FLING, MAX_FLING);
    last = { x: e.clientX, y: e.clientY, time: now };
    cherry.x = e.clientX - grabX;
    cherry.y = e.clientY - grabY;
  });

  function release() {
    cherry.dragging = false;
    el.classList.remove('dragging');
  }
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
}

function respawn(cherry) {
  cherry.x = rand(0, Math.max(0, window.innerWidth - cherry.el.offsetWidth));
  cherry.y = -cherry.el.offsetHeight * 1.5;
  cherry.vx = 0;
  cherry.vy = cherry.fall;
}

function step(cherry) {
  const maxX = window.innerWidth - cherry.el.offsetWidth;
  if (!cherry.dragging) {
    cherry.vx *= FRICTION;
    cherry.vy += (cherry.fall - cherry.vy) * EASE;
    cherry.x += cherry.vx;
    cherry.y += cherry.vy;
    cherry.r += cherry.vr;
    if (cherry.x <= 0 || cherry.x >= maxX) cherry.vx = -cherry.vx;
    if (cherry.y > window.innerHeight) respawn(cherry);
  }
  cherry.x = clamp(cherry.x, 0, maxX);
  cherry.el.style.transform = `translate(${cherry.x}px, ${cherry.y}px) rotate(${cherry.r}deg) scale(${cherry.scale})`;
}

function rain() {
  const cherries = Array.from({ length: COUNT }, createCherry);
  template.remove();
  function tick() {
    cherries.forEach(step);
    requestAnimationFrame(tick);
  }
  tick();
}

if (template) {
  if (template.complete) rain();
  else template.addEventListener('load', rain, { once: true });
}

const eyes = document.querySelector('.cherry-eyes');
eyes.addEventListener('click', () => {
  const readable = document.body.classList.toggle('readable');
  eyes.setAttribute('aria-pressed', String(readable));
});

const partyVideo = document.querySelector('.cherry-party-video');
const partyMute = document.querySelector('.cherry-mute');
bindVideoSound(partyVideo, partyMute, { unmuteOnInteraction: false });

document.querySelector('.bursdag-text').dataset.pass = import.meta.env.VITE_CHERRY_PASS ?? '';
