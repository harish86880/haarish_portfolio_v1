/**
 * Perfect Circle Challenge - Game Engine v3
 * FIXES & IMPROVEMENTS:
 * - Generous scoring formula (cv-based, normal circles now score 60-80%)
 * - Neon GREEN draw line and guide dot
 * - Score saved to leaderboard after EVERY completed circle attempt
 * - Double-tap zoom disabled (mobile safe)
 * - setPointerCapture for reliable mobile touch tracking
 * - Leaderboard mini-widget always refreshes on results screen
 * - Minimum radius lowered to 40px for mobile friendliness
 * - Streak updates correctly
 */

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const SOUND_STORAGE_KEY   = 'perfectcircle_sound_enabled';
const BEST_SCORE_KEY      = 'perfectcircle_best_score';
const STREAK_KEY          = 'perfectcircle_streak';
const LEADERBOARD_KEY     = 'perfectcircle_leaderboard';
const ACHIEVEMENTS_KEY    = 'perfectcircle_achievements';
const DAILY_CHALLENGE_KEY = 'perfectcircle_daily';

const DRAW_TIME_LIMIT  = 4.0;   // seconds
const MIN_VALID_RADIUS = 40;    // px — lowered for mobile friendliness
const NEON_GREEN       = '#00ff88';

// ─────────────────────────────────────────────
// RANKING TIERS (Naruto-themed)
// ─────────────────────────────────────────────
const TIERS = [
  { min: 98, label: 'God Tier',    emoji: '⚡', color: '#ffffff', glow: 'rgba(255,255,255,0.8)' },
  { min: 90, label: 'Hokage',      emoji: '🔥', color: '#ff6b00', glow: 'rgba(255,107,0,0.7)'  },
  { min: 80, label: 'Sannin',      emoji: '💜', color: '#b44fff', glow: 'rgba(180,79,255,0.6)' },
  { min: 70, label: 'Elite Ninja', emoji: '💙', color: '#38bdf8', glow: 'rgba(56,189,248,0.5)' },
  { min: 50, label: 'Ninja',       emoji: '🟢', color: '#4ade80', glow: 'rgba(74,222,128,0.5)' },
  { min: 0,  label: 'Genin',       emoji: '😅', color: '#a1a1aa', glow: 'rgba(161,161,170,0.3)'},
];

function getTier(score) {
  return TIERS.find(t => score >= t.min) || TIERS[TIERS.length - 1];
}

// ─────────────────────────────────────────────
// ACHIEVEMENT DEFINITIONS
// ─────────────────────────────────────────────
const ACHIEVEMENT_DEFS = [
  { id: 'ach_first_circle',    title: 'First Circle',   desc: 'Draw your first completed circle',        icon: 'fa-pencil',         master: false },
  { id: 'ach_ninja',           title: 'Ninja Rank',     desc: 'Score 50% or above',                      icon: 'fa-thumbs-up',      master: false },
  { id: 'ach_elite',           title: 'Elite Ninja',    desc: 'Score 70% or above',                      icon: 'fa-star',           master: false },
  { id: 'ach_sannin',          title: 'Sannin Grade',   desc: 'Score 80% or above',                      icon: 'fa-award',          master: false },
  { id: 'ach_hokage',          title: 'Hokage',         desc: 'Score 90% or above',                      icon: 'fa-fire',           master: true  },
  { id: 'ach_god_tier',        title: 'God Tier',       desc: 'Score 98%+ — geometric perfection',       icon: 'fa-crown',          master: true  },
  { id: 'ach_speedster',       title: 'Quick Loop',     desc: 'Finish in under 1.5s with 75%+',          icon: 'fa-bolt',           master: false },
  { id: 'ach_streak_5',        title: 'Streak ×5',      desc: 'Reach a drawing streak of 5',             icon: 'fa-fire-burner',    master: false },
  { id: 'ach_streak_10',       title: 'Streak ×10',     desc: 'Reach a drawing streak of 10',            icon: 'fa-infinity',       master: true  },
  { id: 'ach_daily_completed', title: 'Daily Champion', desc: 'Complete a daily challenge',               icon: 'fa-calendar-check', master: false },
];

