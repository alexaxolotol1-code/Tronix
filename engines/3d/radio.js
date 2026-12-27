export function createRadio() {
  let context = null;
  let master = null;
  let timer = null;
  let chordIndex = 0;
  const chords = [
    [196, 247, 294, 370],
    [175, 220, 262, 330],
    [147, 185, 220, 294],
    [165, 196, 247, 330]
  ];

  function playChord() {
    if (!context || !master || context.state !== 'running') return;
    const now = context.currentTime;
    for (const frequency of chords[chordIndex]) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.035, now + 0.12);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(now);
      oscillator.stop(now + 1.75);
    }
    chordIndex = (chordIndex + 1) % chords.length;
  }

  async function start() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context ??= new AudioContext();
    if (!master) {
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      master = context.createGain();
      master.gain.value = 0.35;
      master.connect(filter);
      filter.connect(context.destination);
    }
    await context.resume();
    if (context.state !== 'running') return false;
    if (timer === null) {
      playChord();
      timer = window.setInterval(playChord, 1900);
    }
    return true;
  }

  async function stop() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    if (context && context.state !== 'closed') await context.close();
    context = null;
    master = null;
  }

  return {start, stop};
}
