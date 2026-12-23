// Original, quiet seasonal arrangement. A gentle bell melody and soft sustained chords.
const progression = [
  { chord: [48, 55, 60, 64], melody: [72, 76, 79, 76] },
  { chord: [45, 52, 57, 60], melody: [74, 72, 69, 72] },
  { chord: [41, 48, 53, 57], melody: [69, 72, 77, 72] },
  { chord: [43, 50, 55, 59], melody: [71, 74, 79, 74] },
  { chord: [48, 55, 60, 64], melody: [76, 79, 84, 79] },
  { chord: [45, 52, 57, 60], melody: [76, 72, 69, 72] },
  { chord: [41, 48, 53, 57], melody: [77, 76, 72, 69] },
  { chord: [43, 50, 55, 59], melody: [74, 71, 67, 72] },
];
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);
export async function startMusic() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) throw new Error("Audio is unavailable.");
  const ctx = new Audio();
  try {
    await Promise.race([
      ctx.resume(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Autoplay blocked.")), 180),
      ),
    ]);
    if (ctx.state !== "running") throw new Error("Autoplay blocked.");
  } catch (error) {
    await ctx.close().catch(() => {});
    throw error;
  }
  const master = ctx.createGain();
  master.gain.value = 0.11;
  master.connect(ctx.destination);
  function tone(note, at, length, volume, type = "sine") {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency(note);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + length + 0.05);
  }
  let bar = 0,
    next = ctx.currentTime + 0.1;
  const beat = 0.78;
  function schedule() {
    if (next < ctx.currentTime) next = ctx.currentTime + 0.1;
    while (next < ctx.currentTime + 1.2) {
      const { chord, melody } = progression[bar++ % progression.length];
      chord.forEach((n) => tone(n, next, 3.0, 0.09));
      melody.forEach((n, i) => {
        tone(n, next + i * beat, 1.5, 0.2);
        tone(n + 12, next + i * beat, 1.0, 0.035, "triangle");
      });
      next += beat * 4;
    }
  }
  schedule();
  const timer = setInterval(schedule, 350);
  return () => {
    clearInterval(timer);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.07);
    setTimeout(() => ctx.close(), 240);
  };
}
