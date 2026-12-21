const UNMUTE_EVENTS = ['click', 'touchend', 'keydown'];

export function bindVideoSound(video, button, { unmuteOnInteraction }) {
  function stopUnmuteListeners() {
    UNMUTE_EVENTS.forEach(e => document.removeEventListener(e, unmute));
  }

  function setSound(on) {
    video.muted = !on;
    return video.play();
  }

  function unmute(e) {
    if (button.contains(e.target)) return;
    setSound(true).then(stopUnmuteListeners).catch(() => {});
  }

  function renderMute() {
    button.classList.toggle('muted', video.muted);
    button.setAttribute('aria-pressed', String(video.muted));
    button.setAttribute('aria-label', video.muted ? 'lyd på' : 'lyd av');
  }

  if (unmuteOnInteraction) UNMUTE_EVENTS.forEach(e => document.addEventListener(e, unmute));
  video.addEventListener('volumechange', renderMute);
  button.addEventListener('click', () => {
    stopUnmuteListeners();
    setSound(video.muted).catch(() => {});
  });
  renderMute();
}