// ─────────────────────────────────────────────
// AUDIO SYNTHESIZER
// ─────────────────────────────────────────────
class AudioSynth {
  constructor() {
    this.ctx         = null;
    this.enabled     = localStorage.getItem(SOUND_STORAGE_KEY) !== 'false';
    this.activeOsc   = null;
    this.activeGain  = null;
    this.noiseNode   = null;
    this.noiseFilter = null;
    this.lfo         = null;
    this.lfoGain     = null;
  }

  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem(SOUND_STORAGE_KEY, this.enabled);
    return this.enabled;
  }

  playClick() {
    if (!this.enabled) return; this.init();
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(900, this.ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.1);
    g.gain.setValueAtTime(0.07, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + 0.1);
  }

  playTick(freq = 440, dur = 0.08) {
    if (!this.enabled) return; this.init();
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, this.ctx.currentTime);
    g.gain.setValueAtTime(0.1, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + dur);
  }

  startDrawSound() {
    if (!this.enabled) return; this.init();
    try {
      this.stopDrawSound();
      if (Game.theme === 'naruto') {
        // Kunai scratching/cutting sound:
        // 1. White Noise for friction/scraping texture
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseNode = this.ctx.createBufferSource();
        this.noiseNode.buffer = buffer;
        this.noiseNode.loop = true;

        // Bandpass filter — sharp metallic scrape
        this.noiseFilter = this.ctx.createBiquadFilter();
        this.noiseFilter.type = 'bandpass';
        this.noiseFilter.frequency.setValueAtTime(1200, this.ctx.currentTime);
        this.noiseFilter.Q.setValueAtTime(5, this.ctx.currentTime);

        // 2. Sawtooth for metallic blade ring
        this.activeOsc = this.ctx.createOscillator();
        this.activeOsc.type = 'sawtooth';
        this.activeOsc.frequency.setValueAtTime(800, this.ctx.currentTime);

        // 3. Secondary oscillator for blade resonance
        this.bladeOsc = this.ctx.createOscillator();
        this.bladeOsc.type = 'square';
        this.bladeOsc.frequency.setValueAtTime(2200, this.ctx.currentTime);
        this.bladeGain = this.ctx.createGain();
        this.bladeGain.gain.setValueAtTime(0.003, this.ctx.currentTime);

        // 4. LFO for chatter/vibration of kunai against surface
        this.lfo = this.ctx.createOscillator();
        this.lfo.type = 'sine';
        this.lfo.frequency.setValueAtTime(60, this.ctx.currentTime);
        this.lfoGain = this.ctx.createGain();
        this.lfoGain.gain.setValueAtTime(200, this.ctx.currentTime);

        this.lfo.connect(this.lfoGain);
        this.lfoGain.connect(this.activeOsc.frequency);

        this.activeGain = this.ctx.createGain();
        this.activeGain.gain.setValueAtTime(0, this.ctx.currentTime);
        this.activeGain.gain.linearRampToValueAtTime(0.018, this.ctx.currentTime + 0.05);

        this.noiseNode.connect(this.noiseFilter);
        this.noiseFilter.connect(this.activeGain);
        this.activeOsc.connect(this.activeGain);
        this.bladeOsc.connect(this.bladeGain);
        this.bladeGain.connect(this.activeGain);
        
        this.activeGain.connect(this.ctx.destination);

        this.noiseNode.start();
        this.activeOsc.start();
        this.bladeOsc.start();
        this.lfo.start();
      } else {
        // Normal Mode: standard triangle pencil doodle hum
        this.activeOsc  = this.ctx.createOscillator();
        this.activeGain = this.ctx.createGain();
        this.activeOsc.type = 'triangle';
        this.activeOsc.frequency.setValueAtTime(200, this.ctx.currentTime);
        this.activeGain.gain.setValueAtTime(0, this.ctx.currentTime);
        this.activeGain.gain.linearRampToValueAtTime(0.025, this.ctx.currentTime + 0.1);
        this.activeOsc.connect(this.activeGain);
        this.activeGain.connect(this.ctx.destination);
        this.activeOsc.start();
      }
    } catch { /* ignored */ }
  }

  updateDrawSound(speedRatio, radiusRatio) {
    if (!this.enabled) return;
    try {
      if (Game.theme === 'naruto') {
        if (!this.activeOsc || !this.noiseFilter) return;
        const fRes = 700 + radiusRatio * 350 + speedRatio * 750;
        this.noiseFilter.frequency.setTargetAtTime(fRes, this.ctx.currentTime, 0.04);
        this.activeOsc.frequency.setTargetAtTime(fRes * 1.15, this.ctx.currentTime, 0.04);
        
        const gain = 0.008 + speedRatio * 0.01;
        this.activeGain.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.04);
      } else {
        if (!this.activeOsc) return;
        const f = 160 + radiusRatio * 80 + speedRatio * 120;
        this.activeOsc.frequency.setTargetAtTime(f, this.ctx.currentTime, 0.05);
      }
    } catch { /* update failed */ }
  }

  stopDrawSound() {
    try {
      const o = this.activeOsc, g = this.activeGain;
      const nn = this.noiseNode, nf = this.noiseFilter;
      const l = this.lfo, lg = this.lfoGain;
      if (g) {
        g.gain.setValueAtTime(g.gain.value, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.05);
      }
      setTimeout(() => {
        try {
          if (o) { o.stop(); o.disconnect(); }
          if (nn) { nn.stop(); nn.disconnect(); }
          if (nf) { nf.disconnect(); }
          if (l) { l.stop(); l.disconnect(); }
          if (lg) { lg.disconnect(); }
          if (g) { g.disconnect(); }
          if (this.bladeOsc) { this.bladeOsc.stop(); this.bladeOsc.disconnect(); }
          if (this.bladeGain) { this.bladeGain.disconnect(); }
        } catch { /* cleanup failed */ }
      }, 60);
    } catch { /* stop failed */ }
    this.activeOsc = null; this.activeGain = null;
    this.noiseNode = null; this.noiseFilter = null;
    this.lfo = null; this.lfoGain = null;
    this.bladeOsc = null; this.bladeGain = null;
  }

  playUrgentBeep() {
    if (!this.enabled) return; this.init();
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(280, this.ctx.currentTime);
    g.gain.setValueAtTime(0.05, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + 0.11);
  }

  playTimeUpSound() {
    if (!this.enabled) return; this.init();
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(380, this.ctx.currentTime);
    o.frequency.linearRampToValueAtTime(60, this.ctx.currentTime + 0.5);
    g.gain.setValueAtTime(0.1, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    f.type = 'lowpass'; f.frequency.setValueAtTime(500, this.ctx.currentTime);
    o.connect(f); f.connect(g); g.connect(this.ctx.destination);
    o.start(); o.stop(this.ctx.currentTime + 0.55);
  }

  playResultSound(score) {
    if (!this.enabled) return; this.init();
    if      (score >= 98) this.playArpeggio([261.63,329.63,392,493.88,523.25,659.25], 0.09, 'sine');
    else if (score >= 90) this.playArpeggio([261.63,329.63,392,523.25],               0.11, 'sine');
    else if (score >= 80) this.playArpeggio([261.63,392,523.25],                      0.12, 'sine');
    else if (score >= 70) this.playArpeggio([329.63,392,523.25],                      0.13, 'triangle');
    else if (score >= 50) this.playArpeggio([261.63,392],                             0.14, 'triangle');
    else {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(140, this.ctx.currentTime);
      o.frequency.linearRampToValueAtTime(70, this.ctx.currentTime + 0.4);
      g.gain.setValueAtTime(0.08, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
      f.type = 'lowpass'; f.frequency.setValueAtTime(300, this.ctx.currentTime);
      o.connect(f); f.connect(g); g.connect(this.ctx.destination);
      o.start(); o.stop(this.ctx.currentTime + 0.45);
    }
  }

  playArpeggio(notes, delay, type) {
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, now + i * delay);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.1, now + i * delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * delay + 0.32);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(now + i * delay); o.stop(now + i * delay + 0.36);
    });
  }

  playKunaiWhoosh() {
    if (!this.enabled) return; this.init();
    try {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(100, this.ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(900, this.ctx.currentTime + 0.18);
      f.type = 'bandpass';
      f.frequency.setValueAtTime(600, this.ctx.currentTime);
      f.Q.setValueAtTime(2.0, this.ctx.currentTime);
      g.gain.setValueAtTime(0.001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.06, this.ctx.currentTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);
      o.connect(f); f.connect(g); g.connect(this.ctx.destination);
      o.start(); o.stop(this.ctx.currentTime + 0.24);
    } catch { /* whoosh failed */ }
  }
}

const synth = new AudioSynth();

// ─────────────────────────────────────────────
// FIRE SPARKS (theme transition canvas effect)
// ─────────────────────────────────────────────
class FireSparksSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.sparks = [];
    this.running = false;
    this.rafId = null;
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  spawn() {
    this.resize();
    this.sparks = [];
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height / 2;
    const colors = [
      '#ff1e1e', '#ff4500', '#ff6600', '#ff8800',
      '#ffaa00', '#ffcc33', '#ff3300', '#cc0000',
      '#ff5533', '#ffdd44', '#993300', '#ff2200'
    ];
    // Main burst from center
    for (let i = 0; i < 90; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 12;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 4,
        size: 1.5 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0.35 + Math.random() * 0.25,
        decay: 0.02 + Math.random() * 0.03,
        gravity: 0.08 + Math.random() * 0.1,
        friction: 0.97 + Math.random() * 0.02
      });
    }
    // Ambient embers from edges
    for (let i = 0; i < 40; i++) {
      const edge = Math.random();
      let x, y;
      if (edge < 0.5) {
        x = Math.random() * this.canvas.width;
        y = this.canvas.height + 10;
      } else {
        x = Math.random() < 0.5 ? -10 : this.canvas.width + 10;
        y = Math.random() * this.canvas.height;
      }
      this.sparks.push({
        x, y,
        vx: (cx - x) * 0.015 + (Math.random() - 0.5) * 3,
        vy: (cy - y) * 0.015 - Math.random() * 3,
        size: 1 + Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0.2 + Math.random() * 0.3,
        decay: 0.018 + Math.random() * 0.025,
        gravity: 0.05,
        friction: 0.97
      });
    }
  }

  start() {
    if (!this.ctx) return;
    this.spawn();
    this.running = true;
    this.tick();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.sparks = [];
  }

  tick() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.vx *= s.friction;
      s.vy *= s.friction;
      s.vy += s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;

      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }

      const alpha = Math.min(1, s.life * 2);
      // Outer glow
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
      this.ctx.fillStyle = s.color;
      this.ctx.globalAlpha = alpha * 0.15;
      this.ctx.fill();

      // Core spark
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      this.ctx.fillStyle = s.color;
      this.ctx.globalAlpha = alpha;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = s.color;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }
    this.ctx.globalAlpha = 1;

    if (this.sparks.length > 0) {
      this.rafId = requestAnimationFrame(() => this.tick());
    } else {
      this.running = false;
    }
  }
}

const fireSparks = new FireSparksSystem('fire-sparks-canvas');

