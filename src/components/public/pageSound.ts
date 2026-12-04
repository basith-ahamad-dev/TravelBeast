let ctx: AudioContext | null = null;

/** One soft, short page flip made from filtered noise, so there is no sound file to download. */
export function playPageTurn() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const length = 0.25;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      // one smooth swish: a quick rise, then it fades away
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.sqrt(t)) ** 2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2500;
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  } catch {} // no audio available: turn silently
}
