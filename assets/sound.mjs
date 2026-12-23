let ac = null,
  enabled = true;
export function unlock() {
  if (!window.AudioContext) return;
  if (!ac) ac = new AudioContext();
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
export function toggle() {
  enabled = !enabled;
  return enabled;
}
const phrases = {
  jump: [370, 554],
  land: [140],
  gem: [988, 1318, 1976],
  flag: [660, 831, 988, 1318],
  win: [392, 494, 587, 784, 988, 1175, 1568],
  fall: [294, 220, 147],
  respawn: [392, 587],
};
export function play(name) {
  if (!ac || !enabled || !phrases[name]) return;
  const brief = name === 'land' || name === 'jump',
    duration = brief ? 0.095 : name === 'win' ? 1.55 : 0.45;
  phrases[name].forEach((hz, i) => {
    const t = ac.currentTime + i * (brief ? 0.044 : name === 'win' ? 0.18 : 0.085);
    for (const ratio of [1, 2.01]) {
      const osc = ac.createOscillator(),
        amp = ac.createGain();
      osc.type = brief ? 'triangle' : 'sine';
      osc.frequency.value = hz * ratio;
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.exponentialRampToValueAtTime((brief ? 0.039 : 0.065) / (ratio * ratio), t + 0.008);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    }
  });
}
