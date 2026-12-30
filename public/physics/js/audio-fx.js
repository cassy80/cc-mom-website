/* ==================== LIGHTWEIGHT WEB AUDIO FX ENGINE ==================== */
window.AudioFX = (function () {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(flag) {
    muted = !!flag;
  }

  function isMuted() {
    return muted;
  }

  // Soft realistic paper page-flip whoosh
  function playPageFlip() {
    const c = ensureCtx();
    if (!c) return;
    const dur = 0.24;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.6);
      data[i] = (Math.random() * 2 - 1) * env * 0.22;
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, c.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2200, c.currentTime + dur * 0.6);
    filter.Q.value = 1.4;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.42, c.currentTime);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // Crisp mechanical brass knife-switch click
  function playSwitch(closed) {
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    const base = closed ? 420 : 280;
    osc.frequency.setValueAtTime(base, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(base * 0.35, c.currentTime + 0.06);
    gain.gain.setValueAtTime(0.18, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.065);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.07);
  }

  // Subtle rotary knob detent tick
  let lastTickAt = 0;
  function playKnobTick() {
    const now = performance.now();
    if (now - lastTickAt < 45) return;
    lastTickAt = now;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(480, c.currentTime + 0.025);
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.028);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.03);
  }

  // Metallic wiper-on-coil brush click for sliding rheostat (#89)
  let lastSlideAt = 0;
  function playSlideTick(pitch = 1.0) {
    const now = performance.now();
    if (now - lastSlideAt < 48) return;
    lastSlideAt = now;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    const f = 520 * Math.max(0.6, Math.min(1.6, pitch));
    osc.frequency.setValueAtTime(f, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(f * 0.55, c.currentTime + 0.028);
    gain.gain.setValueAtTime(0.075, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.032);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.035);
  }

  // Soft brass-on-wood glide tick when dragging the 3D compass (#94)
  let lastGlideAt = 0;
  function playCompassGlide() {
    const now = performance.now();
    if (now - lastGlideAt < 65) return;
    lastGlideAt = now;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, c.currentTime + 0.038);
    gain.gain.setValueAtTime(0.06, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.042);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.045);
  }

  // Soft confirmation chime (data recorded / quiz correct)
  function playChime() {
    const c = ensureCtx();
    if (!c) return;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const t0 = c.currentTime + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.09, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
  }

  // Scientist badge unlock chord
  function playBadgeFanfare() {
    const c = ensureCtx();
    if (!c) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      const t0 = c.currentTime + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  return {
    setMuted,
    isMuted,
    playPageFlip,
    playSwitch,
    playKnobTick,
    playSlideTick,
    playCompassGlide,
    playChime,
    playBadgeFanfare
  };
})();
