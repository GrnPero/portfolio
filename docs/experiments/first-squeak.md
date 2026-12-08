# The case of the silent first squeak

Dec 2026 · sc-256 (the egg theme picker)

Cracking an egg in the theme picker plays a tiny synthesized squeak: about 0.2 seconds of Web Audio, no audio file. While building it, the **first** squeak after loading the page was sometimes silent. Every squeak after that played fine. This is what we tried, what turned out to be true, and what stayed in the code.

**Verdict:** the code was fine. Windows was sending the sound to AirPods, which sleep on silence and swallow the first fraction of a second of audio while they wake. The squeak _is_ that fraction of a second, so all of it was lost.

## Symptoms

- Edge and Chrome, on a Windows machine with AirPods connected.
- Only the first crack after a fresh load, and not every time.
- The theme always switched; only the sound went missing.
- It turned up most after a few minutes with no sound playing.

## Theory 1: the squeak is scheduled too early

A new `AudioContext` needs a moment to start. The idea was that the squeak got scheduled at `currentTime` while the context was still starting, so by the time it ran, the squeak's 0.2s window had already passed.

**What we changed:**

- `eggSound()` waits for `resume()` before scheduling when the context isn't running.
- `primeEggSound()` started the context inside the click that opened the egg list, before the first crack.

It seemed to work. In hindsight, the AirPods were probably just awake that time.

**What the evidence later said:** the theory doesn't hold. The log below shows Chrome starting the context as `running` immediately. Per the Web Audio spec, the clock doesn't advance while a context is suspended, so a squeak can't be scheduled into the past that way.

**What happened to the change:**

- Waiting for `resume()` stayed. When the context is running, which is the normal case, it behaves as before; otherwise it schedules from the clock once audio really starts. It's the safe way to schedule regardless.
- `primeEggSound()` was removed. Its benefit was exactly the theory the evidence disproved, and the Safari reason we gave it ("audio must start inside a click") didn't hold, because `eggSound()` already runs inside the egg's click. It also had costs: a running audio context, processing silence, for anyone who merely opened the picker, and possibly, untested, pausing an iPhone visitor's music at that point instead of at the first crack.

## The logger that cracked it

Pasted in the DevTools console before clicking anything, this snippet wraps `AudioContext` and logs its state, its clock, and when each oscillator is scheduled to start:

```js
(() => {
  const AC = window.AudioContext;
  window.AudioContext = class extends AC {
    constructor(...a) {
      super(...a);
      const t0 = performance.now();
      console.log("[egg] new context:", this.state, "clock", this.currentTime);
      this.addEventListener("statechange", () =>
        console.log(
          "[egg] state:",
          this.state,
          "clock",
          this.currentTime.toFixed(3),
          "after",
          Math.round(performance.now() - t0),
          "ms",
        ),
      );
      const make = this.createOscillator.bind(this);
      this.createOscillator = () => {
        const o = make();
        const start = o.start.bind(o);
        o.start = (when) => {
          console.log(
            "[egg] start at",
            when?.toFixed(3),
            "| clock now",
            this.currentTime.toFixed(3),
            "| state",
            this.state,
            "| latency",
            this.baseLatency,
            this.outputLatency,
          );
          start(when);
        };
        return o;
      };
    }
  };
})();
```

The log from a silent first crack (taken while `primeEggSound()` was still in the code, which is why the context starts when the list opens, a second before the crack):

```
[egg] new context: running clock 0
[egg] state: running clock 0.000 after 12 ms
[egg] start at 1.051 | clock now 1.011 | state running | latency 0.01 0.192
```

How to read it:

- **`running`:** the context was running from the start. The browser didn't block audio.
- **`start at 1.051`, clock `1.011`:** the squeak was scheduled 40ms in the future, exactly as designed. The code did its job.
- **`outputLatency 0.192`:** 192ms from the browser to your ears. Wired output is usually 10–40ms, so this is a Bluetooth signature. That number gave it away: AirPods.

## Theory 2: keep the headphones awake

If the headphones sleep on silence, play something they count as sound while the egg list is open:

| Attempt | Signal                                  | Result                                                                                      |
| ------- | --------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1       | Looped white noise at −80dB             | Audible hiss on AirPods. In-ear buds sit right at the eardrum, so −80dB isn't silent there. |
| 2       | 10Hz sine at −60dB, below human hearing | Still faintly audible, plus a click when the list closed, from the tone stopping abruptly.  |

A control test settled the hiss: an `AudioContext` playing pure silence produced no hiss at all, so the noise came from our signal, not from the Bluetooth link.

Both attempts were dropped. Every fix added a side effect for _every_ visitor, to work around one slow output path. The final version would also have depended on the AAC codec, which AirPods use, not stripping an inaudible tone, which is exactly the kind of content AAC is designed to throw away.

## What's in the code now

- `eggSound()` creates the audio context on the first crack, inside that click, and schedules from the clock once the context is running.
- Nothing touches audio until someone cracks an egg.
- No keep-alive signal.

On iPhone, iPad and Mac with AirPods, and on wired or built-in speakers, the first squeak plays. On Windows with AirPods, and on some other Bluetooth headsets, the first squeak after a few minutes of silence can still be lost, the same way the first second of a YouTube video is. The theme switch is never affected.

## Takeaways

- **Measure before fixing.** The first theory was plausible, had a passing test, and was wrong. A small console logger found the real cause in one run.
- **`outputLatency` is a great tell.** Anything near 150ms or more points to Bluetooth.
- **A test only proves what it simulates.** The "clock jumps during resume" test passes, but real browsers don't do that. It now documents a contract, not a bug.
- **Remove what the evidence doesn't support.** A change that "seemed to work" can keep costs after its reason is gone. Check each part of a fix against what you actually found.
- **Don't fix the platform from a web page.** Some delays belong to the device, and every workaround here cost more than the bug.
