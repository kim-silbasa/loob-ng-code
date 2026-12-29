let ac;
export function unlockAudio() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* walang tunog */ }
}
function beep(fs, d = .1, type = 'triangle') {
  if (!ac) return;
  fs.forEach((f, i) => {
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * d;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.001, at + d * 1.4);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d * 1.5);
  });
}
export const sfx = {
  tap: () => beep([520], .07),
  ok: () => beep([523, 659, 784], .1),
  bad: () => beep([190, 140], .16, 'sawtooth'),
  win: () => beep([523, 659, 784, 1047, 1319], .13)
};
