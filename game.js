(() => {
  'use strict';

  /* =========================================================================
   *  BALLS? — MILESTONE 1 CONFIGURATION
   *  Tweak any physics, slow-mo, Juice, spawn, or visual-feel values here.
   * ========================================================================= */
  const CONFIG = {
    // --- Arena & Player Ball ---
    ARENA_PADDING: 10,             // px inset from canvas edge to neon arena rails
    BALL_RADIUS: 13.5,             // logical px radius of player ball
    GRAVITY: 1480,                 // px/s² downward acceleration
    AIR_DRAG: 0.22,                // gentle velocity damping per second in air
    WALL_BOUNCE: 0.84,             // restitution on left/right walls & ceiling
    FLOOR_BOUNCE: 0.62,            // restitution on the floor
    FLOOR_FRICTION: 3.4,           // horizontal damping per second while grounded
    GROUNDED_VY_THRESHOLD: 85,     // px/s below which floor bounce settles to rest
    MAX_BALL_SPEED: 1550,          // px/s safety clamp
    MIN_TARGET_BOUNCE_SPEED: 460,  // minimum outward kick after shattering a target
    TARGET_BOUNCE: 0.96,           // restitution when bouncing off standard/gold targets

    // --- Slingshot Controls ---
    MIN_DRAG_DISTANCE: 16,         // px deadzone before launch activates
    MAX_DRAG_DISTANCE: 135,        // px drag distance mapped to 100% power
    MIN_LAUNCH_SPEED: 460,         // px/s launch speed at deadzone edge
    MAX_LAUNCH_SPEED: 1280,        // px/s launch speed at full pull
    TRAJECTORY_DOTS: 16,           // number of dotted preview points
    TRAJECTORY_STEP_SEC: 0.036,    // simulated seconds between preview dots
    TRAJECTORY_MAX_BOUNCES: 1,     // wall/ceiling reflections previewed

    // --- Bullet-Time & Juice Meter ---
    SLOW_MO_SCALE: 0.18,           // time scale while aiming (0.18 = 18% speed)
    SLOW_MO_BLEND_SPEED: 18,       // unscaled blend speed into/out of slow-mo
    JUICE_MAX: 100,                // maximum Juice capacity
    JUICE_START: 100,              // starting Juice on run begin
    JUICE_MIN_TO_AIM: 6,           // minimum Juice required to initiate slow-mo
    JUICE_DRAIN_PER_SEC_AIM: 34,   // Juice drained per real second while dragging
    JUICE_LAUNCH_COST: 10,         // Juice burst spent on releasing a shot (scales w/ power)
    JUICE_REFILL_FLOOR_PER_SEC: 46,// Juice refilled per real second while on floor
    JUICE_REFILL_STANDARD: 30,     // Juice gained on shattering a standard target
    JUICE_REFILL_GOLD: 48,         // Juice gained on shattering a gold target

    // --- Target Sizes & Forgiving Hitboxes ---
    STANDARD_RADIUS_MIN: 19,       // px visual radius range for normal targets
    STANDARD_RADIUS_MAX: 24,
    GOLD_RADIUS: 18,               // px visual radius for high-value gold targets
    HAZARD_RADIUS: 17,             // px visual radius for red hazard targets
    STANDARD_HITBOX_SCALE: 1.04,   // slightly generous hitbox for normal targets
    GOLD_HITBOX_SCALE: 1.08,       // extra generous hitbox for gold targets
    HAZARD_HITBOX_SCALE: 0.74,     // smaller, forgiving hitbox for red hazards

    // --- Scoring & Coins ---
    STANDARD_POINTS: 10,           // base score per standard target (× combo)
    STANDARD_COINS: 1,             // coins per standard target
    GOLD_POINTS: 30,               // base score per gold target (× combo)
    GOLD_COINS: 5,                 // coins per gold target

    // --- Spawning & Difficulty Pacing ---
    INITIAL_TARGET_COUNT: 6,       // active targets at run start
    MIN_ACTIVE_TARGETS: 5,         // floor population
    MAX_ACTIVE_TARGETS: 10,        // ceiling population
    SPAWN_INTERVAL_BASE: 1.15,     // seconds between spawn attempts early on
    SPAWN_INTERVAL_MIN: 0.55,      // fastest spawn interval at high scores
    SPAWN_GRACE_SEC: 0.5,          // materialize animation before target is lethal/active
    GOLD_CHANCE: 0.14,             // chance a newly spawned target is gold
    HAZARD_CHANCE_BASE: 0.14,      // starting hazard probability
    HAZARD_CHANCE_MAX: 0.28,       // maximum hazard probability at high scores
    MAX_HAZARDS_BASE: 2,           // max concurrent hazards early on
    MAX_HAZARDS_CAP: 4,            // max concurrent hazards at high scores
    MIN_SPAWN_PLAYER_DIST: 82,     // minimum distance from player ball when spawning
    MIN_SPAWN_TARGET_DIST: 24,     // minimum gap between target edges when spawning
    HAZARD_LIFETIME_SEC: 13.5,     // hazards cycle out gently so board stays fair
    GOLD_LIFETIME_SEC: 9.5,        // gold targets expire if ignored

    // --- Collision Sub-Stepping ---
    MAX_FRAME_DT: 0.05,            // unscaled dt cap (seconds)
    SUBSTEP_DIST_FACTOR: 0.25,     // max movement per substep as fraction of ball radius
    MIN_SUBSTEPS: 2,
    MAX_SUBSTEPS: 26,

    // --- Juice / Game Feel ---
    HITSTOP_STANDARD_SEC: 0.036,   // freeze frame on normal hit
    HITSTOP_GOLD_SEC: 0.06,        // freeze frame on gold hit
    HITSTOP_DEATH_SEC: 0.22,       // freeze frame before death shatter plays out
    DEATH_OVERLAY_DELAY_SEC: 0.62, // unscaled delay before showing Game Over card
    SHAKE_DECAY: 28,               // screen shake decay speed
    TRAIL_MAX_POINTS: 20,          // motion ribbon points behind player ball
    MAX_PARTICLES: 140,            // cap for smooth 60fps on mobile

    // --- Storage ---
    STORAGE_KEY: 'balls_game_m1_save_v1',
  };

  /* =========================================================================
   *  DOM REFERENCES
   * ========================================================================= */
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const canvasWrap = document.getElementById('canvasWrap');
  const slowMoVignette = document.getElementById('slowMoVignette');
  const aimHint = document.getElementById('aimHint');

  const scoreValueEl = document.getElementById('scoreValue');
  const coinsValueEl = document.getElementById('coinsValue');
  const comboBadgeEl = document.getElementById('comboBadge');
  const comboValueEl = document.getElementById('comboValue');
  const juiceTrackEl = document.getElementById('juiceTrack');
  const juiceFillEl = document.getElementById('juiceFill');
  const muteBtn = document.getElementById('muteBtn');
  const iconSoundOn = document.getElementById('iconSoundOn');
  const iconSoundOff = document.getElementById('iconSoundOff');

  const startOverlay = document.getElementById('startOverlay');
  const startBestValueEl = document.getElementById('startBestValue');
  const startCoinsValueEl = document.getElementById('startCoinsValue');
  const playBtn = document.getElementById('playBtn');

  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const newBestBadgeEl = document.getElementById('newBestBadge');
  const finalScoreValueEl = document.getElementById('finalScoreValue');
  const finalBestValueEl = document.getElementById('finalBestValue');
  const finalComboValueEl = document.getElementById('finalComboValue');
  const finalRunCoinsValueEl = document.getElementById('finalRunCoinsValue');
  const finalTotalCoinsValueEl = document.getElementById('finalTotalCoinsValue');
  const retryBtn = document.getElementById('retryBtn');

  /* =========================================================================
   *  PERSISTENCE (localStorage safely guarded)
   * ========================================================================= */
  function loadSave() {
    const fallback = { bestScore: 0, coins: 0, muted: false };
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        bestScore: Number.isFinite(parsed.bestScore) ? Math.max(0, Math.floor(parsed.bestScore)) : 0,
        coins: Number.isFinite(parsed.coins) ? Math.max(0, Math.floor(parsed.coins)) : 0,
        muted: Boolean(parsed.muted),
      };
    } catch (_) {
      return fallback;
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(
        CONFIG.STORAGE_KEY,
        JSON.stringify({
          bestScore: save.bestScore,
          coins: save.coins,
          muted: save.muted,
        })
      );
    } catch (_) {
      // Storage unavailable (private mode / quota) — continue cleanly.
    }
  }

  const save = loadSave();

  /* =========================================================================
   *  PROCEDURAL WEB AUDIO + SAFE HAPTICS
   * ========================================================================= */
  const Sound = (() => {
    let audioCtx = null;

    function unlock() {
      if (save.muted) return;
      try {
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          audioCtx = new AC();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
      } catch (_) {}
    }

    function ready() {
      return !save.muted && audioCtx && audioCtx.state === 'running';
    }

    function tone(type, startFreq, endFreq, duration, gainPeak, delay = 0) {
      if (!ready()) return;
      try {
        const now = audioCtx.currentTime + delay;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(startFreq, now);
        if (endFreq !== startFreq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    }

    function noiseBurst(duration, gainPeak, cutoffFreq) {
      if (!ready()) return;
      try {
        const sampleCount = Math.floor(audioCtx.sampleRate * duration);
        const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
        }
        const src = audioCtx.createBufferSource();
        src.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoffFreq, audioCtx.currentTime);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(gainPeak, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
      } catch (_) {}
    }

    // Pentatonic semitone steps for rising combo chimes
    const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

    return {
      unlock,
      aimStart() {
        tone('sine', 240, 140, 0.09, 0.055);
      },
      launch(power) {
        const p = 0.6 + power * 0.6;
        tone('triangle', 170 * p, 520 * p, 0.14, 0.11);
        noiseBurst(0.08, 0.045 * power, 1600);
      },
      wallBounce(intensity) {
        const v = Math.min(1, Math.max(0.12, intensity));
        tone('sine', 135 + v * 90, 58, 0.075, 0.08 * v);
      },
      floorBounce(intensity) {
        const v = Math.min(1, Math.max(0.12, intensity));
        tone('triangle', 100 + v * 50, 44, 0.09, 0.07 * v);
      },
      hitStandard(combo) {
        const step = PENTATONIC[Math.min(combo - 1, PENTATONIC.length - 1)];
        const base = 360 * Math.pow(2, step / 12);
        tone('triangle', base, base * 1.48, 0.13, 0.13);
        tone('sine', base * 2, base * 2.04, 0.1, 0.055, 0.015);
        noiseBurst(0.06, 0.045, 2800);
      },
      hitGold(combo) {
        const step = PENTATONIC[Math.min(combo - 1, PENTATONIC.length - 1)];
        const base = 440 * Math.pow(2, step / 12);
        tone('sine', base, base * 1.02, 0.18, 0.12, 0);
        tone('triangle', base * 1.25, base * 1.28, 0.2, 0.1, 0.045);
        tone('sine', base * 1.5, base * 1.55, 0.24, 0.11, 0.09);
        tone('sine', base * 2, base * 2.1, 0.28, 0.09, 0.14);
      },
      hitHazard() {
        tone('sawtooth', 160, 38, 0.36, 0.15);
        tone('square', 92, 32, 0.32, 0.11, 0.02);
        noiseBurst(0.28, 0.12, 900);
      },
      juiceEmpty() {
        tone('square', 190, 120, 0.08, 0.05);
      },
      uiClick() {
        tone('sine', 520, 680, 0.055, 0.065);
      },
    };
  })();

  function vibrate(pattern) {
    if (save.muted) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  /* =========================================================================
   *  MATH & GEOMETRY HELPERS
   * ========================================================================= */
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function getPolygonVertices(x, y, radius, angle, sides) {
    const verts = [];
    const offset = sides === 4 ? Math.PI * 0.25 : -Math.PI * 0.5;
    for (let i = 0; i < sides; i++) {
      const a = angle + offset + (i * Math.PI * 2) / sides;
      verts.push({
        x: x + Math.cos(a) * radius,
        y: y + Math.sin(a) * radius,
      });
    }
    return verts;
  }

  /**
   * Exact closest-point collision between a circle and a convex polygon (CCW).
   * Returns { nx, ny, penetration } pointing from polygon -> circle, or null.
   */
  function circleVsConvexPolygon(cx, cy, cr, verts) {
    const n = verts.length;
    let minDistSq = Infinity;
    let bestPx = 0;
    let bestPy = 0;
    let bestEdgeNx = 0;
    let bestEdgeNy = -1;
    let inside = true;
    let minEdgeDepth = Infinity;
    let minEdgeNx = 0;
    let minEdgeNy = -1;

    for (let i = 0; i < n; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const eLen = Math.hypot(ex, ey) || 1;

      // Signed distance from center to edge (for CCW polygon in screen coords,
      // outward normal is (ey, -ex) / eLen).
      const outNx = ey / eLen;
      const outNy = -ex / eLen;
      const distOut = (cx - a.x) * outNx + (cy - a.y) * outNy;

      if (distOut > 0) {
        inside = false;
      } else if (-distOut < minEdgeDepth) {
        minEdgeDepth = -distOut;
        minEdgeNx = outNx;
        minEdgeNy = outNy;
      }

      // Closest point on edge segment AB
      const t = clamp(((cx - a.x) * ex + (cy - a.y) * ey) / (eLen * eLen), 0, 1);
      const px = a.x + ex * t;
      const py = a.y + ey * t;
      const dx = cx - px;
      const dy = cy - py;
      const dSq = dx * dx + dy * dy;

      if (dSq < minDistSq) {
        minDistSq = dSq;
        bestPx = px;
        bestPy = py;
        bestEdgeNx = outNx;
        bestEdgeNy = outNy;
      }
    }

    if (inside) {
      return {
        nx: minEdgeNx,
        ny: minEdgeNy,
        penetration: minEdgeDepth + cr,
      };
    }

    if (minDistSq <= cr * cr) {
      const dist = Math.sqrt(minDistSq);
      if (dist > 0.0001) {
        return {
          nx: (cx - bestPx) / dist,
          ny: (cy - bestPy) / dist,
          penetration: cr - dist,
        };
      }
      return {
        nx: bestEdgeNx,
        ny: bestEdgeNy,
        penetration: cr,
      };
    }

    return null;
  }

  function getTargetY(target) {
    return target.y + Math.sin(target.bobPhase) * target.bobAmp;
  }

  function collideBallWithTarget(bx, by, br, target) {
    const ty = getTargetY(target);
    const hr = target.hitboxRadius;
    if (target.shape === 'circle') {
      const dx = bx - target.x;
      const dy = by - ty;
      const minDist = br + hr;
      const dSq = dx * dx + dy * dy;
      if (dSq <= minDist * minDist) {
        const dist = Math.sqrt(dSq);
        if (dist > 0.0001) {
          return { nx: dx / dist, ny: dy / dist, penetration: minDist - dist };
        }
        return { nx: 0, ny: -1, penetration: minDist };
      }
      return null;
    }

    const sides = target.shape === 'square' ? 4 : 3;
    const verts = getPolygonVertices(target.x, ty, hr, target.angle, sides);
    return circleVsConvexPolygon(bx, by, br, verts);
  }

  /* =========================================================================
   *  GAME STATE
   * ========================================================================= */
  let state = 'menu'; // 'menu' | 'playing' | 'dying' | 'gameover'

  let dpr = 1;
  let viewW = 390;
  let viewH = 720;

  // Inner playable arena rect inside canvas coordinates
  const arena = {
    x: CONFIG.ARENA_PADDING,
    y: CONFIG.ARENA_PADDING,
    w: 370,
    h: 700,
    right: 380,
    bottom: 710,
  };

  // Ambient subtle background dots for depth
  let bgDots = [];

  const ball = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: CONFIG.BALL_RADIUS,
    grounded: false,
    alive: true,
    squashX: 1,
    squashY: 1,
    squashAngle: 0,
    trail: [],
  };

  const drag = {
    active: false,
    pointerId: null,
    anchorX: 0,
    anchorY: 0,
    currX: 0,
    currY: 0,
    launchVx: 0,
    launchVy: 0,
    power: 0,
    valid: false,
  };

  // Wall flash timers for juicy reactive neon borders
  const wallFlash = {
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  };

  let targets = [];
  let particles = [];
  let rings = [];
  let popups = [];
  let nextTargetId = 1;

  let score = 0;
  let runCoins = 0;
  let combo = 1;
  let maxCombo = 1;
  let juice = CONFIG.JUICE_START;
  let timeScale = 1;
  let hitstopTimer = 0;
  let deathTimer = 0;
  let spawnTimer = 0;
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;
  let elapsedReal = 0;
  let hasLaunchedOnce = false;
  let lastComboShown = 1;
  let comboPopTimer = 0;
  let isNewBestRun = false;

  /* =========================================================================
   *  RESIZE & DPR SCALING
   * ========================================================================= */
  function rebuildBgDots() {
    bgDots = [];
    const count = Math.round((arena.w * arena.h) / 14000);
    for (let i = 0; i < count; i++) {
      bgDots.push({
        x: arena.x + Math.random() * arena.w,
        y: arena.y + Math.random() * arena.h,
        r: randRange(0.7, 1.8),
        a: randRange(0.06, 0.22),
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function resize() {
    const rect = canvasWrap.getBoundingClientRect();
    viewW = Math.max(240, rect.width);
    viewH = Math.max(300, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 3);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);

    const pad = CONFIG.ARENA_PADDING;
    const prevRight = arena.right;
    const prevBottom = arena.bottom;

    arena.x = pad;
    arena.y = pad * 0.6;
    arena.w = Math.max(200, viewW - pad * 2);
    arena.h = Math.max(240, viewH - pad * 1.8);
    arena.right = arena.x + arena.w;
    arena.bottom = arena.y + arena.h;

    // Keep player and targets safely inside resized bounds
    if (ball.x === 0 && ball.y === 0) {
      resetBallPosition();
    } else {
      const rx = prevRight > arena.x ? (ball.x - arena.x) / Math.max(1, prevRight - arena.x) : 0.5;
      const ry = prevBottom > arena.y ? (ball.y - arena.y) / Math.max(1, prevBottom - arena.y) : 0.85;
      ball.x = clamp(arena.x + rx * arena.w, arena.x + ball.r, arena.right - ball.r);
      ball.y = clamp(arena.y + ry * arena.h, arena.y + ball.r, arena.bottom - ball.r);
    }

    for (const t of targets) {
      t.x = clamp(t.x, arena.x + t.radius + 10, arena.right - t.radius - 10);
      t.y = clamp(t.y, arena.y + t.radius + 12, arena.bottom - t.radius - 40);
    }

    rebuildBgDots();
  }

  /* =========================================================================
   *  UI SYNC HELPERS
   * ========================================================================= */
  function updateMuteUI() {
    muteBtn.setAttribute('aria-pressed', String(save.muted));
    iconSoundOn.classList.toggle('hidden', save.muted);
    iconSoundOff.classList.toggle('hidden', !save.muted);
  }

  function updateHUD() {
    scoreValueEl.textContent = String(score);
    coinsValueEl.textContent = String(save.coins);

    const pct = clamp(juice / CONFIG.JUICE_MAX, 0, 1);
    juiceFillEl.style.transform = `scaleX(${pct})`;
    juiceTrackEl.setAttribute('aria-valuenow', String(Math.round(pct * 100)));

    const isLow = pct < 0.24;
    juiceTrackEl.classList.toggle('low', isLow);
    juiceFillEl.classList.toggle('low', isLow);
    juiceFillEl.classList.toggle('aiming', drag.active);

    if (combo >= 2 && (state === 'playing' || state === 'dying')) {
      comboBadgeEl.classList.remove('hidden');
      comboValueEl.textContent = `x${combo}`;
      comboBadgeEl.classList.toggle('tier-hot', combo >= 4 && combo < 7);
      comboBadgeEl.classList.toggle('tier-fire', combo >= 7);
      if (combo > lastComboShown) {
        comboPopTimer = 0.16;
        comboBadgeEl.classList.add('pop');
      }
      lastComboShown = combo;
    } else {
      comboBadgeEl.classList.add('hidden');
      comboBadgeEl.classList.remove('pop', 'tier-hot', 'tier-fire');
      lastComboShown = 1;
    }
  }

  function updateMenuStats() {
    startBestValueEl.textContent = String(save.bestScore);
    startCoinsValueEl.textContent = String(save.coins);
    coinsValueEl.textContent = String(save.coins);
  }

  function flashJuiceEmpty() {
    juiceTrackEl.classList.remove('empty-flash');
    void juiceTrackEl.offsetWidth; // restart CSS animation
    juiceTrackEl.classList.add('empty-flash');
  }

  /* =========================================================================
   *  ENTITY CREATION & SPAWNING
   * ========================================================================= */
  const STANDARD_PALETTE = [
    { shape: 'circle', color: '#24f5b8', fill: 'rgba(36, 245, 184, 0.16)', glow: 'rgba(36, 245, 184, 0.65)' },
    { shape: 'square', color: '#38c9ff', fill: 'rgba(56, 201, 255, 0.16)', glow: 'rgba(56, 201, 255, 0.65)' },
    { shape: 'triangle', color: '#9eff4d', fill: 'rgba(158, 255, 77, 0.15)', glow: 'rgba(158, 255, 77, 0.62)' },
  ];

  function createTarget(kind, x, y, forcedShape = null) {
    let shape = forcedShape;
    let radius;
    let hitboxScale;
    let color;
    let fill;
    let glow;
    let points;
    let coins;
    let juiceRefill;
    let maxLife = Infinity;

    if (kind === 'gold') {
      const goldShapes = ['square', 'triangle', 'circle'];
      shape = shape || goldShapes[Math.floor(Math.random() * goldShapes.length)];
      radius = CONFIG.GOLD_RADIUS;
      hitboxScale = CONFIG.GOLD_HITBOX_SCALE;
      color = '#ffcb2b';
      fill = 'rgba(255, 203, 43, 0.22)';
      glow = 'rgba(255, 203, 43, 0.85)';
      points = CONFIG.GOLD_POINTS;
      coins = CONFIG.GOLD_COINS;
      juiceRefill = CONFIG.JUICE_REFILL_GOLD;
      maxLife = CONFIG.GOLD_LIFETIME_SEC;
    } else if (kind === 'hazard') {
      const hazardShapes = ['square', 'triangle', 'circle'];
      shape = shape || hazardShapes[Math.floor(Math.random() * hazardShapes.length)];
      radius = CONFIG.HAZARD_RADIUS;
      hitboxScale = CONFIG.HAZARD_HITBOX_SCALE;
      color = '#ff3b5c';
      fill = 'rgba(255, 59, 92, 0.2)';
      glow = 'rgba(255, 59, 92, 0.8)';
      points = 0;
      coins = 0;
      juiceRefill = 0;
      maxLife = CONFIG.HAZARD_LIFETIME_SEC;
    } else {
      const style = STANDARD_PALETTE[Math.floor(Math.random() * STANDARD_PALETTE.length)];
      shape = shape || style.shape;
      const matchingStyle = STANDARD_PALETTE.find((s) => s.shape === shape) || style;
      radius = randRange(CONFIG.STANDARD_RADIUS_MIN, CONFIG.STANDARD_RADIUS_MAX);
      hitboxScale = CONFIG.STANDARD_HITBOX_SCALE;
      color = matchingStyle.color;
      fill = matchingStyle.fill;
      glow = matchingStyle.glow;
      points = CONFIG.STANDARD_POINTS;
      coins = CONFIG.STANDARD_COINS;
      juiceRefill = CONFIG.JUICE_REFILL_STANDARD;
    }

    return {
      id: nextTargetId++,
      kind,
      shape,
      x,
      y,
      radius,
      hitboxRadius: radius * hitboxScale,
      angle: Math.random() * Math.PI * 2,
      angularVel: (Math.random() < 0.5 ? -1 : 1) * randRange(0.4, 1.35) * (kind === 'gold' ? 1.4 : 1),
      bobPhase: Math.random() * Math.PI * 2,
      bobAmp: randRange(2.5, 6),
      spawnAge: 0,
      life: 0,
      maxLife,
      color,
      fill,
      glow,
      points,
      coins,
      juiceRefill,
    };
  }

  function difficultyFactor() {
    // Smoothly ramps 0 -> 1 from score 0 -> 450
    return clamp(score / 450, 0, 1);
  }

  function spawnTarget(options = {}) {
    const diff = difficultyFactor();
    const maxHazards = Math.round(lerp(CONFIG.MAX_HAZARDS_BASE, CONFIG.MAX_HAZARDS_CAP, diff));
    const hazardCount = targets.reduce((acc, t) => acc + (t.kind === 'hazard' ? 1 : 0), 0);

    let kind = options.kind || null;
    if (!kind) {
      const r = Math.random();
      const hazardChance = lerp(CONFIG.HAZARD_CHANCE_BASE, CONFIG.HAZARD_CHANCE_MAX, diff);
      if (r < CONFIG.GOLD_CHANCE) {
        kind = 'gold';
      } else if (r < CONFIG.GOLD_CHANCE + hazardChance && hazardCount < maxHazards) {
        kind = 'hazard';
      } else {
        kind = 'standard';
      }
    }

    const rMargin = kind === 'standard' ? CONFIG.STANDARD_RADIUS_MAX : CONFIG.GOLD_RADIUS;
    const minX = arena.x + rMargin + 18;
    const maxX = arena.right - rMargin - 18;
    const minY = arena.y + rMargin + 34;
    const maxY = arena.bottom - rMargin - Math.max(92, arena.h * 0.2);

    if (maxX <= minX || maxY <= minY) return false;

    for (let attempt = 0; attempt < 28; attempt++) {
      const x = randRange(minX, maxX);
      const y = randRange(minY, maxY);

      if (options.avoidCenter) {
        if (Math.hypot(x - (arena.x + arena.w * 0.5), y - (arena.y + arena.h * 0.65)) < 85) {
          continue;
        }
      }

      const distPlayer = Math.hypot(x - ball.x, y - ball.y);
      const minPDist = kind === 'hazard' ? CONFIG.MIN_SPAWN_PLAYER_DIST + 42 : CONFIG.MIN_SPAWN_PLAYER_DIST;
      if (distPlayer < minPDist) continue;

      let overlaps = false;
      for (const other of targets) {
        const minGap = rMargin + other.radius + CONFIG.MIN_SPAWN_TARGET_DIST;
        if (Math.hypot(x - other.x, y - other.y) < minGap) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      targets.push(createTarget(kind, x, y, options.shape || null));
      return true;
    }

    return false;
  }

  function seedInitialBoard(isMenu) {
    targets = [];
    // Place 3 inviting standard shapes in a balanced opening arc + remaining random
    const cx = arena.x + arena.w * 0.5;
    const midY = arena.y + arena.h * 0.42;
    const spreadX = Math.min(115, arena.w * 0.3);

    targets.push(createTarget('standard', cx, midY - arena.h * 0.14, 'circle'));
    targets.push(createTarget('standard', cx - spreadX, midY + 18, 'square'));
    targets.push(createTarget('standard', cx + spreadX, midY + 18, 'triangle'));

    if (!isMenu) {
      targets.push(createTarget('gold', cx, midY - arena.h * 0.28, 'square'));
      targets.push(createTarget('standard', cx - spreadX * 0.55, midY + arena.h * 0.16, 'circle'));
      spawnTarget({ kind: 'hazard', avoidCenter: true });
    } else {
      targets.push(createTarget('gold', cx - spreadX * 0.5, arena.y + arena.h * 0.22, 'triangle'));
      targets.push(createTarget('hazard', cx + spreadX * 0.65, arena.y + arena.h * 0.26, 'square'));
    }
  }

  function resetBallPosition() {
    ball.x = arena.x + arena.w * 0.5;
    ball.y = arena.bottom - ball.r - 1;
    ball.vx = 0;
    ball.vy = 0;
    ball.grounded = true;
    ball.alive = true;
    ball.squashX = 1;
    ball.squashY = 1;
    ball.squashAngle = 0;
    ball.trail = [];
  }

  /* =========================================================================
   *  PARTICLES, RINGS, POPUPS, SHAKE, SQUASH
   * ========================================================================= */
  function addShake(amount) {
    shakeMag = Math.min(18, Math.max(shakeMag, amount));
  }

  function triggerSquash(nx, ny, amount) {
    ball.squashAngle = Math.atan2(ny, nx);
    ball.squashX = Math.max(0.62, 1 - amount);
    ball.squashY = Math.min(1.42, 1 / ball.squashX);
  }

  function spawnRing(x, y, startR, endR, color, duration = 0.28, lineWidth = 3) {
    rings.push({
      x,
      y,
      startR,
      endR,
      color,
      age: 0,
      duration,
      lineWidth,
    });
  }

  function spawnShatter(x, y, color, count, speedMin, speedMax, shape = 'shard') {
    for (let i = 0; i < count; i++) {
      if (particles.length >= CONFIG.MAX_PARTICLES) {
        particles.shift();
      }
      const ang = (Math.PI * 2 * i) / count + randRange(-0.28, 0.28);
      const spd = randRange(speedMin, speedMax);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(20, 95),
        size: randRange(3, 7.5),
        color,
        life: 0,
        maxLife: randRange(0.28, 0.58),
        angle: Math.random() * Math.PI * 2,
        vAngle: randRange(-10, 10),
        shape: i % 3 === 0 ? 'dot' : shape,
        gravity: 420,
      });
    }
  }

  function spawnPopup(x, y, text, color, scale = 1, subtext = '') {
    popups.push({
      x: clamp(x, arena.x + 36, arena.right - 36),
      y: clamp(y, arena.y + 32, arena.bottom - 32),
      vy: -68,
      text,
      subtext,
      color,
      scale,
      age: 0,
      maxLife: 0.72,
    });
  }

  /* =========================================================================
   *  RUN LIFECYCLE
   * ========================================================================= */
  function startRun() {
    Sound.unlock();
    Sound.uiClick();
    vibrate(12);

    state = 'playing';
    score = 0;
    runCoins = 0;
    combo = 1;
    maxCombo = 1;
    lastComboShown = 1;
    isNewBestRun = false;
    juice = CONFIG.JUICE_START;
    timeScale = 1;
    hitstopTimer = 0;
    deathTimer = 0;
    spawnTimer = 0.65;
    shakeMag = 0;
    particles = [];
    rings = [];
    popups = [];
    cancelDrag();
    resetBallPosition();
    seedInitialBoard(false);

    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    aimHint.classList.toggle('hidden', hasLaunchedOnce);

    updateHUD();
  }

  function triggerDeath(hitTarget) {
    state = 'dying';
    ball.alive = false;
    cancelDrag();
    timeScale = 1;
    hitstopTimer = CONFIG.HITSTOP_DEATH_SEC;
    deathTimer = CONFIG.DEATH_OVERLAY_DELAY_SEC;

    Sound.hitHazard();
    vibrate([45, 30, 80]);
    addShake(15);

    spawnRing(ball.x, ball.y, ball.r, 108, '#ff3b5c', 0.45, 4);
    spawnRing(hitTarget.x, hitTarget.y, hitTarget.radius * 0.6, 86, '#ff8095', 0.35, 3);
    spawnShatter(ball.x, ball.y, '#e8fbff', 22, 160, 520, 'shard');
    spawnShatter(ball.x, ball.y, '#ff3b5c', 18, 120, 440, 'shard');

    if (score > save.bestScore) {
      save.bestScore = score;
      isNewBestRun = true;
    }
    persistSave();
    updateHUD();
  }

  function showGameOver() {
    state = 'gameover';
    finalScoreValueEl.textContent = String(score);
    finalBestValueEl.textContent = String(save.bestScore);
    finalComboValueEl.textContent = `x${maxCombo}`;
    finalRunCoinsValueEl.textContent = `+${runCoins}`;
    finalTotalCoinsValueEl.textContent = String(save.coins);
    newBestBadgeEl.classList.toggle('hidden', !isNewBestRun);
    gameOverOverlay.classList.remove('hidden');
    aimHint.classList.add('hidden');
  }

  /* =========================================================================
   *  SLINGSHOT INPUT (DRAG ANYWHERE — TOUCH & MOUSE)
   * ========================================================================= */
  function computeDragVector() {
    const dx = drag.anchorX - drag.currX;
    const dy = drag.anchorY - drag.currY;
    const dist = Math.hypot(dx, dy);

    if (dist < CONFIG.MIN_DRAG_DISTANCE) {
      drag.valid = false;
      drag.power = 0;
      drag.launchVx = 0;
      drag.launchVy = 0;
      return;
    }

    const norm = clamp(
      (dist - CONFIG.MIN_DRAG_DISTANCE) / (CONFIG.MAX_DRAG_DISTANCE - CONFIG.MIN_DRAG_DISTANCE),
      0,
      1
    );
    const speed = lerp(CONFIG.MIN_LAUNCH_SPEED, CONFIG.MAX_LAUNCH_SPEED, norm);
    drag.valid = true;
    drag.power = norm;
    drag.launchVx = (dx / dist) * speed;
    drag.launchVy = (dy / dist) * speed;
  }

  function cancelDrag() {
    if (drag.active && drag.pointerId !== null) {
      try {
        canvas.releasePointerCapture(drag.pointerId);
      } catch (_) {}
    }
    drag.active = false;
    drag.pointerId = null;
    drag.valid = false;
    drag.power = 0;
  }

  function releaseDrag(autoReleased = false) {
    if (!drag.active) return;

    const shouldFire = drag.valid && state === 'playing';
    const vx = drag.launchVx;
    const vy = drag.launchVy;
    const power = drag.power;

    cancelDrag();

    if (shouldFire) {
      ball.vx = vx;
      ball.vy = vy;
      ball.grounded = false;
      hasLaunchedOnce = true;
      aimHint.classList.add('hidden');

      const cost = CONFIG.JUICE_LAUNCH_COST * (0.45 + 0.55 * power);
      juice = Math.max(0, juice - cost);

      const speed = Math.hypot(vx, vy);
      triggerSquash(-vx / speed, -vy / speed, 0.2 + power * 0.14);
      spawnRing(ball.x, ball.y, ball.r * 0.9, ball.r * (2.6 + power * 1.4), '#2de8ff', 0.22, 2.5);
      spawnShatter(ball.x, ball.y, '#2de8ff', 6, 45, 160, 'dot');
      addShake(2.2 + power * 3.8);

      Sound.launch(power);
      vibrate(10 + Math.round(power * 10));
      updateHUD();
    }

    if (autoReleased) {
      Sound.juiceEmpty();
      flashJuiceEmpty();
      vibrate(25);
    }
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    Sound.unlock();
    if (state !== 'playing') return;
    if (drag.active) return;
    if (e.button !== undefined && e.button !== 0) return;

    if (juice < CONFIG.JUICE_MIN_TO_AIM) {
      Sound.juiceEmpty();
      flashJuiceEmpty();
      vibrate(18);
      return;
    }

    e.preventDefault();
    const pos = getCanvasCoords(e);
    drag.active = true;
    drag.pointerId = e.pointerId;
    drag.anchorX = pos.x;
    drag.anchorY = pos.y;
    drag.currX = pos.x;
    drag.currY = pos.y;
    computeDragVector();

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}

    Sound.aimStart();
    updateHUD();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drag.active || e.pointerId !== drag.pointerId) return;
    e.preventDefault();
    const pos = getCanvasCoords(e);
    drag.currX = pos.x;
    drag.currY = pos.y;
    computeDragVector();
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!drag.active || e.pointerId !== drag.pointerId) return;
    e.preventDefault();
    releaseDrag(false);
  });

  canvas.addEventListener('pointercancel', (e) => {
    if (!drag.active || e.pointerId !== drag.pointerId) return;
    cancelDrag();
  });

  // Prevent iOS Safari double-tap zoom / gesture scroll
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // UI Button events
  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    save.muted = !save.muted;
    persistSave();
    updateMuteUI();
    if (!save.muted) {
      Sound.unlock();
      Sound.uiClick();
    }
  });

  playBtn.addEventListener('click', startRun);
  retryBtn.addEventListener('click', startRun);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      if (state === 'menu' || state === 'gameover') {
        e.preventDefault();
        startRun();
      }
    } else if (e.code === 'KeyM') {
      save.muted = !save.muted;
      persistSave();
      updateMuteUI();
    }
  });

  /* =========================================================================
   *  PHYSICS & SIMULATION
   * ========================================================================= */
  function handleWallCollisions() {
    const r = ball.r;

    // Left wall
    if (ball.x - r < arena.x) {
      ball.x = arena.x + r;
      if (ball.vx < 0) {
        const impact = Math.abs(ball.vx) / CONFIG.MAX_LAUNCH_SPEED;
        ball.vx = -ball.vx * CONFIG.WALL_BOUNCE;
        wallFlash.left = Math.max(wallFlash.left, 0.35 + impact * 0.65);
        triggerSquash(1, 0, clamp(impact * 0.32, 0.08, 0.3));
        if (impact > 0.14) {
          Sound.wallBounce(impact);
          addShake(impact * 3.5);
          spawnShatter(arena.x + 2, ball.y, '#2de8ff', 4, 40, 130, 'dot');
        }
      }
    }

    // Right wall
    if (ball.x + r > arena.right) {
      ball.x = arena.right - r;
      if (ball.vx > 0) {
        const impact = Math.abs(ball.vx) / CONFIG.MAX_LAUNCH_SPEED;
        ball.vx = -ball.vx * CONFIG.WALL_BOUNCE;
        wallFlash.right = Math.max(wallFlash.right, 0.35 + impact * 0.65);
        triggerSquash(-1, 0, clamp(impact * 0.32, 0.08, 0.3));
        if (impact > 0.14) {
          Sound.wallBounce(impact);
          addShake(impact * 3.5);
          spawnShatter(arena.right - 2, ball.y, '#2de8ff', 4, 40, 130, 'dot');
        }
      }
    }

    // Ceiling
    if (ball.y - r < arena.y) {
      ball.y = arena.y + r;
      if (ball.vy < 0) {
        const impact = Math.abs(ball.vy) / CONFIG.MAX_LAUNCH_SPEED;
        ball.vy = -ball.vy * CONFIG.WALL_BOUNCE;
        wallFlash.top = Math.max(wallFlash.top, 0.35 + impact * 0.65);
        triggerSquash(0, 1, clamp(impact * 0.32, 0.08, 0.3));
        if (impact > 0.14) {
          Sound.wallBounce(impact);
          addShake(impact * 3.5);
          spawnShatter(ball.x, arena.y + 2, '#2de8ff', 4, 40, 130, 'dot');
        }
      }
    }

    // Floor (resets combo!)
    if (ball.y + r > arena.bottom) {
      ball.y = arena.bottom - r;
      if (ball.vy > 0) {
        const impact = Math.abs(ball.vy) / CONFIG.MAX_LAUNCH_SPEED;
        if (combo > 1) {
          combo = 1;
          updateHUD();
        }
        if (ball.vy > CONFIG.GROUNDED_VY_THRESHOLD) {
          ball.vy = -ball.vy * CONFIG.FLOOR_BOUNCE;
          ball.grounded = false;
          wallFlash.bottom = Math.max(wallFlash.bottom, 0.35 + impact * 0.55);
          triggerSquash(0, -1, clamp(impact * 0.3, 0.07, 0.28));
          if (impact > 0.12) {
            Sound.floorBounce(impact);
            addShake(impact * 2.5);
          }
        } else {
          ball.vy = 0;
          ball.grounded = true;
        }
      } else {
        ball.grounded = true;
      }
    } else if (ball.y + r < arena.bottom - 1.5) {
      ball.grounded = false;
    }
  }

  function handleTargetCollisions() {
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      // Grace period: target is still materializing
      if (t.spawnAge < CONFIG.SPAWN_GRACE_SEC) continue;

      const hit = collideBallWithTarget(ball.x, ball.y, ball.r, t);
      if (!hit) continue;

      if (t.kind === 'hazard') {
        triggerDeath(t);
        return true; // stop processing
      }

      // Standard or Gold hit!
      ball.x += hit.nx * hit.penetration;
      ball.y += hit.ny * hit.penetration;

      const vn = ball.vx * hit.nx + ball.vy * hit.ny;
      if (vn < 0) {
        ball.vx -= (1 + CONFIG.TARGET_BOUNCE) * vn * hit.nx;
        ball.vy -= (1 + CONFIG.TARGET_BOUNCE) * vn * hit.ny;
      } else {
        // Ensure ball cleanly kicks away even on edge overlap
        ball.vx += hit.nx * 240;
        ball.vy += hit.ny * 240;
      }

      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd < CONFIG.MIN_TARGET_BOUNCE_SPEED) {
        const boost = CONFIG.MIN_TARGET_BOUNCE_SPEED / Math.max(1, spd);
        if (spd > 1) {
          ball.vx *= boost;
          ball.vy *= boost;
        } else {
          ball.vx = hit.nx * CONFIG.MIN_TARGET_BOUNCE_SPEED;
          ball.vy = hit.ny * CONFIG.MIN_TARGET_BOUNCE_SPEED;
        }
      } else if (spd > CONFIG.MAX_BALL_SPEED) {
        const s = CONFIG.MAX_BALL_SPEED / spd;
        ball.vx *= s;
        ball.vy *= s;
      }

      ball.grounded = false;

      // Award score, coins, combo, juice
      const gainedPoints = t.points * combo;
      score += gainedPoints;
      runCoins += t.coins;
      save.coins += t.coins;
      if (score > save.bestScore) {
        save.bestScore = score;
        isNewBestRun = true;
      }
      persistSave();

      juice = Math.min(CONFIG.JUICE_MAX, juice + t.juiceRefill);
      const hitCombo = combo;
      combo += 1;
      if (hitCombo > maxCombo) maxCombo = hitCombo;

      // Juice & feedback
      const isGold = t.kind === 'gold';
      hitstopTimer = Math.max(hitstopTimer, isGold ? CONFIG.HITSTOP_GOLD_SEC : CONFIG.HITSTOP_STANDARD_SEC);
      addShake(isGold ? 9.5 : 5.5 + Math.min(4, hitCombo * 0.4));
      triggerSquash(hit.nx, hit.ny, isGold ? 0.34 : 0.26);

      const ty = getTargetY(t);
      spawnRing(t.x, ty, t.radius * 0.5, t.radius * (isGold ? 3.2 : 2.5), t.color, isGold ? 0.36 : 0.26, isGold ? 3.5 : 2.5);
      spawnShatter(t.x, ty, t.color, isGold ? 18 : 12, isGold ? 130 : 90, isGold ? 410 : 320, 'shard');
      if (isGold) {
        spawnShatter(t.x, ty, '#fff6cc', 8, 60, 240, 'dot');
      }

      const sub = hitCombo >= 2 ? `x${hitCombo}` : isGold ? `+${t.coins}c` : '';
      spawnPopup(t.x, ty - 6, `+${gainedPoints}`, t.color, isGold ? 1.24 : 1 + Math.min(0.32, (hitCombo - 1) * 0.05), sub);

      if (isGold) {
        Sound.hitGold(hitCombo);
        vibrate([16, 18, 22]);
      } else {
        Sound.hitStandard(hitCombo);
        vibrate(14);
      }

      targets.splice(i, 1);
      updateHUD();
    }
    return false;
  }

  function stepPhysics(simDt) {
    if (!ball.alive) return;

    // Integrate ball with dynamic sub-stepping to prevent tunneling
    const estimatedMove = Math.hypot(ball.vx, ball.vy) * simDt + 0.5 * CONFIG.GRAVITY * simDt * simDt;
    const steps = clamp(
      Math.ceil(estimatedMove / (ball.r * CONFIG.SUBSTEP_DIST_FACTOR)),
      CONFIG.MIN_SUBSTEPS,
      CONFIG.MAX_SUBSTEPS
    );
    const subDt = simDt / steps;

    for (let s = 0; s < steps; s++) {
      // Gravity & air drag
      ball.vy += CONFIG.GRAVITY * subDt;
      const airFactor = Math.exp(-CONFIG.AIR_DRAG * subDt);
      ball.vx *= airFactor;
      if (ball.grounded) {
        const frictionFactor = Math.exp(-CONFIG.FLOOR_FRICTION * subDt);
        ball.vx *= frictionFactor;
        if (Math.abs(ball.vx) < 4) ball.vx = 0;
      }

      // Clamp max velocity
      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > CONFIG.MAX_BALL_SPEED) {
        const k = CONFIG.MAX_BALL_SPEED / spd;
        ball.vx *= k;
        ball.vy *= k;
      }

      ball.x += ball.vx * subDt;
      ball.y += ball.vy * subDt;

      handleWallCollisions();
      if (handleTargetCollisions()) return;
    }

    // Record velocity trail
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 40) {
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > CONFIG.TRAIL_MAX_POINTS) {
        ball.trail.shift();
      }
    } else if (ball.trail.length > 0) {
      ball.trail.shift();
    }
  }

  function computeTrajectoryPoints() {
    if (!drag.active || !drag.valid || state !== 'playing') return [];

    const pts = [];
    let px = ball.x;
    let py = ball.y;
    let vx = drag.launchVx;
    let vy = drag.launchVy;
    let bounces = 0;

    const simStep = 1 / 120; // crisp accurate arc
    const stepsPerDot = Math.max(1, Math.round(CONFIG.TRAJECTORY_STEP_SEC / simStep));
    const maxTotalSteps = CONFIG.TRAJECTORY_DOTS * stepsPerDot;

    for (let step = 1; step <= maxTotalSteps; step++) {
      vy += CONFIG.GRAVITY * simStep;
      const airFactor = Math.exp(-CONFIG.AIR_DRAG * simStep);
      vx *= airFactor;
      px += vx * simStep;
      py += vy * simStep;

      let bounced = false;
      if (px - ball.r < arena.x) {
        px = arena.x + ball.r;
        vx = -vx * CONFIG.WALL_BOUNCE;
        bounced = true;
      } else if (px + ball.r > arena.right) {
        px = arena.right - ball.r;
        vx = -vx * CONFIG.WALL_BOUNCE;
        bounced = true;
      }
      if (py - ball.r < arena.y) {
        py = arena.y + ball.r;
        vy = -vy * CONFIG.WALL_BOUNCE;
        bounced = true;
      } else if (py + ball.r > arena.bottom) {
        break;
      }

      if (bounced) {
        bounces++;
        if (bounces > CONFIG.TRAJECTORY_MAX_BOUNCES) break;
      }

      if (step % stepsPerDot === 0) {
        pts.push({ x: px, y: py, bounced: bounces > 0 });
        if (pts.length >= CONFIG.TRAJECTORY_DOTS) break;
      }
    }

    return pts;
  }

  /* =========================================================================
   *  MAIN UPDATE LOOP (UNSCALED UI/TIMERS + SCALED PHYSICS)
   * ========================================================================= */
  function update(rawDt) {
    const dt = Math.min(rawDt, CONFIG.MAX_FRAME_DT);
    elapsedReal += dt;

    // Unscaled combo pop timer
    if (comboPopTimer > 0) {
      comboPopTimer -= dt;
      if (comboPopTimer <= 0) {
        comboBadgeEl.classList.remove('pop');
      }
    }

    // Unscaled wall flashes
    wallFlash.left = Math.max(0, wallFlash.left - dt * 2.8);
    wallFlash.right = Math.max(0, wallFlash.right - dt * 2.8);
    wallFlash.top = Math.max(0, wallFlash.top - dt * 2.8);
    wallFlash.bottom = Math.max(0, wallFlash.bottom - dt * 2.8);

    // Unscaled screen shake decay
    if (shakeMag > 0.05) {
      shakeMag = Math.max(0, shakeMag - dt * CONFIG.SHAKE_DECAY);
      shakeX = (Math.random() * 2 - 1) * shakeMag;
      shakeY = (Math.random() * 2 - 1) * shakeMag;
    } else {
      shakeMag = 0;
      shakeX = 0;
      shakeY = 0;
    }

    // Unscaled squash recovery
    const sqBlend = 1 - Math.exp(-18 * dt);
    ball.squashX = lerp(ball.squashX, 1, sqBlend);
    ball.squashY = lerp(ball.squashY, 1, sqBlend);

    // Ambient target spin & spawn animations (always unscaled so slow-mo looks alive!)
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      const spinScale = state === 'playing' ? lerp(0.35, 1, timeScale) : 0.7;
      t.angle += t.angularVel * dt * spinScale;
      t.bobPhase += dt * 1.9;
      t.spawnAge = Math.min(CONFIG.SPAWN_GRACE_SEC + 0.1, t.spawnAge + dt);
      if (state === 'playing') {
        t.life += dt;
        if (t.life >= t.maxLife) {
          spawnRing(t.x, t.y, t.radius * 0.4, t.radius * 1.4, t.color, 0.25, 2);
          targets.splice(i, 1);
        }
      }
    }

    // Hitstop freeze frame (still runs UI, shake, vignette)
    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
    } else {
      // Update slow-mo time scale & Juice drain/refill using UNSCALED dt
      if (state === 'playing') {
        if (drag.active) {
          juice -= CONFIG.JUICE_DRAIN_PER_SEC_AIM * dt;
          if (juice <= 0) {
            juice = 0;
            releaseDrag(true);
          }
          updateHUD();
        } else if (ball.grounded && juice < CONFIG.JUICE_MAX) {
          juice = Math.min(CONFIG.JUICE_MAX, juice + CONFIG.JUICE_REFILL_FLOOR_PER_SEC * dt);
          updateHUD();
        }

        const targetScale = drag.active ? CONFIG.SLOW_MO_SCALE : 1;
        timeScale = lerp(timeScale, targetScale, 1 - Math.exp(-CONFIG.SLOW_MO_BLEND_SPEED * dt));

        // Step scaled physics
        stepPhysics(dt * timeScale);

        // Dynamic target spawning
        const diff = difficultyFactor();
        const desiredMax = Math.round(lerp(CONFIG.INITIAL_TARGET_COUNT, CONFIG.MAX_ACTIVE_TARGETS, diff));
        const nonHazardCount = targets.reduce((acc, t) => acc + (t.kind !== 'hazard' ? 1 : 0), 0);

        spawnTimer -= dt;
        if (targets.length < CONFIG.MIN_ACTIVE_TARGETS || nonHazardCount < 3) {
          spawnTarget(nonHazardCount < 2 ? { kind: 'standard' } : {});
          spawnTimer = lerp(CONFIG.SPAWN_INTERVAL_BASE, CONFIG.SPAWN_INTERVAL_MIN, diff) * 0.55;
        } else if (spawnTimer <= 0 && targets.length < desiredMax) {
          spawnTarget();
          spawnTimer = lerp(CONFIG.SPAWN_INTERVAL_BASE, CONFIG.SPAWN_INTERVAL_MIN, diff);
        }
      } else if (state === 'dying') {
        timeScale = 1;
        deathTimer -= dt;
        if (deathTimer <= 0) {
          showGameOver();
        }
      } else {
        timeScale = 1;
      }
    }

    // Update particles (lightly scaled so bursts still feel crisp during slow-mo)
    const fxDt = dt * (hitstopTimer > 0 ? 0.15 : lerp(0.55, 1, timeScale));
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += fxDt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * fxDt;
      p.x += p.vx * fxDt;
      p.y += p.vy * fxDt;
      p.angle += p.vAngle * fxDt;
    }

    // Rings & popups run on unscaled dt so feedback is always crisp
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.duration) rings.splice(i, 1);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.age += dt;
      if (pop.age >= pop.maxLife) {
        popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= Math.exp(-3.2 * dt);
    }

    // Vignette intensity tracks slow-mo smoothly
    const vignetteAlpha = state === 'playing' ? clamp((1 - timeScale) / (1 - CONFIG.SLOW_MO_SCALE), 0, 1) : 0;
    slowMoVignette.style.opacity = vignetteAlpha.toFixed(3);
  }

  /* =========================================================================
   *  RENDERING
   * ========================================================================= */
  function drawBackground() {
    const grad = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.36,
      20,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.8
    );
    grad.addColorStop(0, '#0f1728');
    grad.addColorStop(0.58, '#090e1a');
    grad.addColorStop(1, '#05080f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle deep arcade dots
    for (const d of bgDots) {
      const pulse = 0.72 + 0.28 * Math.sin(elapsedReal * 1.1 + d.phase);
      ctx.fillStyle = `rgba(145, 200, 255, ${(d.a * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle slow-mo concentric focus pulse around player ball
    if (state === 'playing' && timeScale < 0.92) {
      const intensity = clamp((1 - timeScale) / (1 - CONFIG.SLOW_MO_SCALE), 0, 1);
      const pulseR = ball.r + 22 + Math.sin(elapsedReal * 7) * 5;
      ctx.save();
      ctx.strokeStyle = `rgba(45, 232, 255, ${(0.22 * intensity).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, pulseR, elapsedReal * 1.2, elapsedReal * 1.2 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawArenaBorders() {
    const x1 = arena.x;
    const y1 = arena.y;
    const x2 = arena.right;
    const y2 = arena.bottom;

    // Base crisp rounded border rail
    ctx.save();
    ctx.strokeStyle = 'rgba(72, 128, 178, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x1, y1, arena.w, arena.h, 14);
    ctx.stroke();

    // Floor accent line so combo-reset ground reads unmistakably
    ctx.strokeStyle = 'rgba(45, 232, 255, 0.24)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1 + 14, y2);
    ctx.lineTo(x2 - 14, y2);
    ctx.stroke();

    // Reactive neon wall impact flashes
    const drawEdgeFlash = (val, ax, ay, bx, by, color) => {
      if (val <= 0.01) return;
      ctx.strokeStyle = color;
      ctx.globalAlpha = clamp(val, 0, 1);
      ctx.lineWidth = 2.5 + val * 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 16 * val;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    drawEdgeFlash(wallFlash.left, x1, y1 + 12, x1, y2 - 12, '#2de8ff');
    drawEdgeFlash(wallFlash.right, x2, y1 + 12, x2, y2 - 12, '#2de8ff');
    drawEdgeFlash(wallFlash.top, x1 + 12, y1, x2 - 12, y1, '#2de8ff');
    drawEdgeFlash(wallFlash.bottom, x1 + 12, y2, x2 - 12, y2, '#62f5d0');
    ctx.restore();
  }

  function drawTarget(t) {
    const spawnT = clamp(t.spawnAge / CONFIG.SPAWN_GRACE_SEC, 0, 1);
    // Elastic pop-in
    const popScale = spawnT < 1
      ? spawnT < 0.72
        ? lerp(0.05, 1.14, spawnT / 0.72)
        : lerp(1.14, 1, (spawnT - 0.72) / 0.28)
      : 1;

    // Gentle expire flash in final 1.8s
    let alpha = spawnT < 1 ? lerp(0.25, 1, spawnT) : 1;
    const remaining = t.maxLife - t.life;
    if (remaining < 1.8 && Number.isFinite(remaining)) {
      alpha *= 0.45 + 0.55 * Math.abs(Math.sin(elapsedReal * 9));
    }

    const bobY = Math.sin(t.bobPhase) * t.bobAmp;
    const r = t.radius * popScale;

    ctx.save();
    ctx.translate(t.x, t.y + bobY);
    ctx.globalAlpha = alpha;

    // Gold halo pulse
    if (t.kind === 'gold') {
      const aura = 1 + 0.14 * Math.sin(elapsedReal * 6 + t.bobPhase);
      ctx.strokeStyle = 'rgba(255, 203, 43, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.3 * aura, 0, Math.PI * 2);
      ctx.stroke();
    } else if (t.kind === 'hazard' && spawnT >= 1) {
      const aura = 1 + 0.1 * Math.sin(elapsedReal * 8 + t.bobPhase);
      ctx.strokeStyle = 'rgba(255, 59, 92, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.22 * aura, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(t.angle);
    ctx.shadowColor = t.glow;
    ctx.shadowBlur = t.kind === 'gold' ? 18 : 12;
    ctx.fillStyle = t.fill;
    ctx.strokeStyle = t.color;
    ctx.lineWidth = t.kind === 'gold' ? 3 : 2.6;
    ctx.lineJoin = 'round';

    const buildPath = (radius) => {
      ctx.beginPath();
      if (t.shape === 'circle') {
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
      } else {
        const sides = t.shape === 'square' ? 4 : 3;
        const offset = sides === 4 ? Math.PI * 0.25 : -Math.PI * 0.5;
        for (let i = 0; i < sides; i++) {
          const a = offset + (i * Math.PI * 2) / sides;
          const px = Math.cos(a) * radius;
          const py = Math.sin(a) * radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    };

    buildPath(r);
    ctx.fill();
    ctx.stroke();

    // Inner graphic mark for instant readability
    ctx.shadowBlur = 0;
    if (t.kind === 'hazard') {
      ctx.rotate(-t.angle);
      ctx.strokeStyle = '#ff6d86';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      const xSize = Math.max(4.5, r * 0.34);
      ctx.beginPath();
      ctx.moveTo(-xSize, -xSize);
      ctx.lineTo(xSize, xSize);
      ctx.moveTo(xSize, -xSize);
      ctx.lineTo(-xSize, xSize);
      ctx.stroke();
    } else if (t.kind === 'gold') {
      ctx.fillStyle = '#fff0a6';
      ctx.beginPath();
      const s = r * 0.34;
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.72, 0);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.72, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      // Crisp inner highlight outline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.25;
      buildPath(r * 0.54);
      ctx.stroke();
    }

    // Subtle telegraph ring while spawning
    if (spawnT < 1) {
      ctx.rotate(-t.angle);
      ctx.strokeStyle = t.color;
      ctx.globalAlpha = (1 - spawnT) * 0.85;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, t.radius * (1.85 - 0.65 * spawnT), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawAimAndTrajectory() {
    if (!drag.active || state !== 'playing') return;

    const pts = computeTrajectoryPoints();

    // Dotted ballistic trajectory extending cleanly away from the player ball
    if (pts.length > 0) {
      ctx.save();
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const t = i / Math.max(1, pts.length - 1);
        const alpha = (1 - t * 0.82) * (pt.bounced ? 0.62 : 0.95);
        const dotR = lerp(4.2, 1.8, t);

        ctx.fillStyle = pt.bounced
          ? `rgba(158, 255, 77, ${alpha.toFixed(3)})`
          : `rgba(45, 232, 255, ${alpha.toFixed(3)})`;
        ctx.shadowColor = pt.bounced ? 'rgba(158, 255, 77, 0.5)' : 'rgba(45, 232, 255, 0.6)';
        ctx.shadowBlur = 8 * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Finger anchor + pull puck indicator anywhere user touched
    const dx = drag.currX - drag.anchorX;
    const dy = drag.currY - drag.anchorY;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, CONFIG.MAX_DRAG_DISTANCE);
    const puckX = dist > 0.1 ? drag.anchorX + (dx / dist) * clampedDist : drag.anchorX;
    const puckY = dist > 0.1 ? drag.anchorY + (dy / dist) * clampedDist : drag.anchorY;

    ctx.save();
    // Anchor ring
    ctx.strokeStyle = 'rgba(200, 238, 255, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(drag.anchorX, drag.anchorY, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Tension cord
    if (dist > 4) {
      ctx.strokeStyle = drag.valid
        ? `rgba(45, 232, 255, ${lerp(0.35, 0.85, drag.power).toFixed(3)})`
        : 'rgba(160, 190, 215, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(drag.anchorX, drag.anchorY);
      ctx.lineTo(puckX, puckY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Dragged puck
    ctx.fillStyle = drag.valid ? 'rgba(45, 232, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)';
    ctx.strokeStyle = drag.valid ? '#2de8ff' : 'rgba(200, 220, 240, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(puckX, puckY, drag.valid ? 10 + drag.power * 3 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBall() {
    if (!ball.alive) return;

    // Velocity neon ribbon trail
    if (ball.trail.length > 1) {
      const trailColor = combo >= 7 ? '255, 118, 80' : combo >= 4 ? '255, 203, 43' : '45, 232, 255';
      const pts = ball.trail;
      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i < pts.length; i++) {
        const curr = pts[i];
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        const t = i / Math.max(1, pts.length - 1);
        const halfW = ball.r * 0.72 * t;
        leftPts.push({ x: curr.x + nx * halfW, y: curr.y + ny * halfW });
        rightPts.push({ x: curr.x - nx * halfW, y: curr.y - ny * halfW });
      }
      const tail = pts[0];
      const head = pts[pts.length - 1];
      const trailGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      trailGrad.addColorStop(0, `rgba(${trailColor}, 0)`);
      trailGrad.addColorStop(1, `rgba(${trailColor}, 0.56)`);

      ctx.save();
      ctx.fillStyle = trailGrad;
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) {
        ctx.lineTo(leftPts[i].x, leftPts[i].y);
      }
      for (let i = rightPts.length - 1; i >= 0; i--) {
        ctx.lineTo(rightPts[i].x, rightPts[i].y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Main player ball with squash & stretch
    const haloColor = combo >= 7 ? '#ff6b4a' : combo >= 4 ? '#ffcb2b' : '#2de8ff';
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.squashAngle);
    ctx.scale(ball.squashX, ball.squashY);

    ctx.shadowColor = haloColor;
    ctx.shadowBlur = combo >= 4 ? 24 : 16;

    // Outer neon ring + bright core
    const g = ctx.createRadialGradient(-ball.r * 0.28, -ball.r * 0.3, 1, 0, 0, ball.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#d9f8ff');
    g.addColorStop(1, haloColor);

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, ball.r - 0.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawFX() {
    // Expanding shockwave rings
    for (const ring of rings) {
      const t = ring.age / ring.duration;
      const ease = 1 - Math.pow(1 - t, 3);
      const r = lerp(ring.startR, ring.endR, ease);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.lineWidth * (1 - t * 0.7);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles & geometric shards
    for (const p of particles) {
      const t = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * t);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      if (p.shape === 'dot') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45 * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const s = p.size * (1 - t * 0.35);
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.75, s * 0.65);
        ctx.lineTo(-s * 0.85, s * 0.4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating score / combo popups
    for (const pop of popups) {
      const t = pop.age / pop.maxLife;
      const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      const scalePop = t < 0.14 ? lerp(0.55, 1.18, t / 0.14) : lerp(1.18, 1, Math.min(1, (t - 0.14) / 0.16));

      ctx.save();
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale * scalePop, pop.scale * scalePop);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 18px ui-monospace, Menlo, Consolas, monospace';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);

      if (pop.subtext) {
        ctx.font = '800 12px ui-monospace, Menlo, Consolas, monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(pop.subtext, 0, -16);
      }
      ctx.restore();
    }
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawBackground();
    drawArenaBorders();
    for (const t of targets) {
      drawTarget(t);
    }
    drawAimAndTrajectory();
    drawBall();
    drawFX();

    ctx.restore();
  }

  /* =========================================================================
   *  BOOT & RAF LOOP
   * ========================================================================= */
  let lastFrameTime = performance.now();

  function frame(now) {
    const rawDt = Math.max(0, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    update(rawDt);
    render();
    requestAnimationFrame(frame);
  }

  function init() {
    resize();
    updateMuteUI();
    updateMenuStats();
    seedInitialBoard(true);
    updateHUD();

    window.addEventListener('resize', resize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
    }

    lastFrameTime = performance.now();
    requestAnimationFrame(frame);
  }

  init();
})();
