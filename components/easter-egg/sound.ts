/**
 * The squeak's settings, ported from `eggSound()` in the mockup.
 * Times are seconds; gains are linear (1 = full volume), so it stays whisper-quiet.
 */
export const EGG_SOUND = {
  /** A short high-passed noise burst: the shell cracking. */
  tick: { seconds: 0.025, decayPower: 4, highpassHz: 3000, gain: 0.03 },
  /** A sine chirp that rises, then settles: the squeak. */
  chirp: {
    /** After the tick. */
    delay: 0.04,
    startHz: 1700,
    peakHz: 2600,
    peakAt: 0.06,
    endHz: 2250,
    endAt: 0.16,
    attack: 0.02,
    peakGain: 0.018,
    release: 0.17,
    stopAt: 0.2,
    /** Exponential ramps can't reach 0, so they start and end here. */
    silentGain: 0.0001,
  },
  /** A fast vibrato on the chirp, so it sounds alive. */
  flutter: { hz: 18, depthHz: 30 },
} as const;

/** The browser's AudioContext, under its standard or old Safari name. */
type AudioContextClass = typeof AudioContext;

// One context for the page: browsers limit how many can exist.
let context: AudioContext | undefined;

/**
 * Finds the browser's AudioContext class.
 *
 * @returns The class, or undefined when Web Audio is unavailable.
 */
function audioContextClass(): AudioContextClass | undefined {
  const g = globalThis as typeof globalThis & {
    webkitAudioContext?: AudioContextClass;
  };

  return g.AudioContext ?? g.webkitAudioContext;
}

/**
 * Plays a short noise tick: the shell cracking.
 *
 * @param ctx - The audio context.
 * @param now - When to start.
 */
function playTick(ctx: AudioContext, now: number) {
  const { seconds, decayPower, highpassHz, gain } = EGG_SOUND.tick;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // White noise that fades out fast.
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decayPower);
  }

  const source = ctx.createBufferSource();
  const highpass = ctx.createBiquadFilter();
  const volume = ctx.createGain();

  source.buffer = buffer;
  highpass.type = "highpass";
  highpass.frequency.value = highpassHz;
  volume.gain.value = gain;

  source.connect(highpass);
  highpass.connect(volume);
  volume.connect(ctx.destination);
  source.start(now);
}

/**
 * Plays the fluttering sine chirp: the squeak.
 *
 * @param ctx - The audio context.
 * @param now - When the tick started; the chirp follows it.
 */
function playChirp(ctx: AudioContext, now: number) {
  const c = EGG_SOUND.chirp;
  const t0 = now + c.delay;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  const volume = ctx.createGain();

  osc.type = "sine";
  lfo.frequency.value = EGG_SOUND.flutter.hz;
  depth.gain.value = EGG_SOUND.flutter.depthHz;
  lfo.connect(depth);
  depth.connect(osc.frequency);

  osc.frequency.setValueAtTime(c.startHz, t0);
  osc.frequency.exponentialRampToValueAtTime(c.peakHz, t0 + c.peakAt);
  osc.frequency.exponentialRampToValueAtTime(c.endHz, t0 + c.endAt);

  volume.gain.setValueAtTime(c.silentGain, t0);
  volume.gain.exponentialRampToValueAtTime(c.peakGain, t0 + c.attack);
  volume.gain.exponentialRampToValueAtTime(c.silentGain, t0 + c.release);

  osc.connect(volume);
  volume.connect(ctx.destination);
  osc.start(t0);
  lfo.start(t0);
  osc.stop(t0 + c.stopAt);
  lfo.stop(t0 + c.stopAt);
}

/**
 * Gets the page's audio context, creating it on first use.
 *
 * @returns The context, or undefined when Web Audio is unavailable.
 */
function getContext(): AudioContext | undefined {
  const AC = audioContextClass();

  if (!AC) return undefined;

  context ??= new AC();

  return context;
}

/**
 * Schedules the tick and chirp from the context's clock as it stands now.
 *
 * @param ctx - A running audio context.
 */
function play(ctx: AudioContext) {
  const now = ctx.currentTime;

  playTick(ctx, now);
  playChirp(ctx, now);
}

/**
 * Creates and starts the audio context ahead of the first squeak, without making a sound.
 *
 * Call it from a click, such as opening the egg list: Safari only allows starting audio inside one,
 * and starting early means the audio output is already open when the first egg cracks.
 * See docs/experiments/first-squeak.md for what this does and doesn't fix.
 */
export function primeEggSound(): void {
  try {
    const ctx = getContext();

    if (ctx?.state === "suspended") void ctx.resume();
  } catch {
    // Sound is decoration: a failure here only means no squeak.
  }
}

/**
 * Plays the egg's whisper-quiet squeak: a tick, then a rising chirp. Synthesised, no audio file.
 *
 * Call it from a click, so the browser allows audio. Does nothing when Web Audio is missing or fails.
 */
export function eggSound(): void {
  try {
    const ctx = getContext();

    if (!ctx) return;

    if (ctx.state === "running") {
      play(ctx);

      return;
    }

    // Not running yet: schedule from the clock once it runs, not from a reading taken while suspended.
    ctx.resume().then(
      () => {
        try {
          play(ctx);
        } catch {
          // Sound is decoration: never let it break the theme switch.
        }
      },
      () => {
        // The browser refused to start audio: no squeak.
      },
    );
  } catch {
    // Sound is decoration: never let it break the theme switch.
  }
}
