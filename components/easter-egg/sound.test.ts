import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** An AudioParam stand-in that records scheduled values. */
function fakeParam() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
}

/** Seconds on a fake context's clock once it has resumed; any time well past the squeak's 0.2s. */
const RESUME_CLOCK = 0.5;

/** One connection between two fake nodes (or a node and a param). */
type Edge = { from: unknown; to: unknown };

/**
 * Builds a fake AudioContext class that records the graph eggSound() builds.
 *
 * @param state - The context's starting state.
 * @param resumeClock - Where the clock stands once resume() finishes, as when a device takes time to start.
 * @returns The class, the recorded edges and the created nodes.
 */
function fakeAudio(state: AudioContextState = "running", resumeClock = 0) {
  const edges: Edge[] = [];

  const nodes = {
    sources: [] as { start: ReturnType<typeof vi.fn> }[],
    oscillators: [] as {
      frequency: ReturnType<typeof fakeParam>;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
    }[],
    gains: [] as { gain: ReturnType<typeof fakeParam> }[],
  };

  const instances: FakeAudioContext[] = [];

  /**
   * Makes a node that records what it connects to.
   *
   * @param extra - The node's own fields.
   * @returns The node.
   */
  function node<T extends object>(extra: T) {
    const n = {
      ...extra,
      connect: vi.fn((to: unknown) => {
        edges.push({ from: n, to });
      }),
    };

    return n;
  }

  /** Stands in for the browser's AudioContext. */
  class FakeAudioContext {
    state = state;
    currentTime = 0;
    sampleRate = 48000;
    destination = { name: "destination" };
    resume = vi.fn(async () => {
      this.state = "running";
      this.currentTime = resumeClock;
    });

    constructor() {
      instances.push(this);
    }

    createBuffer(_channels: number, length: number) {
      return { getChannelData: () => new Float32Array(length) };
    }

    createBufferSource() {
      const n = node({ buffer: null, start: vi.fn() });

      nodes.sources.push(n);

      return n;
    }

    createBiquadFilter() {
      return node({ type: "", frequency: fakeParam() });
    }

    createGain() {
      const n = node({ gain: fakeParam() });

      nodes.gains.push(n);

      return n;
    }

    createOscillator() {
      const n = node({
        type: "",
        frequency: fakeParam(),
        start: vi.fn(),
        stop: vi.fn(),
      });

      nodes.oscillators.push(n);

      return n;
    }
  }

  return { FakeAudioContext, edges, nodes, instances };
}

/**
 * Loads a fresh copy of sound.ts, so its cached AudioContext doesn't leak between tests.
 *
 * @returns The module.
 */
async function load() {
  return import("@/components/easter-egg/sound");
}

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("eggSound", () => {
  it("routes the tick and the chirp to the speakers and starts them", async () => {
    const audio = fakeAudio();

    vi.stubGlobal("AudioContext", audio.FakeAudioContext);
    const { eggSound, EGG_SOUND } = await load();

    eggSound();

    const [ctx] = audio.instances;
    const toSpeakers = audio.edges.filter((e) => e.to === ctx.destination);

    // One path for the tick, one for the chirp.
    expect(toSpeakers).toHaveLength(2);
    expect(audio.nodes.sources[0].start).toHaveBeenCalledOnce();

    const [chirp] = audio.nodes.oscillators;

    expect(chirp.start).toHaveBeenCalledOnce();
    expect(chirp.stop).toHaveBeenCalledOnce();
    expect(chirp.frequency.setValueAtTime).toHaveBeenCalledWith(
      EGG_SOUND.chirp.startHz,
      expect.any(Number),
    );

    const peaks = audio.nodes.gains.flatMap((g) =>
      g.gain.exponentialRampToValueAtTime.mock.calls.map(([v]) => v),
    );

    expect(peaks).toContain(EGG_SOUND.chirp.peakGain);
  });

  it("reuses one AudioContext across squeaks", async () => {
    const audio = fakeAudio();

    vi.stubGlobal("AudioContext", audio.FakeAudioContext);
    const { eggSound } = await load();

    eggSound();
    eggSound();

    expect(audio.instances).toHaveLength(1);
  });

  it("resumes a suspended context", async () => {
    const audio = fakeAudio("suspended");

    vi.stubGlobal("AudioContext", audio.FakeAudioContext);
    const { eggSound } = await load();

    eggSound();

    expect(audio.instances[0].resume).toHaveBeenCalledOnce();
  });

  // Guards the contract: schedule from the clock as it stands once the context runs.
  // The jumping clock is a stand-in; see docs/experiments/first-squeak.md.
  it("schedules the squeak only once a suspended context is running", async () => {
    const audio = fakeAudio("suspended", RESUME_CLOCK);

    vi.stubGlobal("AudioContext", audio.FakeAudioContext);
    const { eggSound } = await load();

    eggSound();

    expect(audio.nodes.oscillators).toHaveLength(0);

    await vi.waitFor(() => {
      expect(audio.nodes.oscillators[0]?.start).toHaveBeenCalled();
    });

    const [[startAt]] = audio.nodes.oscillators[0].start.mock.calls;

    expect(startAt).toBeGreaterThanOrEqual(RESUME_CLOCK);
  });

  it("primeEggSound starts the context without making a sound", async () => {
    const audio = fakeAudio("suspended");

    vi.stubGlobal("AudioContext", audio.FakeAudioContext);
    const { primeEggSound, eggSound } = await load();

    primeEggSound();

    expect(audio.instances).toHaveLength(1);
    expect(audio.instances[0].resume).toHaveBeenCalledOnce();
    expect(audio.edges).toHaveLength(0);

    // The squeak that follows reuses the primed context.
    await vi.waitFor(() => expect(audio.instances[0].state).toBe("running"));
    eggSound();

    expect(audio.instances).toHaveLength(1);
    expect(audio.nodes.oscillators[0].start).toHaveBeenCalled();
  });

  it("falls back to webkitAudioContext", async () => {
    const audio = fakeAudio();

    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("webkitAudioContext", audio.FakeAudioContext);
    const { eggSound } = await load();

    eggSound();

    expect(audio.instances).toHaveLength(1);
  });

  it("does nothing without Web Audio", async () => {
    vi.stubGlobal("AudioContext", undefined);
    vi.stubGlobal("webkitAudioContext", undefined);
    const { eggSound } = await load();

    expect(() => eggSound()).not.toThrow();
  });

  it("swallows errors from the audio graph", async () => {
    vi.stubGlobal(
      "AudioContext",
      class {
        constructor() {
          throw new Error("NotAllowedError");
        }
      },
    );
    const { eggSound } = await load();

    expect(() => eggSound()).not.toThrow();
  });
});
