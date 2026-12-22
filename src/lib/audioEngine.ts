// Real Web Audio API procedural sound effects synthesizer & voice DSP helper
let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!sharedCtx) {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => undefined);
  }
  return sharedCtx;
}

export function playSynthSFX(type: string, freq = 220, duration = 0.55) {
  const ctx = getCtx();
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, now);
  master.connect(ctx.destination);

  if (type.includes('whoosh') || type.includes('atmosphere')) {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = type.includes('whoosh') ? 3.2 : 1.1;
    filter.frequency.setValueAtTime(Math.max(120, freq * 0.6), now);
    filter.frequency.exponentialRampToValueAtTime(Math.min(5200, freq * 4.5), now + duration * 0.55);
    filter.frequency.exponentialRampToValueAtTime(140, now + duration);
    master.gain.exponentialRampToValueAtTime(0.28, now + duration * 0.35);
    master.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(master);
    src.start(now);
    src.stop(now + duration);
    return;
  }

  if (type.includes('impact') || type.includes('bass')) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.max(90, freq * 0.6), now);
    osc.frequency.exponentialRampToValueAtTime(34, now + duration);
    master.gain.setValueAtTime(0.45, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(master);
    osc.start(now);
    osc.stop(now + duration);
    return;
  }

  if (type.includes('riser')) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(Math.max(80, freq * 0.4), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 3), now + duration);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + duration);
    master.gain.setValueAtTime(0.01, now);
    master.gain.exponentialRampToValueAtTime(0.22, now + duration * 0.92);
    master.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(filter);
    filter.connect(master);
    osc.start(now);
    osc.stop(now + duration);
    return;
  }

  if (type.includes('chime')) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(Math.max(440, freq * 1.4), now);
    osc2.frequency.setValueAtTime(Math.max(660, freq * 2.1), now);
    master.gain.setValueAtTime(0.24, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.3);
    osc1.connect(master);
    osc2.connect(master);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration * 1.3);
    osc2.stop(now + duration * 1.3);
    return;
  }

  // Click / Camera shutter
  const osc = ctx.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(Math.max(260, freq * 1.6), now);
  osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
  master.gain.setValueAtTime(0.2, now);
  master.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  osc.connect(master);
  osc.start(now);
  osc.stop(now + 0.12);
}

export async function playAudioBufferWithDSP(
  arrayBuffer: ArrayBuffer,
  opts: {
    volume: number; // 0 to 3
    pitch: number;
    lowGain: number;
    midGain: number;
    highGain: number;
    delayMix: number;
  }
): Promise<AudioBufferSourceNode> {
  const ctx = getCtx();
  const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
  const src = ctx.createBufferSource();
  src.buffer = decoded;
  src.playbackRate.value = Math.max(0.5, Math.min(2, opts.pitch));

  const low = ctx.createBiquadFilter();
  low.type = 'lowshelf';
  low.frequency.value = 180;
  low.gain.value = opts.lowGain;

  const mid = ctx.createBiquadFilter();
  mid.type = 'peaking';
  mid.frequency.value = 1200;
  mid.gain.value = opts.midGain;

  const high = ctx.createBiquadFilter();
  high.type = 'highshelf';
  high.frequency.value = 4200;
  high.gain.value = opts.highGain;

  const dry = ctx.createGain();
  dry.gain.value = opts.volume;

  const delay = ctx.createDelay(1.0);
  delay.delayTime.value = 0.22;
  const wet = ctx.createGain();
  wet.gain.value = opts.delayMix * opts.volume * 0.45;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;

  src.connect(low);
  low.connect(mid);
  mid.connect(high);
  high.connect(dry);
  dry.connect(ctx.destination);

  high.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(ctx.destination);

  src.start();
  return src;
}
