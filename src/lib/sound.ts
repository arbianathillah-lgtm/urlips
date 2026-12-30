/**
 * Efek suara "cring" pendek metalik pakai Web Audio API.
 * Tanpa file audio eksternal, super ringan, default mati.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {
      // Abaikan jika diblokir browser
    });
  }
  return audioCtx;
}

export function playCringSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Tiga harmonik tinggi lembut seperti ring keychain chrome saling beradu
  const partials = [
    { freq: 2480, gain: 0.08, decay: 0.24 },
    { freq: 3720, gain: 0.05, decay: 0.18 },
    { freq: 5280, gain: 0.03, decay: 0.13 },
  ];

  partials.forEach((p, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(p.freq, now);
    osc.frequency.exponentialRampToValueAtTime(p.freq * 0.992, now + p.decay);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(p.gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.decay + 0.02);
  });
}