// ─────────────────────────────────────────────
// BACKGROUND PARTICLES
// ─────────────────────────────────────────────
class BackgroundParticles {
  constructor(id) {
    this.canvas = document.getElementById(id);
    this.ctx    = this.canvas.getContext('2d');
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    for (let i = 0; i < 50; i++) this.particles.push(this.create(true));
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  create(rndY = false) {
    const isThemeColor = Math.random() > 0.7;
    const themeColor = (typeof Game !== 'undefined' && Game.theme === 'naruto') ? '#ff7c00' : NEON_GREEN;
    const secondaryColor = (typeof Game !== 'undefined' && Game.theme === 'naruto') ? '#ffb300' : '#ff1e1e';
    return {
      x: Math.random() * this.canvas.width,
      y: rndY ? Math.random() * this.canvas.height : this.canvas.height + 10,
      size:   0.8 + Math.random() * 2.5,
      speedY: -(0.2 + Math.random() * 0.7),
      speedX: (Math.random() - 0.5) * 0.3,
      opacity: 0.08 + Math.random() * 0.35,
      color: isThemeColor ? themeColor : (Math.random() > 0.5 ? secondaryColor : '#555')
    };
  }

  tick() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles.forEach((p, i) => {
      p.y += p.speedY; p.x += p.speedX;
      if (p.y < -10 || p.x < -10 || p.x > this.canvas.width + 10) {
        this.particles[i] = this.create(false); return;
      }
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle  = p.color;
      this.ctx.globalAlpha = p.opacity;
      const isGlowColor = p.color === NEON_GREEN || p.color === '#ff1e1e' || p.color === '#ff7c00' || p.color === '#ffb300';
      if (isGlowColor) {
        this.ctx.shadowBlur  = 6;
        this.ctx.shadowColor = p.color;
      } else { this.ctx.shadowBlur = 0; }
      this.ctx.fill();
    });
    this.ctx.shadowBlur = 0; this.ctx.globalAlpha = 1;
  }
}

// ─────────────────────────────────────────────
// CONFETTI (score ≥ 90)
// ─────────────────────────────────────────────
class ConfettiSystem {
  constructor() {
    this.particles = [];
    this.colors = [NEON_GREEN, '#00ffcc', '#ffd700', '#ffffff', '#ff4d4d', '#b44fff'];
  }

  spawnBlast(cx, cy) {
    this.particles = [];
    for (let i = 0; i < 130; i++) {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 9;
      this.particles.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5,
        size:  3 + Math.random() * 7,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * Math.PI, rotSpeed: (Math.random() - 0.5) * 0.22,
        opacity: 1, gravity: 0.14, friction: 0.98
      });
    }
  }

  updateAndDraw(ctx) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.friction; p.vy *= p.friction; p.vy += p.gravity;
      p.x += p.vx; p.y += p.vy; p.rotation += p.rotSpeed; p.opacity -= 0.012;
      if (p.opacity <= 0) { this.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      ctx.fillStyle = p.color; ctx.globalAlpha = p.opacity;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 1.6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// ─────────────────────────────────────────────
// MAIN GAME
// ─────────────────────────────────────────────
const Game = {
  canvas: null, ctx: null,
  bgParticles: null, confetti: null,
  hudStreak: null, hudBestScore: null,
  screenWelcome: null, screenCountdown: null, screenResults: null,
  btnStart: null, btnTryAgain: null, btnShare: null,
  btnOpenLeaderboard: null, btnOpenAchievements: null,
  btnCloseLeaderboard: null, btnCloseAchievements: null,
  btnSoundToggle: null, btnBackPortfolio: null,
  drawInstructionText: null, timerBarFill: null,
  drawerAchievements: null, drawerLeaderboard: null,
  btnThemeToggle: null, themeToggleLabel: null, themeKnobIcon: null,

  // State
  gameState: 'welcome',
  isDrawing: false,
  points: [],
  drawingStartTime: null,
  drawingDuration: 0,
  currentStreak: 0,
  bestScore: 0,
  countdownInterval: null,
  drawTimerInterval: null,
  lastUrgentBeep: 0,
  lastEvaluation: null,
  dailyChallenge: null,
  canvasRect: null,
  guidePulse: 0,
  guidePulseDir: 1,
  theme: 'normal',
  shurikens: [],

  // ── INIT ──────────────────────────────────
  init() {
    this.canvas  = document.getElementById('game-canvas');
    this.ctx     = this.canvas.getContext('2d');

    this.hudStreak           = document.getElementById('streak-val');
    this.hudBestScore        = document.getElementById('best-score-val');
    this.screenWelcome       = document.getElementById('screen-welcome');
    this.screenCountdown     = document.getElementById('screen-countdown');
    this.screenResults       = document.getElementById('screen-results');
    this.drawInstructionText = document.getElementById('draw-instruction');
    this.timerBarFill        = document.getElementById('timer-bar-fill');
    this.btnStart            = document.getElementById('btn-start-game');
    this.btnTryAgain         = document.getElementById('btn-try-again');
    this.btnShare            = document.getElementById('btn-share');
    this.btnOpenLeaderboard  = document.getElementById('btn-open-leaderboard');
    this.btnOpenAchievements = document.getElementById('btn-open-achievements');
    this.btnCloseLeaderboard = document.getElementById('btn-close-leaderboard');
    this.btnCloseAchievements= document.getElementById('btn-close-achievements');
    this.btnSoundToggle      = document.getElementById('btn-toggle-sound');
    this.btnBackPortfolio    = document.getElementById('btn-back-portfolio');
    this.drawerAchievements  = document.getElementById('drawer-achievements');
    this.drawerLeaderboard   = document.getElementById('drawer-leaderboard');
    
    this.btnThemeToggle      = document.getElementById('btn-theme-toggle');
    this.themeToggleLabel    = document.getElementById('theme-toggle-label');
    this.themeKnobIcon       = document.getElementById('theme-knob-icon');

    this.bgParticles = new BackgroundParticles('bg-particles');
    this.confetti    = new ConfettiSystem();

    // Prevent double-tap zoom globally (mobile)
    this.preventDoubleTap();

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    
    // Load theme setting
    const savedTheme = localStorage.getItem('perfectcircle_theme') || 'normal';
    this.setTheme(savedTheme, false);

    this.bindEvents();
    this.loadStats();
    this.initDailyChallenge();
    this.updateSoundButtonUI();
    this.loop();
  },

  preventDoubleTap() {
    let lastTap = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTap < 350) {
        e.preventDefault();
      }
      lastTap = now;
    }, { passive: false });

    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
  },

  setTheme(theme, animate = false) {
    this.theme = theme;
    localStorage.setItem('perfectcircle_theme', theme);
    const body = document.body;
    
    if (theme === 'naruto') {
      body.classList.add('naruto-theme');
      if (this.themeToggleLabel) this.themeToggleLabel.textContent = 'Naruto Mode';
      if (this.themeKnobIcon) {
        this.themeKnobIcon.className = 'fa-solid fa-mask';
      }
      this.generateShurikens();
      this.applyKunaiCursor();
      if (animate) synth.playKunaiWhoosh();
    } else {
      body.classList.remove('naruto-theme');
      if (this.themeToggleLabel) this.themeToggleLabel.textContent = 'Normal Mode';
      if (this.themeKnobIcon) {
        this.themeKnobIcon.className = 'fa-solid fa-pencil';
      }
      this.shurikens = [];
      this.canvas.style.cursor = 'crosshair';
    }

    if (this.bgParticles) {
      this.bgParticles.particles = this.bgParticles.particles.map(() => this.bgParticles.create(true));
    }

    if (animate) {
      body.classList.add('theme-flash');
      setTimeout(() => body.classList.remove('theme-flash'), 600);
    }
  },

  generateShurikens() {
    this.shurikens = [];
    const w = this.canvas ? this.canvas.width : window.innerWidth;
    const h = this.canvas ? this.canvas.height : window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.42;

    for (let i = 0; i < 3; i++) {
      const theta = Math.random() * Math.PI * 2;
      const d = R * (0.22 + Math.random() * 0.5);
      const x = cx + Math.cos(theta) * d;
      const y = cy + Math.sin(theta) * d;
      const size = 16 + Math.random() * 8;
      const rotation = Math.random() * Math.PI * 2;
      this.shurikens.push({ x, y, size, rotation });
    }
  },

  applyKunaiCursor() {
    // Draw Minato's 3-pronged kunai at 48×48 for visibility
    const size = 48;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(Math.PI * 0.25); // Diagonal: tip points top-left
    ctx.translate(-size / 2, -size / 2);

    // === Ring pommel ===
    ctx.beginPath();
    ctx.arc(42, 24, 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#4b5563';
    ctx.fill();

    // === Handle wrap ===
    ctx.fillStyle = '#b8860b';
    ctx.beginPath();
    ctx.moveTo(27, 20); ctx.lineTo(38, 20);
    ctx.lineTo(38, 28); ctx.lineTo(27, 28);
    ctx.closePath();
    ctx.fill();
    // Bandage wrapping lines
    ctx.strokeStyle = '#8B6914';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(28 + i * 2, 20);
      ctx.lineTo(29 + i * 2, 28);
      ctx.stroke();
    }

    // === Crossguard ===
    ctx.fillStyle = '#6b7280';
    ctx.beginPath();
    ctx.moveTo(25, 17); ctx.lineTo(27, 24);
    ctx.lineTo(25, 31); ctx.lineTo(23, 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // === Center blade (main prong) ===
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(2, 24);    // Tip
    ctx.lineTo(23, 20);   // Top edge
    ctx.lineTo(23, 28);   // Bottom edge
    ctx.closePath();
    ctx.fill();
    // Blade edge line
    ctx.strokeStyle = '#f9fafb';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(3, 24);
    ctx.lineTo(22, 21);
    ctx.stroke();
    // Dark spine
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(6, 24);
    ctx.lineTo(23, 24);
    ctx.stroke();

    // === Top side prong ===
    ctx.fillStyle = '#d1d5db';
    ctx.beginPath();
    ctx.moveTo(8, 16);    // Tip
    ctx.lineTo(23, 19);
    ctx.lineTo(18, 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 0.4;
    ctx.stroke();

    // === Bottom side prong ===
    ctx.fillStyle = '#d1d5db';
    ctx.beginPath();
    ctx.moveTo(8, 32);    // Tip
    ctx.lineTo(23, 29);
    ctx.lineTo(18, 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 0.4;
    ctx.stroke();

    ctx.restore();

    const dataUrl = c.toDataURL('image/png');
    this.canvas.style.cursor = `url(${dataUrl}) 0 0, crosshair`;
  },

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    const rect   = parent.getBoundingClientRect();
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);

    this.canvas.width  = w;
    this.canvas.height = h;
    this.canvas.style.width  = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvasRect = this.canvas.getBoundingClientRect();

    if (this.theme === 'naruto') {
      this.generateShurikens();
    }

    if (this.gameState === 'result' && this.lastEvaluation) this.drawResultSummary();
  },

  drawCanvasBg() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    this.ctx.clearRect(0, 0, w, h);
    
    if (this.theme === 'normal') {
      this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.015)';
      this.ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < w; x += gridSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, 0);
        this.ctx.lineTo(x, h);
        this.ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y);
        this.ctx.lineTo(w, y);
        this.ctx.stroke();
      }
    } else if (this.theme === 'naruto') {
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.42;

      this.ctx.beginPath();
      const barkPoints = 80;
      for (let i = 0; i <= barkPoints; i++) {
        const theta = (i / barkPoints) * Math.PI * 2;
        const bump = Math.sin(theta * 12) * 4 + Math.cos(theta * 7) * 2;
        const r = R + bump + 6;
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (i === 0) this.ctx.moveTo(px, py);
        else this.ctx.lineTo(px, py);
      }
      this.ctx.closePath();
      this.ctx.fillStyle = '#4c2e17';
      this.ctx.fill();

      this.ctx.strokeStyle = '#321d0e';
      this.ctx.lineWidth = 4;
      this.ctx.stroke();

      this.ctx.beginPath();
      for (let i = 0; i <= barkPoints; i++) {
        const theta = (i / barkPoints) * Math.PI * 2;
        const bump = Math.sin(theta * 12) * 3 + Math.cos(theta * 7) * 1.5;
        const r = R + bump;
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (i === 0) this.ctx.moveTo(px, py);
        else this.ctx.lineTo(px, py);
      }
      this.ctx.closePath();
      
      const grad = this.ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
      grad.addColorStop(0, '#ebd8b0');
      grad.addColorStop(0.85, '#dcb888');
      grad.addColorStop(1, '#bfa076');
      this.ctx.fillStyle = grad;
      this.ctx.fill();

      this.ctx.lineWidth = 1.8;
      const numRings = 7;
      for (let ring = 1; ring < numRings; ring++) {
        const baseRadius = R * (ring / numRings);
        this.ctx.beginPath();
        const steps = 60;
        for (let j = 0; j <= steps; j++) {
          const theta = (j / steps) * Math.PI * 2;
          const wave = Math.sin(theta * 5) * 1.5 + Math.cos(theta * 3) * 0.8;
          const r = baseRadius + wave;
          const px = cx + Math.cos(theta) * r;
          const py = cy + Math.sin(theta) * r;
          if (j === 0) this.ctx.moveTo(px, py);
          else this.ctx.lineTo(px, py);
        }
        // Soft tan / light brown ring color
        this.ctx.strokeStyle = 'rgba(120, 85, 50, 0.18)';
        this.ctx.stroke();
      }

      // 5. Draw wood radial splits / cracks (light details)
      this.ctx.strokeStyle = 'rgba(90, 60, 30, 0.12)';
      this.ctx.lineWidth = 1.2;
      const crackAngles = [0.3, 1.5, 2.7, 3.9, 5.1];
      crackAngles.forEach(angle => {
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy);
        const steps = 15;
        // Wavy split line outward
        for (let j = 1; j <= steps; j++) {
          const ratio = j / steps;
          const r = R * 0.9 * ratio;
          const a = angle + Math.sin(ratio * 8) * 0.05;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          this.ctx.lineTo(px, py);
        }
        this.ctx.stroke();
      });

      // 6. Draw the 3 random shurikens embedded on the wood
      if (this.shurikens && this.shurikens.length > 0) {
        this.shurikens.forEach(s => {
          this.drawShuriken(this.ctx, s.x, s.y, s.size, s.rotation);
        });
      }
    }
  },

  drawShuriken(ctx, x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;

    // Draw the 4 points of the shuriken with 3D bevel shading
    const blades = 4;
    for (let i = 0; i < blades; i++) {
      const angleBase = (i * Math.PI) / 2;
      const angleMid = angleBase + Math.PI / 8;

      // Left facet: Center -> Tip -> Inner corner -> Center (light steel)
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angleBase) * size, Math.sin(angleBase) * size);
      ctx.lineTo(Math.cos(angleMid) * size * 0.38, Math.sin(angleMid) * size * 0.38);
      ctx.closePath();
      ctx.fillStyle = '#cbd5e1'; // Light metal
      ctx.fill();

      // Right facet: Center -> Inner corner -> Next Tip -> Center (dark steel)
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angleBase + Math.PI / 4) * size * 0.32, Math.sin(angleBase + Math.PI / 4) * size * 0.32);
      ctx.lineTo(Math.cos(angleBase + Math.PI / 2) * size, Math.sin(angleBase + Math.PI / 2) * size);
      ctx.closePath();
      ctx.fillStyle = '#64748b'; // Dark metal
      ctx.fill();
    }

    // Disable shadow for inner detailing
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Central metallic ring
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Center hole
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    ctx.restore();
  },

  bindEvents() {
    this.btnStart.addEventListener('click',     () => { synth.playClick(); this.startCountdown(); });
    this.btnTryAgain.addEventListener('click',  () => { synth.playClick(); this.startCountdown(); });
    this.btnShare.addEventListener('click',     () => { synth.playClick(); this.shareScore(); });

    this.btnOpenLeaderboard.addEventListener('click',   () => { synth.playClick(); this.openDrawer(this.drawerLeaderboard);  this.populateFullLeaderboard(); });
    this.btnCloseLeaderboard.addEventListener('click',  () => { synth.playClick(); this.closeDrawer(this.drawerLeaderboard); });
    this.btnOpenAchievements.addEventListener('click',  () => { synth.playClick(); this.openDrawer(this.drawerAchievements); this.populateAchievementsUI(); });
    this.btnCloseAchievements.addEventListener('click', () => { synth.playClick(); this.closeDrawer(this.drawerAchievements); });

    this.btnSoundToggle.addEventListener('click', () => { synth.toggle(); synth.playClick(); this.updateSoundButtonUI(); });

    if (this.btnThemeToggle) {
      this.btnThemeToggle.addEventListener('click', () => {
        synth.playClick();
        const nextTheme = this.theme === 'normal' ? 'naruto' : 'normal';
        
        const overlay = document.getElementById('theme-transition-overlay');
        if (overlay) {
          // Start fire sparks + show overlay
          fireSparks.start();
          overlay.classList.add('active');

          // Sound effect immediately
          if (nextTheme === 'naruto') {
            synth.playKunaiWhoosh();
          }

          // Swap theme at midpoint (250ms)
          setTimeout(() => {
            this.setTheme(nextTheme, false);
          }, 250);

          // Clean up at 550ms (matches 0.5s CSS animation + buffer)
          setTimeout(() => {
            overlay.classList.remove('active');
            fireSparks.stop();
          }, 550);
        } else {
          this.setTheme(nextTheme, true);
        }
      });
    }

    this.btnBackPortfolio.addEventListener('click', () => {
      synth.playClick();
      document.body.style.opacity = '0';
      document.body.style.transition = 'opacity 0.5s ease';
      setTimeout(() => { window.location.href = '../../'; }, 500);
    });

    // ─── Pointer Events for Drawing ───────────────────────────────────────
    // Use pointer events — they unify mouse, touch, and stylus automatically.
    this.canvas.addEventListener('pointerdown',  (e) => this.handleDrawStart(e));
    this.canvas.addEventListener('pointermove',  (e) => this.handleDrawMove(e));
    this.canvas.addEventListener('pointerup',    (e) => this.handleDrawEnd(e));
    this.canvas.addEventListener('pointercancel',(e) => this.handleDrawEnd(e));

    // Prevent scroll and zoom on canvas touch
    this.canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    this.canvas.addEventListener('touchmove',  (e) => e.preventDefault(), { passive: false });
    this.canvas.addEventListener('touchend',   (e) => e.preventDefault(), { passive: false });
  },

  updateSoundButtonUI() {
    const icon = document.getElementById('sound-icon');
    icon.className = synth.enabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
    this.btnSoundToggle.style.borderColor = synth.enabled ? 'rgba(0,255,136,0.25)' : 'rgba(255,255,255,0.05)';
  },

  loadStats() {
    this.bestScore     = parseInt(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    this.currentStreak = parseInt(localStorage.getItem(STREAK_KEY))     || 0;
    this.hudStreak.textContent    = this.currentStreak;
    this.hudBestScore.textContent = this.bestScore + '%';
    this.populateMiniLeaderboard();
  },

  openDrawer(d)  { d.classList.add('active'); },
  closeDrawer(d) { d.classList.remove('active'); },

  // ── COUNTDOWN ──────────────────────────────
  startCountdown() {
    this.gameState = 'countdown';
    this.screenWelcome.classList.remove('active');
    this.screenResults.classList.remove('active');
    this.screenCountdown.classList.add('active');
    this.drawInstructionText.classList.remove('active');
    this.hideTimerBar();
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    let count = 3;
    const numEl = document.getElementById('countdown-number');
    numEl.textContent = count;
    synth.playTick(440, 0.1);

    clearInterval(this.countdownInterval);
    this.countdownInterval = setInterval(() => {
      count--;
      if (count > 0)        { numEl.textContent = count;   synth.playTick(440, 0.1); }
      else if (count === 0) { numEl.textContent = 'DRAW!'; synth.playTick(880, 0.18); }
      else                  { clearInterval(this.countdownInterval); this.startDrawingSession(); }
    }, 1000);
  },

  startDrawingSession() {
    this.gameState  = 'drawing';
    this.isDrawing  = false;
    this.points     = [];
    this.drawingStartTime = null;
    this.screenCountdown.classList.remove('active');
    this.drawInstructionText.classList.add('active');
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  },

  // ── TIMER BAR ──────────────────────────────
  startDrawTimer() {
    this.clearDrawTimer();
    this.showTimerBar();
    const t0 = performance.now();

    this.drawTimerInterval = setInterval(() => {
      if (this.gameState !== 'drawing' || !this.isDrawing) { this.clearDrawTimer(); return; }
      const elapsed   = (performance.now() - t0) / 1000;
      const remaining = Math.max(0, DRAW_TIME_LIMIT - elapsed);
      this.updateTimerBar(elapsed / DRAW_TIME_LIMIT, remaining);
      if (remaining < 1.0 && (Date.now() - this.lastUrgentBeep) > 450) {
        synth.playUrgentBeep(); this.lastUrgentBeep = Date.now();
      }
      if (elapsed >= DRAW_TIME_LIMIT) { this.clearDrawTimer(); this.handleTimeUp(); }
    }, 50);
  },

  clearDrawTimer() { clearInterval(this.drawTimerInterval); this.drawTimerInterval = null; },

  showTimerBar() {
    const bar = document.getElementById('timer-bar-container');
    if (bar) bar.style.opacity = '1';
  },

  hideTimerBar() {
    const bar = document.getElementById('timer-bar-container');
    if (bar) bar.style.opacity = '0';
    if (this.timerBarFill) {
      this.timerBarFill.style.width = '100%';
      this.timerBarFill.style.background = NEON_GREEN;
    }
  },

  updateTimerBar(ratio, remaining) {
    if (!this.timerBarFill) return;
    this.timerBarFill.style.width = Math.round((1 - ratio) * 100) + '%';
    this.timerBarFill.style.background = remaining > 2 ? NEON_GREEN : remaining > 1 ? '#ffd700' : '#ff1e1e';
  },

  handleTimeUp() {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    synth.stopDrawSound(); synth.playTimeUpSound();
    this.drawingDuration = DRAW_TIME_LIMIT;
    this.drawInstructionText.classList.remove('active');
    this.hideTimerBar();
    this.evaluateCircle(true);
  },

  // ── DRAWING ────────────────────────────────
  handleDrawStart(e) {
    if (this.gameState !== 'drawing') return;
    e.preventDefault();

    // Capture pointer so we get all move events even if finger leaves element (key for mobile)
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ignored */ }

    this.isDrawing    = true;
    this.drawingStartTime = performance.now();
    this.points       = [];
    this.canvasRect   = this.canvas.getBoundingClientRect();
    this.points.push(this.getCoord(e));
    synth.startDrawSound();
    this.startDrawTimer();
  },

  handleDrawMove(e) {
    if (this.gameState !== 'drawing' || !this.isDrawing) return;
    e.preventDefault();
    const coord = this.getCoord(e);
    const last  = this.points[this.points.length - 1];
    // Accept point if moved at least 1px (avoid spam)
    if (last && Math.hypot(coord.x - last.x, coord.y - last.y) < 1) return;
    this.points.push(coord);

    if (this.points.length > 5) {
      const speed = this.calcSpeed();
      const estR  = this.calcEstRadius(coord);
      synth.updateDrawSound(
        Math.min(1, speed / 5),
        Math.min(1, estR / (Math.min(this.canvas.width, this.canvas.height) / 2))
      );
    }
    this.drawLiveTrace();
  },

  handleDrawEnd(e) {
    if (this.gameState !== 'drawing' || !this.isDrawing) return;
    e.preventDefault();
    this.isDrawing = false;
    synth.stopDrawSound();
    this.clearDrawTimer();
    this.hideTimerBar();
    this.drawingDuration = (performance.now() - this.drawingStartTime) / 1000;
    this.evaluateCircle(false);
  },

  getCoord(e) {
    this.canvasRect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width  / this.canvasRect.width;
    const scaleY = this.canvas.height / this.canvasRect.height;
    return {
      x: (e.clientX - this.canvasRect.left) * scaleX,
      y: (e.clientY - this.canvasRect.top)  * scaleY,
      time: performance.now()
    };
  },

  calcSpeed() {
    if (this.points.length < 2) return 0;
    const p1 = this.points[this.points.length - 1];
    const p2 = this.points[this.points.length - 2];
    const dt = p1.time - p2.time;
    return dt > 0 ? Math.hypot(p1.x - p2.x, p1.y - p2.y) / dt : 0;
  },

  calcEstRadius(pt) {
    if (this.points.length < 5) return 0;
    let sx = 0, sy = 0;
    this.points.forEach(p => { sx += p.x; sy += p.y; });
    return Math.hypot(pt.x - sx / this.points.length, pt.y - sy / this.points.length);
  },

  // ── GUIDE DOT (shown before drawing starts) ────
  drawGuideDot() {
    const w = this.canvas.width, h = this.canvas.height;
    const cx = w / 2, cy = h / 2;

    this.guidePulse += 0.04 * this.guidePulseDir;
    if (this.guidePulse > 1) this.guidePulseDir = -1;
    if (this.guidePulse < 0) this.guidePulseDir =  1;
    const p = 0.4 + 0.6 * this.guidePulse;

    const idealR = Math.min(w, h) * 0.36;

    const drawColor = this.theme === 'naruto' ? '#ff7c00' : NEON_GREEN;
    const drawRGB   = this.theme === 'naruto' ? '255,124,0' : '0,255,136';

    // Ideal size ring (dashed)
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, idealR, 0, Math.PI * 2);
    this.ctx.strokeStyle = `rgba(${drawRGB},${0.12 + 0.1 * p})`;
    this.ctx.lineWidth = 1.5;
    this.ctx.setLineDash([6, 8]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Min size ring (red dashed, inner)
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, MIN_VALID_RADIUS, 0, Math.PI * 2);
    this.ctx.strokeStyle = `rgba(255,30,30,${0.15 + 0.08 * p})`;
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([3, 5]);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // "Start Here" pulsing dot on the right of the ideal ring
    const dotX = cx + idealR;
    const dotY = cy;

    // Glow halo
    const glowR = 14 + 6 * p;
    const grad  = this.ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, glowR);
    grad.addColorStop(0, `rgba(${drawRGB},${0.55 * p})`);
    grad.addColorStop(1, `rgba(${drawRGB},0)`);
    this.ctx.beginPath();
    this.ctx.arc(dotX, dotY, glowR, 0, Math.PI * 2);
    this.ctx.fillStyle = grad;
    this.ctx.fill();

    // Solid core dot
    this.ctx.beginPath();
    this.ctx.arc(dotX, dotY, 7, 0, Math.PI * 2);
    this.ctx.fillStyle   = drawColor;
    this.ctx.shadowBlur  = 12;
    this.ctx.shadowColor = drawColor;
    this.ctx.fill();
    this.ctx.shadowBlur  = 0;

    // Label
    this.ctx.fillStyle  = `rgba(255,255,255,${0.25 + 0.35 * p})`;
    this.ctx.font       = `bold 11px Poppins, sans-serif`;
    this.ctx.textAlign  = 'center';
    this.ctx.fillText('START HERE →', dotX - 8, dotY - 20);

    // Centre cross
    this.ctx.strokeStyle = `rgba(${drawRGB},${0.1 + 0.06 * p})`;
    this.ctx.lineWidth   = 1;
    this.ctx.beginPath(); this.ctx.moveTo(cx - 12, cy); this.ctx.lineTo(cx + 12, cy); this.ctx.stroke();
    this.ctx.beginPath(); this.ctx.moveTo(cx, cy - 12); this.ctx.lineTo(cx, cy + 12); this.ctx.stroke();
  },

  // ── LIVE TRACE ──────────────────────────────
  drawLiveTrace() {
    this.drawCanvasBg();
    if (this.points.length < 2) return;

    const drawColor = this.theme === 'naruto' ? '#ff7c00' : NEON_GREEN;
    const drawRGB   = this.theme === 'naruto' ? '255,124,0' : '0,255,136';

    // Subtle background tint on canvas while drawing
    this.ctx.fillStyle = `rgba(${drawRGB},0.015)`;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.beginPath();
    this.ctx.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length - 1; i++) {
      const xc = (this.points[i].x + this.points[i+1].x) / 2;
      const yc = (this.points[i].y + this.points[i+1].y) / 2;
      this.ctx.quadraticCurveTo(this.points[i].x, this.points[i].y, xc, yc);
    }
    // Last point
    const last = this.points[this.points.length - 1];
    this.ctx.lineTo(last.x, last.y);

    this.ctx.strokeStyle = drawColor;
    this.ctx.lineWidth   = 4;
    this.ctx.lineCap     = 'round';
    this.ctx.lineJoin    = 'round';
    this.ctx.shadowBlur  = 14;
    this.ctx.shadowColor = drawColor;
    this.ctx.stroke();
    this.ctx.shadowBlur  = 0;
  },

  // ── EVALUATION MATH ────────────────────────
  evaluateCircle(timedOut = false) {
    this.drawInstructionText.classList.remove('active');

    if (this.points.length < 12) {
      const msg = timedOut
        ? "⏱️ Too slow — you didn't draw enough points. Try again!"
        : "Draw more! Hold and trace a full circle.";
      this.showFeedbackError(msg);
      return;
    }

    // Centroid
    let sx = 0, sy = 0;
    this.points.forEach(p => { sx += p.x; sy += p.y; });
    const cx = sx / this.points.length;
    const cy = sy / this.points.length;

    // Radii
    const distances = this.points.map(p => Math.hypot(p.x - cx, p.y - cy));
    const avgRadius = distances.reduce((a, b) => a + b, 0) / distances.length;

    // Minimum size check
    if (avgRadius < MIN_VALID_RADIUS) {
      this.showFeedbackError(`Circle too small! Draw bigger (min radius ≈${MIN_VALID_RADIUS}px).`);
      return;
    }

    // Coefficient of Variation (lower = better)
    const variance = distances.reduce((s, d) => s + (d - avgRadius) ** 2, 0) / distances.length;
    const stdDev   = Math.sqrt(variance);
    const cv       = stdDev / avgRadius;

    // Angular coverage (36 sectors of 10°)
    const sectors = new Array(36).fill(false);
    this.points.forEach(p => {
      let a = Math.atan2(p.y - cy, p.x - cx);
      if (a < 0) a += 2 * Math.PI;
      sectors[Math.floor((a / (2 * Math.PI)) * 36) % 36] = true;
    });
    const angularCoverage = sectors.filter(Boolean).length / 36;

    // Closure
    const closureDist  = Math.hypot(
      this.points[this.points.length - 1].x - this.points[0].x,
      this.points[this.points.length - 1].y - this.points[0].y
    );
    const closureRatio = closureDist / avgRadius;

    // ── GENEROUS SCORING FORMULA ──────────────────
    // cv=0.00 → 100%, cv=0.08 → ~78%, cv=0.12 → ~65%, cv=0.20 → ~44%, cv≥0.4 → 0%
    let baseScore = 0;
    if (cv < 0.4) {
      baseScore = 100 * Math.pow(1 - cv / 0.4, 1.15);
    }

    // Penalties (softened)
    let feedback;
    if (angularCoverage < 0.72) {
      // Only partial arc drawn — heavy penalty
      baseScore *= Math.pow(angularCoverage / 0.72, 2.0);
      feedback   = 'Not a full circle! Trace all the way around.';
    } else if (angularCoverage < 0.85) {
      // Minor gap — light penalty
      baseScore *= 0.85 + 0.15 * ((angularCoverage - 0.72) / 0.13);
      feedback   = 'Almost there — try to close the loop fully!';
    } else if (closureRatio > 0.5) {
      // Start and end too far apart
      const pen = Math.min(0.3, (closureRatio - 0.4) * 0.6);
      baseScore *= (1 - pen);
      feedback   = 'Connect your start and end points better!';
    } else {
      feedback = this.getEncouragement(baseScore);
    }

    // Time penalty if timed out
    if (timedOut) {
      baseScore *= 0.9;
      feedback   = '⏱️ Timed out! Score reduced 10%.';
    }

    const finalScore = Math.max(0, Math.min(100, Math.round(baseScore)));

    this.lastEvaluation = {
      score: finalScore, centerX: cx, centerY: cy,
      avgRadius, coefOfVariation: cv,
      angularCoverage, closureDist, feedback, timedOut
    };

    // ── ALWAYS SAVE TO LEADERBOARD ──────────────
    this.saveGameResult(finalScore);

    this.showResultsScreen();
  },

  showFeedbackError(msg) {
    // Even failed draws are recorded (score 0)
    this.gameState = 'result';
    this.lastEvaluation = null;

    document.getElementById('result-percent').textContent  = '0%';
    document.getElementById('result-rank').textContent     = 'FAILED';
    document.getElementById('result-rank').style.color     = '#a1a1aa';
    document.getElementById('result-feedback').textContent = msg;
    document.getElementById('stat-time').textContent       = '--';
    document.getElementById('stat-radius').textContent     = '--';
    document.getElementById('stat-deviation').textContent  = '--';
    document.getElementById('stat-coverage').textContent   = '0%';
    document.getElementById('score-fill-circle').style.strokeDashoffset = 283;
    document.getElementById('score-fill-circle').style.stroke = '#a1a1aa';

    synth.playResultSound(0);
    this.screenResults.classList.add('active');
  },

  getEncouragement(score) {
    if (score >= 98) return ['Perfection! You are a God-tier artist!', 'Flawless geometric precision!'][Math.floor(Math.random()*2)];
    if (score >= 90) return 'Hokage-level circle! 🔥';
    if (score >= 80) return 'Sannin-worthy stroke! Impressive!';
    if (score >= 70) return 'Elite Ninja precision! Well drawn!';
    if (score >= 50) return 'Good shape — keep training, Ninja!';
    return 'A Genin must practice more.';
  },

  // ── RESULTS SCREEN ─────────────────────────
  showResultsScreen() {
    this.gameState = 'result';
    const ev   = this.lastEvaluation;
    if (!ev) return;
    const tier = getTier(ev.score);

    document.getElementById('result-rank').textContent     = `${tier.label} ${tier.emoji}`;
    document.getElementById('result-rank').style.color     = tier.color;
    document.getElementById('result-feedback').textContent = ev.feedback;
    document.getElementById('stat-time').textContent       = this.drawingDuration.toFixed(2) + 's';
    document.getElementById('stat-radius').textContent     = Math.round(ev.avgRadius) + 'px';
    document.getElementById('stat-deviation').textContent  = (ev.coefOfVariation * 100).toFixed(1) + '%';
    document.getElementById('stat-coverage').textContent   = Math.round(ev.angularCoverage * 100) + '%';

    this.animateScoreWheel(ev.score, tier);
    this.checkAchievements(ev.score, this.drawingDuration);
    this.checkDailyChallenge(ev.score, ev.avgRadius);

    // Confetti for scores ≥ 90
    if (ev.score >= 90) {
      setTimeout(() => this.confetti.spawnBlast(ev.centerX, ev.centerY), 300);
    }

    this.screenResults.classList.add('active');

    // Refresh mini-leaderboard so user sees the update immediately
    this.populateMiniLeaderboard();
  },

  animateScoreWheel(target, tier) {
    const pEl  = document.getElementById('result-percent');
    const fill = document.getElementById('score-fill-circle');
    fill.style.stroke = tier.color;
    synth.playResultSound(target);

    let cur = 0;
    const dur = 1200, t0 = performance.now();
    const step = (now) => {
      const prog = Math.min(1, (now - t0) / dur);
      cur = Math.round(prog * target);
      pEl.textContent = cur + '%';
      fill.style.strokeDashoffset = 283 * (1 - cur / 100);
      if (prog < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  drawResultSummary() {
    this.drawCanvasBg();
    const ev = this.lastEvaluation;
    if (!ev) return;

    const drawColor = this.theme === 'naruto' ? '#ff7c00' : NEON_GREEN;
    const drawRGB   = this.theme === 'naruto' ? '255,124,0' : '0,255,136';

    // Canvas tint overlay on result
    this.ctx.fillStyle = `rgba(${drawRGB},0.025)`;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Original drawing (dimmed)
    if (this.points.length > 1) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.points[0].x, this.points[0].y);
      for (let i = 1; i < this.points.length - 1; i++) {
        const xc = (this.points[i].x + this.points[i+1].x) / 2;
        const yc = (this.points[i].y + this.points[i+1].y) / 2;
        this.ctx.quadraticCurveTo(this.points[i].x, this.points[i].y, xc, yc);
      }
      this.ctx.strokeStyle = `rgba(${drawRGB},0.35)`;
      this.ctx.lineWidth   = 3;
      this.ctx.lineCap     = 'round';
      this.ctx.stroke();
    }

    // Perfect circle overlay (dashed, tier colour)
    const tier = getTier(ev.score);
    this.ctx.beginPath();
    this.ctx.arc(ev.centerX, ev.centerY, ev.avgRadius, 0, Math.PI * 2);
    this.ctx.strokeStyle = tier.color;
    this.ctx.lineWidth   = 2;
    this.ctx.setLineDash([5, 5]);
    this.ctx.shadowBlur  = 12;
    this.ctx.shadowColor = tier.color;
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    this.ctx.shadowBlur  = 0;

    // Centre dot
    this.ctx.beginPath();
    this.ctx.arc(ev.centerX, ev.centerY, 5, 0, Math.PI * 2);
    this.ctx.fillStyle   = drawColor;
    this.ctx.shadowBlur  = 8;
    this.ctx.shadowColor = drawColor;
    this.ctx.fill();
    this.ctx.shadowBlur  = 0;
  },

  // ── PERSISTENCE ────────────────────────────
  saveGameResult(score) {
    // Update best score
    if (score > this.bestScore) {
      this.bestScore = score;
      localStorage.setItem(BEST_SCORE_KEY, score);
      this.hudBestScore.textContent = score + '%';
    }

    // Streak: consecutive scores ≥ 70 builds streak
    if (score >= 70) this.currentStreak++;
    else             this.currentStreak = 0;
    localStorage.setItem(STREAK_KEY, this.currentStreak);
    this.hudStreak.textContent = this.currentStreak;

    // Always push to leaderboard (even 0 from failed draws isn't called here)
    this.addToLeaderboard(score);
    // populateMiniLeaderboard is called in showResultsScreen after this
  },

  addToLeaderboard(score) {
    let board = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    const tier = getTier(score);
    const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
    board.push({
      score, tier: tier.label, tiercss: tier.css,
      time:  this.drawingDuration.toFixed(2) + 's',
      date,  timestamp: Date.now(),
      theme: this.theme
    });
    board.sort((a, b) => b.score - a.score || parseFloat(a.time) - parseFloat(b.time));
    board = board.slice(0, 100);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board));
  },

  populateMiniLeaderboard() {
    const rankingEl = document.getElementById('ranking-list');
    const recentEl  = document.getElementById('recent-list');
    const board     = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];

    // 1. Render Top 3 All-Time (Ranking Section)
    if (rankingEl) {
      rankingEl.innerHTML = '';
      const top3 = board.slice(0, 3);
      for (let i = 0; i < 3; i++) {
        const li = document.createElement('li');
        if (top3[i]) {
          const t = getTier(top3[i].score);
          const iconClass = top3[i].theme === 'naruto' ? 'fa-mask' : 'fa-pencil';
          li.innerHTML = `
            <span class="rank-pos" style="color:${i===0?'#ffd700':i===1?'#c0c0c0':'#cd7f32'}">${i+1}.</span>
            <span class="rank-name" style="color:${t.color}">
              <i class="fa-solid ${iconClass} rank-theme-icon"></i> ${t.label} ${t.emoji}
            </span>
            <span class="rank-score" style="color:${t.color}">${top3[i].score}%</span>`;
        } else {
          li.innerHTML = `<span class="rank-pos">${i+1}.</span><span class="rank-name">—</span><span class="rank-score">—</span>`;
        }
        rankingEl.appendChild(li);
      }
    }

    // 2. Render Recent 10 Attempts (Recent Records Section)
    if (recentEl) {
      recentEl.innerHTML = '';
      const recentAttempts = [...board].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
      if (recentAttempts.length === 0) {
        const li = document.createElement('li');
        li.style.justifyContent = 'center';
        li.innerHTML = `<span class="rank-name" style="color:#666">No records yet</span>`;
        recentEl.appendChild(li);
      } else {
        recentAttempts.forEach((entry, idx) => {
          const li = document.createElement('li');
          const t = getTier(entry.score);
          const iconClass = entry.theme === 'naruto' ? 'fa-mask' : 'fa-pencil';
          li.innerHTML = `
            <span class="rank-pos" style="color:#71717a">${idx+1}.</span>
            <span class="rank-name" style="color:${t.color}">
              <i class="fa-solid ${iconClass} rank-theme-icon"></i> ${t.label} ${t.emoji}
            </span>
            <span class="rank-score" style="color:${t.color}">${entry.score}%</span>`;
          recentEl.appendChild(li);
        });
      }
    }
  },

  populateFullLeaderboard() {
    const body  = document.getElementById('full-leaderboard-body');
    const empty = document.getElementById('leaderboard-empty');
    const board = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    body.innerHTML = '';

    if (!board.length) { empty.style.display = 'block'; return; }
    empty.style.display = 'none';

    // Mark last 10 attempts
    const sorted10 = [...board].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
    const recentTs  = new Set(sorted10.map(e => e.timestamp));

    board.forEach((entry, i) => {
      const tr   = document.createElement('tr');
      const tier = getTier(entry.score);
      const isRecent = recentTs.has(entry.timestamp);

      let rankText = i + 1;
      if (i === 0) rankText = '🏆';
      else if (i === 1) rankText = '🥈';
      else if (i === 2) rankText = '🥉';

      const iconClass = entry.theme === 'naruto' ? 'fa-mask' : 'fa-pencil';

      tr.innerHTML = `
        <td>${rankText}</td>
        <td><i class="fa-solid ${iconClass}" style="margin-right: 6px; opacity: 0.6;"></i> Circle Artist</td>
        <td style="color:${tier.color};font-weight:700">${entry.score}%</td>
        <td><span class="tier-badge" style="background:${tier.color}22;color:${tier.color};border-color:${tier.color}44">${tier.label} ${tier.emoji}</span></td>
        <td>${entry.time}</td>
        <td style="color:#a1a1aa;font-size:10px">${entry.date}</td>
      `;

      if (isRecent) {
        tr.style.background = `${tier.color}0d`;
        tr.style.borderLeft = `3px solid ${tier.color}`;
        tr.title = '● Recent attempt';
      }
      body.appendChild(tr);
    });
  },

  // ── ACHIEVEMENTS ───────────────────────────
  checkAchievements(score, duration) {
    const u = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY)) || {};
    const unlock = id => { if (!u[id]) u[id] = true; };

    if (score > 0)                           unlock('ach_first_circle');
    if (score >= 50)                         unlock('ach_ninja');
    if (score >= 70)                         unlock('ach_elite');
    if (score >= 80)                         unlock('ach_sannin');
    if (score >= 90)                         unlock('ach_hokage');
    if (score >= 98)                         unlock('ach_god_tier');
    if (score >= 75 && duration <= 1.5)      unlock('ach_speedster');
    if (this.currentStreak >= 5)             unlock('ach_streak_5');
    if (this.currentStreak >= 10)            unlock('ach_streak_10');

    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(u));
  },

  populateAchievementsUI() {
    const list = document.getElementById('achievements-list');
    const u    = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY)) || {};
    list.innerHTML = '';
    ACHIEVEMENT_DEFS.forEach(def => {
      const card = document.createElement('div');
      card.className = `achievement-card ${u[def.id] ? 'unlocked' : ''} ${def.master ? 'master-level' : ''}`;
      card.innerHTML = `
        <div class="badge-icon"><i class="fa-solid ${def.icon}"></i></div>
        <div class="badge-info">
          <span class="badge-title">${def.title}</span>
          <span class="badge-desc">${def.desc}</span>
        </div>`;
      list.appendChild(card);
    });
  },

  // ── DAILY CHALLENGE ────────────────────────
  initDailyChallenge() {
    const today = new Date().toDateString();
    let saved   = JSON.parse(localStorage.getItem(DAILY_CHALLENGE_KEY));
    if (!saved || saved.date !== today) {
      const opts = [
        { type: 'size_small',   desc: 'Draw a SMALL circle (radius 40–80px)' },
        { type: 'size_medium',  desc: 'Draw a MEDIUM circle (radius 80–140px)' },
        { type: 'size_large',   desc: 'Draw a LARGE circle (radius 140–200px)' },
        { type: 'score_elite',  desc: 'Reach Elite Ninja tier today (70%–79%)' },
        { type: 'score_hokage', desc: 'Reach Hokage tier today (90%+)' },
      ];
      saved = { date: today, challenge: opts[Math.floor(Math.random() * opts.length)], completed: false };
      localStorage.setItem(DAILY_CHALLENGE_KEY, JSON.stringify(saved));
    }
    this.dailyChallenge = saved;
    document.getElementById('daily-challenge-desc').textContent = saved.challenge.desc;
    const el = document.getElementById('daily-challenge-status');
    el.textContent = saved.completed ? 'COMPLETED' : 'PENDING';
    el.className   = 'daily-status ' + (saved.completed ? 'completed' : 'pending');
  },

  checkDailyChallenge(score, radius) {
    if (!this.dailyChallenge || this.dailyChallenge.completed) return;
    const t  = this.dailyChallenge.challenge.type;
    let ok   = false;
    if (score >= 55) {
      if (t === 'size_small'  && radius >= 40  && radius <= 80)  ok = true;
      if (t === 'size_medium' && radius >= 80  && radius <= 140) ok = true;
      if (t === 'size_large'  && radius >= 140 && radius <= 200) ok = true;
    }
    if (t === 'score_elite'  && score >= 70 && score < 80) ok = true;
    if (t === 'score_hokage' && score >= 90)                ok = true;

    if (ok) {
      this.dailyChallenge.completed = true;
      localStorage.setItem(DAILY_CHALLENGE_KEY, JSON.stringify(this.dailyChallenge));
      const el = document.getElementById('daily-challenge-status');
      el.textContent = 'COMPLETED'; el.className = 'daily-status completed';
      const u = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY)) || {};
      u['ach_daily_completed'] = true;
      localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(u));
      synth.playTick(587.33, 0.15);
      setTimeout(() => synth.playTick(880, 0.2), 160);
    }
  },

  // ── SHARE ──────────────────────────────────
  shareScore() {
    const score = this.lastEvaluation ? this.lastEvaluation.score : 0;
    const tier  = getTier(score);
    const text  = `I scored ${score}% on Perfect Circle Challenge — reached ${tier.label} ${tier.emoji}! Can you beat me? #PerfectCircle`;
    if (navigator.share) {
      navigator.share({ title: 'Perfect Circle Challenge', text, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        const sp = this.btnShare.querySelector('span');
        const old = sp.textContent; sp.textContent = 'COPIED!';
        setTimeout(() => { sp.textContent = old; }, 2000);
      });
    }
  },

  // ── MAIN LOOP ──────────────────────────────
  loop() {
    this.bgParticles.tick();

    if (this.gameState === 'drawing' && !this.isDrawing) {
      this.drawCanvasBg();
      this.drawGuideDot();
    }

    if (this.gameState === 'result') {
      this.drawResultSummary();
      this.confetti.updateAndDraw(this.ctx);
    }

    requestAnimationFrame(() => this.loop());
  }
};

window.addEventListener('DOMContentLoaded', () => Game.init());
