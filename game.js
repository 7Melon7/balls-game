(() => {
  'use strict';

  /* =========================================================================
   *  BALLS? — MILESTONE 2 OPEN-WORLD CONFIGURATION
   *  Tweak world size, physics, slow-mo, Juice, enemies, bosses, & shop here.
   * ========================================================================= */
  const CONFIG = {
    // --- World Dimensions ---
    WORLD_W: 4800,
    WORLD_H: 2400,
    LAVA_HEIGHT: 112,              // glowing lava floor height from bottom
    CEILING_BOUNCE: 0.72,
    WALL_BOUNCE: 0.82,
    LAVA_DAMAGE: 22,
    LAVA_LAUNCH_VY: -1020,         // energetic upward bounce when touching lava

    // --- Player Ball Physics ---
    BALL_RADIUS: 14,
    GRAVITY: 1360,
    AIR_DRAG: 0.16,
    SOLID_BOUNCE: 0.8,
    SAFE_FLOOR_BOUNCE: 0.56,
    SAFE_FLOOR_FRICTION: 4.0,
    GROUNDED_VY_THRESHOLD: 95,
    BUMPER_BOUNCE_SPEED: 1080,
    MAX_BALL_SPEED: 1750,
    MIN_ENEMY_BOUNCE_SPEED: 480,
    ENEMY_BOUNCE: 0.92,
    PLAYER_IFRAMES_SEC: 0.95,

    // --- Camera ---
    CAM_FOLLOW_SPEED: 7.5,
    CAM_LOOK_AHEAD: 0.24,
    CAM_LOOK_AHEAD_MAX: 185,
    CAM_ZOOM_SPEED: 3.6,
    CAM_SPEED_ZOOM_OUT: 0.24,      // max extra zoom-out fraction at high speed

    // --- Slingshot Aiming ---
    MIN_DRAG_DISTANCE: 16,
    MAX_DRAG_DISTANCE: 140,
    MIN_LAUNCH_SPEED: 500,
    MAX_LAUNCH_SPEED: 1360,
    TRAJECTORY_DOTS: 17,
    TRAJECTORY_STEP_SEC: 0.036,
    TRAJECTORY_MAX_BOUNCES: 1,

    // --- Bullet-Time & Juice ---
    SLOW_MO_SCALE: 0.18,
    SLOW_MO_BLEND_SPEED: 18,
    JUICE_MIN_TO_AIM: 6,
    JUICE_DRAIN_PER_SEC_AIM: 32,
    JUICE_LAUNCH_COST: 9,
    JUICE_REFILL_SAFE_PER_SEC: 68,
    HP_HEAL_SAFE_PER_SEC: 13,

    // --- Safe Hub & Portals ---
    HUB_X: 2400,
    HUB_Y: 1420,
    HUB_SAFE_RADIUS: 420,          // enemy spawn exclusion around hub center
    PORTAL_RADIUS: 34,
    PORTAL_COOLDOWN_SEC: 1.35,

    // --- Enemies ---
    MAX_WORLD_ENEMIES: 38,
    ENEMY_RESPAWN_CHECK_SEC: 0.45,
    SHOOTER_RANGE: 640,
    SHOOTER_WINDUP_SEC: 0.78,
    SHOOTER_COOLDOWN_SEC: 2.35,
    PROJECTILE_SPEED: 290,
    PROJECTILE_DAMAGE: 16,

    // --- Bosses ---
    BOSS_ZONE_RADIUS: 520,
    BOSS_LEFT_X: 430,
    BOSS_LEFT_Y: 1220,
    BOSS_LEFT_HP: 520,
    BOSS_RIGHT_X: 4370,
    BOSS_RIGHT_Y: 1220,
    BOSS_RIGHT_HP: 640,
    BOSS_CONTACT_DAMAGE: 20,
    BOSS_BULLET_DAMAGE: 18,

    // --- Sub-stepping & FX ---
    MAX_FRAME_DT: 0.05,
    SUBSTEP_DIST_FACTOR: 0.25,
    MIN_SUBSTEPS: 2,
    MAX_SUBSTEPS: 28,
    HITSTOP_HIT_SEC: 0.03,
    HITSTOP_KILL_SEC: 0.045,
    HITSTOP_BOSS_SEC: 0.14,
    HITSTOP_DEATH_SEC: 0.24,
    DEATH_OVERLAY_DELAY_SEC: 0.68,
    SHAKE_DECAY: 28,
    TRAIL_MAX_POINTS: 22,
    MAX_PARTICLES: 180,

    // --- Saves ---
    STORAGE_KEY: 'balls_game_save_v2',
    LEGACY_KEY_M1: 'balls_game_m1_save_v1',
  };

  /* =========================================================================
   *  UPGRADES & SHAPES CATALOG
   * ========================================================================= */
  const UPGRADES = [
    {
      id: 'damage',
      name: 'Impact Damage',
      desc: 'Smash tough enemies & bosses faster',
      base: 30,
      step: 14,
      maxLevel: 8,
      costs: [25, 45, 75, 115, 165, 225, 300],
      fmt: (lv) => `${30 + (lv - 1) * 14} DMG`,
    },
    {
      id: 'maxJuice',
      name: 'Max Juice',
      desc: 'Longer bullet-time & more shots',
      base: 100,
      step: 22,
      maxLevel: 8,
      costs: [20, 40, 65, 100, 145, 200, 270],
      fmt: (lv) => `${100 + (lv - 1) * 22} MAX`,
    },
    {
      id: 'maxHp',
      name: 'Hull HP',
      desc: 'Survive more hits & lava dips',
      base: 100,
      step: 25,
      maxLevel: 8,
      costs: [25, 50, 80, 120, 175, 240, 320],
      fmt: (lv) => `${100 + (lv - 1) * 25} HP`,
    },
    {
      id: 'launchPower',
      name: 'Launch Power',
      desc: 'Fly faster across the map',
      base: 1,
      step: 0.09,
      maxLevel: 6,
      costs: [35, 70, 120, 185, 260],
      fmt: (lv) => `${Math.round((1 + (lv - 1) * 0.09) * 100)}%`,
    },
    {
      id: 'rewardMult',
      name: 'Coin & Pts Mult',
      desc: 'Multiply all coins and score',
      base: 1,
      step: 0.25,
      maxLevel: 6,
      costs: [40, 85, 145, 220, 320],
      fmt: (lv) => `${(1 + (lv - 1) * 0.25).toFixed(2)}x`,
    },
  ];

  const SHAPES = [
    {
      id: 'circle',
      name: 'Circle',
      cost: 0,
      bossUnlock: null,
      note: 'Classic orb',
      svg: `<svg viewBox="0 0 36 36" width="32" height="32"><circle cx="18" cy="18" r="12" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.5"/></svg>`,
    },
    {
      id: 'triangle',
      name: 'Triangle',
      cost: 60,
      bossUnlock: null,
      note: '60 coins',
      svg: `<svg viewBox="0 0 36 36" width="32" height="32"><polygon points="18,5 30,28 6,28" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    },
    {
      id: 'square',
      name: 'Square',
      cost: 150,
      bossUnlock: 'left',
      note: 'Beat Blocky or 150c',
      svg: `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="7" y="7" width="22" height="22" rx="3" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.5"/></svg>`,
    },
    {
      id: 'hexagon',
      name: 'Hexagon',
      cost: 240,
      bossUnlock: 'right',
      note: 'Beat Orbis or 240c',
      svg: `<svg viewBox="0 0 36 36" width="32" height="32"><polygon points="18,4 30,11 30,25 18,32 6,25 6,11" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    },
  ];

  /* =========================================================================
   *  DOM REFERENCES
   * ========================================================================= */
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const canvasWrap = document.getElementById('canvasWrap');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const miniCtx = minimapCanvas.getContext('2d');

  const slowMoVignette = document.getElementById('slowMoVignette');
  const damageVignette = document.getElementById('damageVignette');
  const safeIndicator = document.getElementById('safeIndicator');
  const aimHint = document.getElementById('aimHint');
  const aimHintText = document.getElementById('aimHintText');

  const scoreValueEl = document.getElementById('scoreValue');
  const comboBadgeEl = document.getElementById('comboBadge');
  const comboValueEl = document.getElementById('comboValue');
  const coinsValueEl = document.getElementById('coinsValue');
  const trophyLeftEl = document.getElementById('trophyLeft');
  const trophyRightEl = document.getElementById('trophyRight');
  const zoneTagEl = document.getElementById('zoneTag');
  const rematchBtn = document.getElementById('rematchBtn');

  const hpFillEl = document.getElementById('hpFill');
  const hpNumEl = document.getElementById('hpNum');
  const hpTrackEl = document.getElementById('hpTrack');
  const juiceTrackEl = document.getElementById('juiceTrack');
  const juiceFillEl = document.getElementById('juiceFill');

  const bossHudEl = document.getElementById('bossHud');
  const bossNameLabelEl = document.getElementById('bossNameLabel');
  const bossHpTextEl = document.getElementById('bossHpText');
  const bossBarFillEl = document.getElementById('bossBarFill');

  const hudShopBtn = document.getElementById('hudShopBtn');
  const muteBtn = document.getElementById('muteBtn');
  const iconSoundOn = document.getElementById('iconSoundOn');
  const iconSoundOff = document.getElementById('iconSoundOff');
  const pauseBtn = document.getElementById('pauseBtn');

  const startOverlay = document.getElementById('startOverlay');
  const startBestValueEl = document.getElementById('startBestValue');
  const startCoinsValueEl = document.getElementById('startCoinsValue');
  const startBossesValueEl = document.getElementById('startBossesValue');
  const playBtn = document.getElementById('playBtn');
  const startShopBtn = document.getElementById('startShopBtn');

  const pauseOverlay = document.getElementById('pauseOverlay');
  const aimPullBtn = document.getElementById('aimPullBtn');
  const aimPushBtn = document.getElementById('aimPushBtn');
  const pauseMuteBtn = document.getElementById('pauseMuteBtn');
  const resumeBtn = document.getElementById('resumeBtn');
  const pauseShopBtn = document.getElementById('pauseShopBtn');
  const hubBtn = document.getElementById('hubBtn');
  const restartRunBtn = document.getElementById('restartRunBtn');

  const shopOverlay = document.getElementById('shopOverlay');
  const shopCoinsValueEl = document.getElementById('shopCoinsValue');
  const closeShopBtn = document.getElementById('closeShopBtn');
  const tabUpgrades = document.getElementById('tabUpgrades');
  const tabShapes = document.getElementById('tabShapes');
  const upgradesPanel = document.getElementById('upgradesPanel');
  const shapesPanel = document.getElementById('shapesPanel');
  const shopAimPullBtn = document.getElementById('shopAimPullBtn');
  const shopAimPushBtn = document.getElementById('shopAimPushBtn');

  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const newBestBadgeEl = document.getElementById('newBestBadge');
  const finalScoreValueEl = document.getElementById('finalScoreValue');
  const finalBestValueEl = document.getElementById('finalBestValue');
  const finalComboValueEl = document.getElementById('finalComboValue');
  const finalRunCoinsValueEl = document.getElementById('finalRunCoinsValue');
  const finalTotalCoinsValueEl = document.getElementById('finalTotalCoinsValue');
  const retryBtn = document.getElementById('retryBtn');
  const goShopBtn = document.getElementById('goShopBtn');

  /* =========================================================================
   *  SAVE SYSTEM WITH SEAMLESS MILESTONE 1 -> MILESTONE 2 MIGRATION
   * ========================================================================= */
  function defaultSave() {
    return {
      bestScore: 0,
      coins: 0,
      muted: false,
      aimStyle: 'pull',
      selectedShape: 'circle',
      unlockedShapes: ['circle'],
      upgrades: {
        damage: 1,
        maxJuice: 1,
        maxHp: 1,
        launchPower: 1,
        rewardMult: 1,
      },
      defeatedBosses: {
        left: false,
        right: false,
      },
    };
  }

  function sanitizeSave(raw) {
    const d = defaultSave();
    if (!raw || typeof raw !== 'object') return d;
    d.bestScore = Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(raw.bestScore)) : 0;
    d.coins = Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : 0;
    d.muted = Boolean(raw.muted);
    d.aimStyle = raw.aimStyle === 'push' ? 'push' : 'pull';

    if (Array.isArray(raw.unlockedShapes)) {
      const validIds = new Set(SHAPES.map((s) => s.id));
      const cleaned = raw.unlockedShapes.filter((id) => validIds.has(id));
      if (!cleaned.includes('circle')) cleaned.unshift('circle');
      d.unlockedShapes = Array.from(new Set(cleaned));
    }
    d.selectedShape = d.unlockedShapes.includes(raw.selectedShape) ? raw.selectedShape : 'circle';

    if (raw.upgrades && typeof raw.upgrades === 'object') {
      for (const u of UPGRADES) {
        const val = Number(raw.upgrades[u.id]);
        d.upgrades[u.id] = Number.isFinite(val) ? clamp(Math.floor(val), 1, u.maxLevel) : 1;
      }
    }

    if (raw.defeatedBosses && typeof raw.defeatedBosses === 'object') {
      d.defeatedBosses.left = Boolean(raw.defeatedBosses.left);
      d.defeatedBosses.right = Boolean(raw.defeatedBosses.right);
    }
    return d;
  }

  function loadSave() {
    try {
      const v2 = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (v2) {
        return sanitizeSave(JSON.parse(v2));
      }
      // Migrate Milestone 1 save cleanly without losing coins or best score
      const v1 = localStorage.getItem(CONFIG.LEGACY_KEY_M1);
      if (v1) {
        const migrated = sanitizeSave(JSON.parse(v1));
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (_) {}
    return defaultSave();
  }

  function persistSave() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  const save = loadSave();

  function getPlayerDamage() {
    return 30 + (save.upgrades.damage - 1) * 14;
  }
  function getMaxJuice() {
    return 100 + (save.upgrades.maxJuice - 1) * 22;
  }
  function getMaxHp() {
    return 100 + (save.upgrades.maxHp - 1) * 25;
  }
  function getLaunchMult() {
    return 1 + (save.upgrades.launchPower - 1) * 0.09;
  }
  function getRewardMult() {
    return 1 + (save.upgrades.rewardMult - 1) * 0.25;
  }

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
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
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

    function noise(duration, gainPeak, cutoff = 1800) {
      if (!ready()) return;
      try {
        const count = Math.floor(audioCtx.sampleRate * duration);
        const buf = audioCtx.createBuffer(1, count, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / count);
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoff, audioCtx.currentTime);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(gainPeak, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        src.start();
      } catch (_) {}
    }

    const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

    return {
      unlock,
      aimStart() { tone('sine', 235, 130, 0.09, 0.05); },
      launch(power) {
        const p = 0.65 + power * 0.55;
        tone('triangle', 165 * p, 520 * p, 0.14, 0.11);
        noise(0.08, 0.04 * power, 1600);
      },
      bounce(intensity) {
        const v = clamp(intensity, 0.12, 1);
        tone('sine', 120 + v * 95, 52, 0.08, 0.075 * v);
      },
      bumper() {
        tone('triangle', 260, 740, 0.16, 0.12);
        tone('sine', 520, 980, 0.12, 0.06, 0.02);
      },
      hitEnemy(combo, killed) {
        const step = SCALE[Math.min(combo - 1, SCALE.length - 1)];
        const base = 310 * Math.pow(2, step / 12);
        if (killed) {
          tone('triangle', base, base * 1.5, 0.14, 0.13);
          tone('sine', base * 2, base * 2.1, 0.11, 0.05, 0.018);
          noise(0.06, 0.04, 2600);
        } else {
          tone('square', base * 0.6, base * 0.42, 0.08, 0.07);
        }
      },
      hitGold(combo) {
        const step = SCALE[Math.min(combo - 1, SCALE.length - 1)];
        const base = 440 * Math.pow(2, step / 12);
        tone('sine', base, base * 1.02, 0.18, 0.11, 0);
        tone('triangle', base * 1.25, base * 1.3, 0.2, 0.1, 0.045);
        tone('sine', base * 1.5, base * 1.55, 0.24, 0.1, 0.09);
      },
      hitBoss() {
        tone('sawtooth', 140, 72, 0.14, 0.1);
        noise(0.07, 0.06, 1200);
      },
      bossKill() {
        [0, 0.07, 0.14, 0.22, 0.31].forEach((d, i) => {
          const f = [261, 330, 392, 523, 659][i];
          tone('triangle', f, f * 1.03, 0.35, 0.12, d);
        });
        noise(0.45, 0.12, 1100);
      },
      portal() {
        tone('sine', 280, 920, 0.26, 0.1);
        tone('triangle', 560, 240, 0.26, 0.06, 0.06);
      },
      lava() {
        tone('sawtooth', 180, 58, 0.32, 0.13);
        noise(0.28, 0.12, 850);
      },
      hurt() {
        tone('sawtooth', 190, 62, 0.22, 0.12);
        noise(0.14, 0.08, 1000);
      },
      shooterFire() {
        tone('square', 420, 180, 0.1, 0.045);
      },
      juiceEmpty() {
        tone('square', 185, 118, 0.08, 0.045);
      },
      buy() {
        tone('triangle', 480, 720, 0.11, 0.09);
        tone('sine', 720, 960, 0.14, 0.08, 0.055);
      },
      ui() {
        tone('sine', 520, 660, 0.055, 0.06);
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
   *  MATH & COLLISION HELPERS (Exact Circle vs Oriented Box)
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

  /**
   * Exact Circle vs Oriented Bounding Box (OBB) collision.
   * Returns { nx, ny, penetration } pointing from box -> circle, or null.
   */
  function circleVsOBB(cx, cy, cr, box) {
    const hw = box.w * 0.5;
    const hh = box.h * 0.5;
    const cos = Math.cos(-box.angle);
    const sin = Math.sin(-box.angle);

    const dx = cx - box.x;
    const dy = cy - box.y;
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;

    const closestX = clamp(lx, -hw, hw);
    const closestY = clamp(ly, -hh, hh);

    let dlx = lx - closestX;
    let dly = ly - closestY;
    const distSq = dlx * dlx + dly * dly;

    if (distSq > cr * cr) return null;

    let nxLocal;
    let nyLocal;
    let pen;

    if (distSq > 0.00001) {
      const dist = Math.sqrt(distSq);
      nxLocal = dlx / dist;
      nyLocal = dly / dist;
      pen = cr - dist;
    } else {
      // Center strictly inside box: push out along shallowest axis
      const overlapX = hw - Math.abs(lx);
      const overlapY = hh - Math.abs(ly);
      if (overlapX < overlapY) {
        nxLocal = lx >= 0 ? 1 : -1;
        nyLocal = 0;
        pen = overlapX + cr;
      } else {
        nxLocal = 0;
        nyLocal = ly >= 0 ? 1 : -1;
        pen = overlapY + cr;
      }
    }

    const wCos = Math.cos(box.angle);
    const wSin = Math.sin(box.angle);
    return {
      nx: nxLocal * wCos - nyLocal * wSin,
      ny: nxLocal * wSin + nyLocal * wCos,
      penetration: pen,
    };
  }

  function circleVsCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx;
    const dy = ay - by;
    const minDist = ar + br;
    const dSq = dx * dx + dy * dy;
    if (dSq > minDist * minDist) return null;
    const dist = Math.sqrt(dSq);
    if (dist > 0.0001) {
      return { nx: dx / dist, ny: dy / dist, penetration: minDist - dist };
    }
    return { nx: 0, ny: -1, penetration: minDist };
  }

  /* =========================================================================
   *  WORLD GEOMETRY (CENTER HUB, BRIDGES, WALLS, BUMPERS, PORTALS, CRYSTALS)
   * ========================================================================= */
  // Platform/Wall objects: { x (center), y (center), w, h, angle, kind: 'safe'|'wall'|'bumper' }
  const SOLIDS = [
    // --- CENTER SAFE HUB ---
    { x: 2400, y: 1470, w: 380, h: 30, angle: 0, kind: 'safe', label: 'HUB' },
    { x: 2050, y: 1240, w: 185, h: 24, angle: 0, kind: 'safe' },
    { x: 2750, y: 1240, w: 185, h: 24, angle: 0, kind: 'safe' },
    { x: 2400, y: 1020, w: 170, h: 22, angle: 0, kind: 'safe' },
    // Hub angled bumpers for stylish launches
    { x: 2205, y: 1620, w: 110, h: 22, angle: -0.45, kind: 'bumper' },
    { x: 2595, y: 1620, w: 110, h: 22, angle: 0.45, kind: 'bumper' },

    // --- WEST COMBAT ZONE (Leading to Blocky Square Boss) ---
    { x: 1640, y: 1580, w: 200, h: 26, angle: 0, kind: 'safe' },
    { x: 1780, y: 1100, w: 170, h: 24, angle: 0.35, kind: 'wall' },
    { x: 1520, y: 920, w: 165, h: 24, angle: -0.28, kind: 'wall' },
    { x: 1420, y: 1320, w: 130, h: 22, angle: 0.52, kind: 'bumper' },
    { x: 1340, y: 690, w: 210, h: 26, angle: 0, kind: 'safe' }, // West Sky Island
    { x: 1760, y: 600, w: 150, h: 22, angle: -0.35, kind: 'wall' },
    { x: 1220, y: 1760, w: 180, h: 24, angle: 0, kind: 'safe' },
    { x: 1060, y: 1180, w: 190, h: 26, angle: 0, kind: 'safe' }, // West Outpost
    { x: 960, y: 800, w: 130, h: 22, angle: 0.42, kind: 'bumper' },
    { x: 840, y: 1560, w: 160, h: 24, angle: -0.22, kind: 'wall' },
    { x: 430, y: 1680, w: 210, h: 26, angle: 0, kind: 'safe' }, // Left boss recovery ledge
    { x: 160, y: 1300, w: 100, h: 20, angle: 1.15, kind: 'bumper' },
    { x: 430, y: 680, w: 160, h: 22, angle: 0, kind: 'wall' },
    { x: 1980, y: 1920, w: 170, h: 22, angle: -0.25, kind: 'bumper' },
    { x: 1520, y: 1990, w: 170, h: 22, angle: 0.15, kind: 'bumper' },
    { x: 920, y: 1960, w: 180, h: 24, angle: 0, kind: 'safe' },

    // --- EAST COMBAT ZONE (Leading to Orbis Circle Boss) ---
    { x: 3160, y: 1580, w: 200, h: 26, angle: 0, kind: 'safe' },
    { x: 3020, y: 1100, w: 170, h: 24, angle: -0.35, kind: 'wall' },
    { x: 3280, y: 920, w: 165, h: 24, angle: 0.28, kind: 'wall' },
    { x: 3380, y: 1320, w: 130, h: 22, angle: -0.52, kind: 'bumper' },
    { x: 3460, y: 690, w: 210, h: 26, angle: 0, kind: 'safe' }, // East Sky Island
    { x: 3040, y: 600, w: 150, h: 22, angle: 0.35, kind: 'wall' },
    { x: 3580, y: 1760, w: 180, h: 24, angle: 0, kind: 'safe' },
    { x: 3740, y: 1180, w: 190, h: 26, angle: 0, kind: 'safe' }, // East Outpost
    { x: 3840, y: 800, w: 130, h: 22, angle: -0.42, kind: 'bumper' },
    { x: 3960, y: 1560, w: 160, h: 24, angle: 0.22, kind: 'wall' },
    { x: 4370, y: 1680, w: 210, h: 26, angle: 0, kind: 'safe' }, // Right boss recovery ledge
    { x: 4640, y: 1300, w: 100, h: 20, angle: -1.15, kind: 'bumper' },
    { x: 4370, y: 680, w: 160, h: 22, angle: 0, kind: 'wall' },
    { x: 2820, y: 1920, w: 170, h: 22, angle: 0.25, kind: 'bumper' },
    { x: 3280, y: 1990, w: 170, h: 22, angle: -0.15, kind: 'bumper' },
    { x: 3880, y: 1960, w: 180, h: 24, angle: 0, kind: 'safe' },

    // --- UPPER SKY ARCADE BRIDGE ---
    { x: 2400, y: 510, w: 220, h: 26, angle: 0, kind: 'safe' },
    { x: 2040, y: 420, w: 120, h: 20, angle: 0.24, kind: 'bumper' },
    { x: 2760, y: 420, w: 120, h: 20, angle: -0.24, kind: 'bumper' },

    // --- LOWER LAVA SAFETY BOUNCE ---
    { x: 2400, y: 2020, w: 190, h: 24, angle: 0, kind: 'bumper' },
  ];

  // Linked portal pairs (3 color-coded pairs = 6 glowing swirl portals)
  const PORTALS = [
    { id: 'hub_w', pairId: 'west_out', x: 2050, y: 1152, color: '#24f5b8', label: 'WEST' },
    { id: 'west_out', pairId: 'hub_w', x: 1060, y: 1092, color: '#24f5b8', label: 'HUB' },

    { id: 'hub_e', pairId: 'east_out', x: 2750, y: 1152, color: '#ffcb2b', label: 'EAST' },
    { id: 'east_out', pairId: 'hub_e', x: 3740, y: 1092, color: '#ffcb2b', label: 'HUB' },

    { id: 'sky_w', pairId: 'sky_e', x: 1340, y: 602, color: '#58baff', label: 'SKY E' },
    { id: 'sky_e', pairId: 'sky_w', x: 3460, y: 602, color: '#58baff', label: 'SKY W' },
  ];

  // Decorative glowing crystal clusters anchored cleanly above platforms
  const CRYSTALS = [];
  for (const s of SOLIDS) {
    if (s.kind === 'bumper') continue;
    const color =
      s.x < 1000
        ? '#ff4f6d'
        : s.x > 3800
          ? '#d46bff'
          : s.kind === 'safe'
            ? '#24f5b8'
            : '#38c9ff';
    const count = s.w > 220 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const ox = side * (s.w * 0.36 - (i >= 2 ? 26 : 0));
      const h = randRange(18, 34);
      CRYSTALS.push({
        x: s.x + ox,
        y: s.y - s.h * 0.5,
        h,
        w: h * 0.42,
        tilt: side * randRange(0.12, 0.34),
        color,
      });
    }
  }

  // Multi-layer parallax stars
  const STAR_LAYERS = [
    { factor: 0.14, stars: [] },
    { factor: 0.32, stars: [] },
    { factor: 0.56, stars: [] },
  ];
  for (let li = 0; li < STAR_LAYERS.length; li++) {
    const count = li === 0 ? 110 : li === 1 ? 85 : 55;
    for (let i = 0; i < count; i++) {
      STAR_LAYERS[li].stars.push({
        x: Math.random() * 2000,
        y: Math.random() * 1400,
        r: li === 0 ? randRange(0.6, 1.3) : li === 1 ? randRange(0.9, 1.8) : randRange(1.2, 2.3),
        a: li === 0 ? randRange(0.2, 0.48) : li === 1 ? randRange(0.32, 0.65) : randRange(0.45, 0.85),
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  // Solid hit flash trackers
  const solidFlash = new Map();

  function pointClearOfSolids(x, y, margin) {
    if (x < margin || x > CONFIG.WORLD_W - margin) return false;
    if (y < margin || y > CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT - margin) return false;
    for (const s of SOLIDS) {
      if (circleVsOBB(x, y, margin, s)) return false;
    }
    return true;
  }

  /* =========================================================================
   *  GAME STATE
   * ========================================================================= */
  let state = 'menu'; // 'menu' | 'playing' | 'paused' | 'dying' | 'gameover'
  let shopReturnState = 'menu';

  let dpr = 1;
  let viewW = 390;
  let viewH = 844;

  const cam = {
    x: CONFIG.HUB_X,
    y: CONFIG.HUB_Y - 120,
    zoom: 1,
    baseZoom: 1,
  };

  const player = {
    x: CONFIG.HUB_X,
    y: CONFIG.HUB_Y,
    vx: 0,
    vy: 0,
    r: CONFIG.BALL_RADIUS,
    angle: 0,
    angVel: 0,
    grounded: false,
    onSafe: false,
    hp: 100,
    juice: 100,
    iFrames: 0,
    portalCooldown: 0,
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

  let enemies = [];
  let projectiles = [];
  let particles = [];
  let rings = [];
  let popups = [];
  let bosses = {};

  let nextEntityId = 1;
  let score = 0;
  let runCoins = 0;
  let combo = 1;
  let maxCombo = 1;
  let lastComboShown = 1;
  let comboPopTimer = 0;
  let isNewBestRun = false;

  let timeScale = 1;
  let hitstopTimer = 0;
  let deathTimer = 0;
  let respawnCheckTimer = 0;
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;
  let damageFlash = 0;
  let elapsedReal = 0;
  let hasLaunchedOnce = false;
  let activeBossKey = null;
  let hudDirtyTimer = 0;

  /* =========================================================================
   *  BOSS DEFINITIONS
   * ========================================================================= */
  const BOSS_QUIPS = {
    left: [
      'WHO SENT THIS LITTLE ORB?!',
      'OW. MY CORNERS.',
      'STOP BOUNCING ON ME.',
      'IM TELLING DANI.',
      'RECTANGULAR RAGE!!',
    ],
    right: [
      'OH? YOU ACTUALLY MADE IT?',
      'NICE AIM, NERD.',
      'TOO SLOW!',
      'MY SPINNY ATTACK!!',
      'ROUNDEST BOSS WINS.',
    ],
  };

  function createBoss(key) {
    const isLeft = key === 'left';
    return {
      key,
      name: isLeft ? 'BLOCKY' : 'ORBIS',
      subtitle: isLeft ? 'SQUARE TITAN' : 'CIRCLE OVERLORD',
      homeX: isLeft ? CONFIG.BOSS_LEFT_X : CONFIG.BOSS_RIGHT_X,
      homeY: isLeft ? CONFIG.BOSS_LEFT_Y : CONFIG.BOSS_RIGHT_Y,
      x: isLeft ? CONFIG.BOSS_LEFT_X : CONFIG.BOSS_RIGHT_X,
      y: isLeft ? CONFIG.BOSS_LEFT_Y : CONFIG.BOSS_RIGHT_Y,
      vx: 0,
      vy: 0,
      r: isLeft ? 64 : 66,
      shape: isLeft ? 'square' : 'circle',
      color: isLeft ? '#ff4765' : '#e05cff',
      glow: isLeft ? 'rgba(255, 71, 101, 0.85)' : 'rgba(224, 92, 255, 0.85)',
      hp: isLeft ? CONFIG.BOSS_LEFT_HP : CONFIG.BOSS_RIGHT_HP,
      maxHp: isLeft ? CONFIG.BOSS_LEFT_HP : CONFIG.BOSS_RIGHT_HP,
      alive: true,
      engaged: false,
      angle: 0,
      phaseTimer: 1.6,
      attackState: 'idle', // 'idle' | 'telegraph_slam' | 'slam' | 'spiral'
      attackSubTimer: 0,
      targetX: 0,
      targetY: 0,
      hitFlash: 0,
      speech: '',
      speechTimer: 0,
      quipIndex: 0,
      bulletAngle: 0,
      spiralTick: 0,
    };
  }

  function sayBossQuip(boss, text = null) {
    const list = BOSS_QUIPS[boss.key];
    boss.speech = text || list[boss.quipIndex % list.length];
    boss.quipIndex++;
    boss.speechTimer = 3.2;
  }

  function initBosses() {
    bosses = {
      left: createBoss('left'),
      right: createBoss('right'),
    };
  }

  /* =========================================================================
   *  ENEMIES
   * ========================================================================= */
  function createEnemy(tier, x, y) {
    const id = nextEntityId++;
    if (tier === 'weak') {
      const shapes = ['circle', 'triangle', 'square'];
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const palette = {
        circle: ['#24f5b8', 'rgba(36, 245, 184, 0.2)'],
        square: ['#38c9ff', 'rgba(56, 201, 255, 0.2)'],
        triangle: ['#9eff4d', 'rgba(158, 255, 77, 0.18)'],
      };
      const [color, fill] = palette[shape];
      return {
        id,
        tier,
        shape,
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        r: randRange(18, 23),
        hp: 24,
        maxHp: 24,
        points: 10,
        coins: 2,
        juiceRefill: 24,
        color,
        fill,
        angle: Math.random() * Math.PI * 2,
        angVel: (Math.random() < 0.5 ? -1 : 1) * randRange(0.4, 1.2),
        bobPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
      };
    }

    if (tier === 'medium') {
      const isPurple = Math.random() < 0.5;
      return {
        id,
        tier,
        shape: isPurple ? 'hexagon' : 'square',
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        r: randRange(24, 29),
        hp: isPurple ? 82 : 68,
        maxHp: isPurple ? 82 : 68,
        points: 35,
        coins: 6,
        juiceRefill: 34,
        color: isPurple ? '#c86bff' : '#ff9233',
        fill: isPurple ? 'rgba(200, 107, 255, 0.22)' : 'rgba(255, 146, 51, 0.22)',
        angle: Math.random() * Math.PI * 2,
        angVel: (Math.random() < 0.5 ? -1 : 1) * randRange(0.5, 1.1),
        bobPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        dashTimer: randRange(1.2, 2.5),
      };
    }

    if (tier === 'shooter') {
      return {
        id,
        tier,
        shape: 'triangle',
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        r: 23,
        hp: 56,
        maxHp: 56,
        points: 60,
        coins: 10,
        juiceRefill: 42,
        color: '#ff3b5c',
        fill: 'rgba(255, 59, 92, 0.24)',
        angle: -Math.PI * 0.5,
        angVel: 0,
        bobPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        fireCooldown: randRange(1.0, CONFIG.SHOOTER_COOLDOWN_SEC),
        windup: 0,
      };
    }

    // Gold high-value target
    return {
      id,
      tier: 'gold',
      shape: 'diamond',
      x,
      y,
      homeX: x,
      homeY: y,
      vx: 0,
      vy: 0,
      r: 19,
      hp: 15,
      maxHp: 15,
      points: 80,
      coins: 18,
      juiceRefill: 55,
      color: '#ffcb2b',
      fill: 'rgba(255, 203, 43, 0.28)',
      angle: 0,
      angVel: 1.8,
      bobPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      healPlayer: 14,
    };
  }

  function spawnEnemyAnywhere(allowNearHub = false, avoidScreen = false) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const x = randRange(220, CONFIG.WORLD_W - 220);
      const y = randRange(160, CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT - 160);

      // Don't spawn right inside Boss homes
      if (Math.hypot(x - CONFIG.BOSS_LEFT_X, y - CONFIG.BOSS_LEFT_Y) < 220) continue;
      if (Math.hypot(x - CONFIG.BOSS_RIGHT_X, y - CONFIG.BOSS_RIGHT_Y) < 220) continue;

      if (!allowNearHub && Math.hypot(x - CONFIG.HUB_X, y - CONFIG.HUB_Y) < CONFIG.HUB_SAFE_RADIUS) {
        continue;
      }

      if (avoidScreen) {
        const hw = (viewW * 0.58) / cam.zoom;
        const hh = (viewH * 0.58) / cam.zoom;
        if (Math.abs(x - cam.x) < hw && Math.abs(y - cam.y) < hh) continue;
      }

      if (!pointClearOfSolids(x, y, 52)) continue;

      let tooClose = false;
      for (const e of enemies) {
        if (Math.hypot(x - e.x, y - e.y) < 115) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const distFromHub = Math.abs(x - CONFIG.HUB_X);
      const roll = Math.random();
      let tier = 'weak';
      if (roll < 0.1) {
        tier = 'gold';
      } else if (distFromHub > 760 && roll < 0.34) {
        tier = 'shooter';
      } else if (distFromHub > 460 && roll < 0.65) {
        tier = 'medium';
      }

      enemies.push(createEnemy(tier, x, y));
      return true;
    }
    return false;
  }

  function populateWorldEnemies() {
    enemies = [];
    // Friendly starter targets right around the Hub so first shot feels awesome!
    const starterPositions = [
      [CONFIG.HUB_X, CONFIG.HUB_Y - 210, 'weak'],
      [CONFIG.HUB_X - 210, CONFIG.HUB_Y - 120, 'weak'],
      [CONFIG.HUB_X + 210, CONFIG.HUB_Y - 120, 'weak'],
      [CONFIG.HUB_X - 165, CONFIG.HUB_Y - 310, 'gold'],
      [CONFIG.HUB_X + 165, CONFIG.HUB_Y - 310, 'weak'],
      [1820, 1460, 'weak'],
      [2980, 1460, 'weak'],
    ];
    for (const [sx, sy, tier] of starterPositions) {
      enemies.push(createEnemy(tier, sx, sy));
    }
    for (let i = enemies.length; i < CONFIG.MAX_WORLD_ENEMIES; i++) {
      spawnEnemyAnywhere(false, false);
    }
  }

  /* =========================================================================
   *  RESIZE & DPR SCALING
   * ========================================================================= */
  function resize() {
    const rect = canvasWrap.getBoundingClientRect();
    viewW = Math.max(240, rect.width);
    viewH = Math.max(320, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);

    // Base zoom gives generous space-world sightlines on both phones and desktops
    cam.baseZoom = clamp(Math.min(viewW / 480, viewH / 760), 0.72, 1.02);
    if (viewW >= 700) {
      cam.baseZoom = clamp(Math.min(viewW / 920, viewH / 680), 0.76, 1.0);
    }
    if (state === 'menu') {
      cam.zoom = cam.baseZoom;
    }
  }

  /* =========================================================================
   *  UI & SHOP RENDERING
   * ========================================================================= */
  function updateMuteUI() {
    muteBtn.setAttribute('aria-pressed', String(save.muted));
    iconSoundOn.classList.toggle('hidden', save.muted);
    iconSoundOff.classList.toggle('hidden', !save.muted);
    pauseMuteBtn.textContent = save.muted ? 'OFF' : 'ON';
    pauseMuteBtn.classList.toggle('muted', save.muted);
  }

  function updateAimStyleUI() {
    const isPull = save.aimStyle === 'pull';
    aimPullBtn.classList.toggle('active', isPull);
    aimPushBtn.classList.toggle('active', !isPull);
    shopAimPullBtn.classList.toggle('active', isPull);
    shopAimPushBtn.classList.toggle('active', !isPull);
    aimHintText.textContent = isPull ? 'PULL ANYWHERE & RELEASE' : 'PUSH ANYWHERE & RELEASE';
  }

  function updateMenuStats() {
    startBestValueEl.textContent = String(save.bestScore);
    startCoinsValueEl.textContent = String(save.coins);
    const defeatedCount = (save.defeatedBosses.left ? 1 : 0) + (save.defeatedBosses.right ? 1 : 0);
    startBossesValueEl.textContent = `${defeatedCount}/2`;
    coinsValueEl.textContent = String(save.coins);
    shopCoinsValueEl.textContent = String(save.coins);
    trophyLeftEl.classList.toggle('defeated', save.defeatedBosses.left);
    trophyRightEl.classList.toggle('defeated', save.defeatedBosses.right);
  }

  function updateHUD() {
    scoreValueEl.textContent = String(score);
    coinsValueEl.textContent = String(save.coins);
    shopCoinsValueEl.textContent = String(save.coins);

    const maxHp = getMaxHp();
    const hpPct = clamp(player.hp / maxHp, 0, 1);
    hpFillEl.style.transform = `scaleX(${hpPct})`;
    hpFillEl.classList.toggle('healing', player.onSafe && player.hp < maxHp);
    hpNumEl.textContent = String(Math.ceil(player.hp));
    hpTrackEl.setAttribute('aria-valuenow', String(Math.round(hpPct * 100)));

    const maxJ = getMaxJuice();
    const jPct = clamp(player.juice / maxJ, 0, 1);
    juiceFillEl.style.transform = `scaleX(${jPct})`;
    juiceTrackEl.setAttribute('aria-valuenow', String(Math.round(jPct * 100)));
    const lowJ = jPct < 0.24;
    juiceTrackEl.classList.toggle('low', lowJ);
    juiceFillEl.classList.toggle('low', lowJ);
    juiceFillEl.classList.toggle('aiming', drag.active);

    hudShopBtn.classList.toggle('highlight', player.onSafe && state === 'playing');
    safeIndicator.classList.toggle('hidden', !(player.onSafe && state === 'playing'));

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

    // Zone label
    let zone = 'SPACE';
    if (player.x < 960) zone = 'BLOCKY LAIR';
    else if (player.x > 3840) zone = 'ORBIS LAIR';
    else if (Math.abs(player.x - CONFIG.HUB_X) < 420 && Math.abs(player.y - CONFIG.HUB_Y) < 420) zone = 'SAFE HUB';
    else if (player.y < 760) zone = 'SKY BELT';
    else if (player.y > CONFIG.WORLD_H - 420) zone = 'LAVA RIM';
    else if (player.x < CONFIG.HUB_X) zone = 'WEST SECTOR';
    else zone = 'EAST SECTOR';
    zoneTagEl.textContent = zone;

    // Boss HUD bar & Rematch button
    const activeBoss = activeBossKey ? bosses[activeBossKey] : null;
    if (activeBoss && activeBoss.alive && state === 'playing') {
      bossHudEl.classList.remove('hidden');
      bossNameLabelEl.textContent = `${activeBoss.name} · ${activeBoss.subtitle}`;
      bossHpTextEl.textContent = `${Math.ceil(activeBoss.hp)} / ${activeBoss.maxHp}`;
      bossBarFillEl.style.transform = `scaleX(${clamp(activeBoss.hp / activeBoss.maxHp, 0, 1)})`;
      rematchBtn.classList.add('hidden');
    } else {
      bossHudEl.classList.add('hidden');
      const nearDeadBoss =
        state === 'playing' &&
        ((Math.hypot(player.x - CONFIG.BOSS_LEFT_X, player.y - CONFIG.BOSS_LEFT_Y) < CONFIG.BOSS_ZONE_RADIUS + 200 &&
          !bosses.left.alive) ||
          (Math.hypot(player.x - CONFIG.BOSS_RIGHT_X, player.y - CONFIG.BOSS_RIGHT_Y) < CONFIG.BOSS_ZONE_RADIUS + 200 &&
            !bosses.right.alive));
      rematchBtn.classList.toggle('hidden', !nearDeadBoss);
    }

    trophyLeftEl.classList.toggle('defeated', save.defeatedBosses.left);
    trophyRightEl.classList.toggle('defeated', save.defeatedBosses.right);
  }

  function renderShop() {
    shopCoinsValueEl.textContent = String(save.coins);

    // Upgrades list
    upgradesPanel.innerHTML = '';
    for (const u of UPGRADES) {
      const lv = save.upgrades[u.id];
      const maxed = lv >= u.maxLevel;
      const cost = maxed ? 0 : u.costs[lv - 1];
      const canAfford = save.coins >= cost;

      const row = document.createElement('div');
      row.className = 'upgrade-item';

      const pips = Array.from({ length: u.maxLevel }, (_, i) =>
        `<span class="pip${i < lv ? ' filled' : ''}"></span>`
      ).join('');

      row.innerHTML = `
        <div class="upgrade-meta">
          <div class="upgrade-title">${u.name} <span class="cyan-text">(${u.fmt(lv)})</span></div>
          <div class="upgrade-desc">${u.desc}</div>
          <div class="upgrade-pips">${pips}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `buy-btn${maxed ? ' maxed' : ''}`;
      btn.textContent = maxed ? 'MAX' : `${cost}c`;
      btn.disabled = maxed || !canAfford;
      btn.addEventListener('click', () => {
        if (maxed || save.coins < cost) return;
        Sound.unlock();
        save.coins -= cost;
        save.upgrades[u.id] = lv + 1;
        if (u.id === 'maxHp') player.hp = Math.min(getMaxHp(), player.hp + 25);
        if (u.id === 'maxJuice') player.juice = Math.min(getMaxJuice(), player.juice + 22);
        persistSave();
        Sound.buy();
        vibrate(14);
        renderShop();
        updateMenuStats();
        updateHUD();
      });

      row.appendChild(btn);
      upgradesPanel.appendChild(row);
    }

    // Shapes selector
    shapesPanel.innerHTML = '';
    for (const s of SHAPES) {
      const unlocked = save.unlockedShapes.includes(s.id);
      const equipped = save.selectedShape === s.id;
      const card = document.createElement('div');
      card.className = `shape-card${equipped ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="shape-preview">${s.svg}</div>
        <div class="shape-name">${s.name}</div>
        <div class="shape-note">${unlocked ? 'Unlocked' : s.note}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'shape-action-btn equipped';
        btn.textContent = 'EQUIPPED';
        btn.disabled = true;
      } else if (unlocked) {
        btn.className = 'shape-action-btn';
        btn.textContent = 'EQUIP';
        btn.addEventListener('click', () => {
          Sound.unlock();
          save.selectedShape = s.id;
          persistSave();
          Sound.ui();
          renderShop();
        });
      } else {
        btn.className = 'shape-action-btn buy';
        btn.textContent = `BUY ${s.cost}c`;
        btn.disabled = save.coins < s.cost;
        btn.addEventListener('click', () => {
          if (save.coins < s.cost) return;
          Sound.unlock();
          save.coins -= s.cost;
          save.unlockedShapes.push(s.id);
          save.selectedShape = s.id;
          persistSave();
          Sound.buy();
          vibrate(16);
          renderShop();
          updateMenuStats();
          updateHUD();
        });
      }
      card.appendChild(btn);
      shapesPanel.appendChild(card);
    }
  }

  function openShop(returnState) {
    Sound.unlock();
    Sound.ui();
    cancelDrag();
    shopReturnState = returnState;
    if (state === 'playing') {
      state = 'paused';
    }
    pauseOverlay.classList.add('hidden');
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    shopOverlay.classList.remove('hidden');
    updateAimStyleUI();
    renderShop();
  }

  function closeShop() {
    Sound.ui();
    shopOverlay.classList.add('hidden');
    if (shopReturnState === 'menu') {
      state = 'menu';
      startOverlay.classList.remove('hidden');
      updateMenuStats();
    } else if (shopReturnState === 'paused') {
      state = 'paused';
      pauseOverlay.classList.remove('hidden');
    } else if (shopReturnState === 'gameover') {
      state = 'gameover';
      gameOverOverlay.classList.remove('hidden');
    } else {
      state = 'playing';
    }
    updateHUD();
  }

  function flashJuiceEmpty() {
    juiceTrackEl.classList.remove('empty-flash');
    void juiceTrackEl.offsetWidth;
    juiceTrackEl.classList.add('empty-flash');
  }

  /* =========================================================================
   *  FX HELPERS
   * ========================================================================= */
  function addShake(amount) {
    shakeMag = Math.min(20, Math.max(shakeMag, amount));
  }
  function triggerSquash(nx, ny, amount) {
    player.squashAngle = Math.atan2(ny, nx);
    player.squashX = Math.max(0.6, 1 - amount);
    player.squashY = Math.min(1.45, 1 / player.squashX);
  }
  function spawnRing(x, y, startR, endR, color, duration = 0.28, lineWidth = 3) {
    rings.push({ x, y, startR, endR, color, age: 0, duration, lineWidth });
  }
  function spawnShatter(x, y, color, count, minS, maxS, shape = 'shard') {
    for (let i = 0; i < count; i++) {
      if (particles.length >= CONFIG.MAX_PARTICLES) particles.shift();
      const ang = (Math.PI * 2 * i) / count + randRange(-0.3, 0.3);
      const spd = randRange(minS, maxS);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(15, 90),
        size: randRange(3, 8),
        color,
        life: 0,
        maxLife: randRange(0.28, 0.62),
        angle: Math.random() * Math.PI * 2,
        vAngle: randRange(-10, 10),
        shape: i % 3 === 0 ? 'dot' : shape,
        gravity: 390,
      });
    }
  }
  function spawnPopup(x, y, text, color, scale = 1, subtext = '') {
    popups.push({
      x,
      y,
      vy: -76,
      text,
      subtext,
      color,
      scale,
      age: 0,
      maxLife: 0.78,
    });
  }

  /* =========================================================================
   *  PLAYER RESET & RUN LIFECYCLE
   * ========================================================================= */
  function placePlayerAtHub() {
    player.x = CONFIG.HUB_X;
    player.y = 1470 - 15 - player.r - 1;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.onSafe = true;
    player.trail = [];
    player.portalCooldown = 0.5;
    cam.x = player.x;
    cam.y = player.y - 70;
    cam.zoom = cam.baseZoom;
  }

  function startRun() {
    Sound.unlock();
    Sound.ui();
    vibrate(12);

    state = 'playing';
    score = 0;
    runCoins = 0;
    combo = 1;
    maxCombo = 1;
    lastComboShown = 1;
    isNewBestRun = false;
    activeBossKey = null;

    player.hp = getMaxHp();
    player.juice = getMaxJuice();
    player.iFrames = 0;
    player.alive = true;
    player.squashX = 1;
    player.squashY = 1;
    placePlayerAtHub();

    projectiles = [];
    particles = [];
    rings = [];
    popups = [];
    timeScale = 1;
    hitstopTimer = 0;
    deathTimer = 0;
    damageFlash = 0;
    shakeMag = 0;
    respawnCheckTimer = 0.6;

    initBosses();
    populateWorldEnemies();
    cancelDrag();

    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    shopOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    aimHint.classList.toggle('hidden', hasLaunchedOnce);

    updateAimStyleUI();
    updateHUD();
  }

  function damagePlayer(amount, knockNx = 0, knockNy = -1, knockSpeed = 420, isLava = false) {
    if (!player.alive || player.iFrames > 0 || state !== 'playing') return;

    player.hp = Math.max(0, player.hp - amount);
    player.iFrames = CONFIG.PLAYER_IFRAMES_SEC;
    damageFlash = 1;
    combo = 1;

    if (isLava) {
      player.vy = CONFIG.LAVA_LAUNCH_VY;
      // Nudge inward slightly near world edges
      if (player.x < 160) player.vx = Math.max(player.vx, 220);
      else if (player.x > CONFIG.WORLD_W - 160) player.vx = Math.min(player.vx, -220);
      player.grounded = false;
      player.onSafe = false;
      Sound.lava();
      spawnShatter(player.x, CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT, '#ff7b2b', 18, 120, 420, 'dot');
      spawnRing(player.x, CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT, 12, 90, '#ff452b', 0.36, 4);
      addShake(11);
      vibrate([30, 20, 35]);
    } else {
      player.vx = knockNx * knockSpeed;
      player.vy = knockNy * knockSpeed - 120;
      player.grounded = false;
      Sound.hurt();
      spawnShatter(player.x, player.y, '#ff3b5c', 10, 90, 260, 'shard');
      addShake(8.5);
      vibrate(28);
    }

    spawnPopup(player.x, player.y - 24, `-${amount}`, '#ff5d78', 1.12);

    if (player.hp <= 0) {
      triggerDeath();
    }
    updateHUD();
  }

  function triggerDeath() {
    state = 'dying';
    player.alive = false;
    cancelDrag();
    timeScale = 1;
    hitstopTimer = CONFIG.HITSTOP_DEATH_SEC;
    deathTimer = CONFIG.DEATH_OVERLAY_DELAY_SEC;

    Sound.bossKill();
    addShake(16);
    vibrate([50, 30, 90]);
    spawnRing(player.x, player.y, player.r, 120, '#ff3b5c', 0.48, 4);
    spawnShatter(player.x, player.y, '#ffffff', 22, 160, 520, 'shard');
    spawnShatter(player.x, player.y, '#ff3b5c', 20, 120, 440, 'shard');

    if (score > save.bestScore) {
      save.bestScore = score;
      isNewBestRun = true;
    }
    persistSave();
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

  function awardRewards(basePoints, baseCoins, x, y, color, isBig = false, sub = '') {
    const mult = getRewardMult();
    const pts = Math.round(basePoints * mult * combo);
    const coins = Math.max(1, Math.round(baseCoins * mult));
    score += pts;
    runCoins += coins;
    save.coins += coins;
    if (score > save.bestScore) {
      save.bestScore = score;
      isNewBestRun = true;
    }
    persistSave();
    spawnPopup(
      x,
      y - 10,
      `+${pts}`,
      color,
      isBig ? 1.32 : 1 + Math.min(0.28, (combo - 1) * 0.045),
      sub || `+${coins}c`
    );
  }

  /* =========================================================================
   *  INPUT: DRAG-ANYWHERE SLINGSHOT (PULL OR PUSH)
   * ========================================================================= */
  function computeDragVector() {
    const sign = save.aimStyle === 'push' ? 1 : -1;
    const dx = (drag.currX - drag.anchorX) * sign;
    const dy = (drag.currY - drag.anchorY) * sign;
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
    const speed = lerp(CONFIG.MIN_LAUNCH_SPEED, CONFIG.MAX_LAUNCH_SPEED, norm) * getLaunchMult();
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
      player.vx = vx;
      player.vy = vy;
      player.grounded = false;
      player.onSafe = false;
      hasLaunchedOnce = true;
      aimHint.classList.add('hidden');

      const cost = CONFIG.JUICE_LAUNCH_COST * (0.45 + 0.55 * power);
      player.juice = Math.max(0, player.juice - cost);

      const spd = Math.hypot(vx, vy) || 1;
      triggerSquash(-vx / spd, -vy / spd, 0.2 + power * 0.14);
      spawnRing(player.x, player.y, player.r * 0.9, player.r * (2.6 + power * 1.4), '#2de8ff', 0.22, 2.5);
      spawnShatter(player.x, player.y, '#2de8ff', 6, 40, 150, 'dot');
      addShake(2.2 + power * 3.5);
      Sound.launch(power);
      vibrate(10 + Math.round(power * 9));
      updateHUD();
    }

    if (autoReleased) {
      Sound.juiceEmpty();
      flashJuiceEmpty();
      vibrate(24);
    }
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    Sound.unlock();
    if (state !== 'playing' || drag.active) return;
    if (e.button !== undefined && e.button !== 0) return;

    if (player.juice < CONFIG.JUICE_MIN_TO_AIM) {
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

  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // UI Buttons Wiring
  function toggleMute() {
    save.muted = !save.muted;
    persistSave();
    updateMuteUI();
    if (!save.muted) {
      Sound.unlock();
      Sound.ui();
    }
  }
  function setAimStyle(style) {
    Sound.unlock();
    save.aimStyle = style === 'push' ? 'push' : 'pull';
    persistSave();
    Sound.ui();
    updateAimStyleUI();
  }

  muteBtn.addEventListener('click', toggleMute);
  pauseMuteBtn.addEventListener('click', toggleMute);

  aimPullBtn.addEventListener('click', () => setAimStyle('pull'));
  aimPushBtn.addEventListener('click', () => setAimStyle('push'));
  shopAimPullBtn.addEventListener('click', () => setAimStyle('pull'));
  shopAimPushBtn.addEventListener('click', () => setAimStyle('push'));

  playBtn.addEventListener('click', startRun);
  retryBtn.addEventListener('click', startRun);
  restartRunBtn.addEventListener('click', startRun);

  pauseBtn.addEventListener('click', () => {
    Sound.unlock();
    Sound.ui();
    if (state === 'playing') {
      cancelDrag();
      state = 'paused';
      pauseOverlay.classList.remove('hidden');
      updateMuteUI();
      updateAimStyleUI();
    } else if (state === 'paused' && shopOverlay.classList.contains('hidden')) {
      state = 'playing';
      pauseOverlay.classList.add('hidden');
    }
  });

  resumeBtn.addEventListener('click', () => {
    Sound.ui();
    pauseOverlay.classList.add('hidden');
    state = 'playing';
  });

  hubBtn.addEventListener('click', () => {
    Sound.ui();
    placePlayerAtHub();
    player.hp = Math.max(player.hp, Math.round(getMaxHp() * 0.5));
    player.juice = getMaxJuice();
    pauseOverlay.classList.add('hidden');
    state = 'playing';
    Sound.portal();
    spawnRing(player.x, player.y, 16, 110, '#24f5b8', 0.35, 3);
    updateHUD();
  });

  hudShopBtn.addEventListener('click', () => openShop(state === 'paused' ? 'paused' : 'playing'));
  startShopBtn.addEventListener('click', () => openShop('menu'));
  pauseShopBtn.addEventListener('click', () => openShop('paused'));
  goShopBtn.addEventListener('click', () => openShop('gameover'));
  closeShopBtn.addEventListener('click', closeShop);

  tabUpgrades.addEventListener('click', () => {
    Sound.ui();
    tabUpgrades.classList.add('active');
    tabUpgrades.setAttribute('aria-selected', 'true');
    tabShapes.classList.remove('active');
    tabShapes.setAttribute('aria-selected', 'false');
    upgradesPanel.classList.remove('hidden');
    shapesPanel.classList.add('hidden');
  });

  tabShapes.addEventListener('click', () => {
    Sound.ui();
    tabShapes.classList.add('active');
    tabShapes.setAttribute('aria-selected', 'true');
    tabUpgrades.classList.remove('active');
    tabUpgrades.setAttribute('aria-selected', 'false');
    shapesPanel.classList.remove('hidden');
    upgradesPanel.classList.add('hidden');
  });

  rematchBtn.addEventListener('click', () => {
    Sound.unlock();
    const dLeft = Math.hypot(player.x - CONFIG.BOSS_LEFT_X, player.y - CONFIG.BOSS_LEFT_Y);
    const dRight = Math.hypot(player.x - CONFIG.BOSS_RIGHT_X, player.y - CONFIG.BOSS_RIGHT_Y);
    const key = dLeft < dRight ? 'left' : 'right';
    bosses[key] = createBoss(key);
    bosses[key].engaged = true;
    sayBossQuip(bosses[key], 'ROUND TWO, HUH?!');
    Sound.bossKill();
    spawnRing(bosses[key].x, bosses[key].y, 30, 170, bosses[key].color, 0.45, 4);
    updateHUD();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM') {
      toggleMute();
    } else if (e.code === 'Escape') {
      if (!shopOverlay.classList.contains('hidden')) {
        closeShop();
      } else if (state === 'playing') {
        cancelDrag();
        state = 'paused';
        pauseOverlay.classList.remove('hidden');
      } else if (state === 'paused') {
        state = 'playing';
        pauseOverlay.classList.add('hidden');
      }
    } else if ((e.code === 'Space' || e.code === 'Enter') && (state === 'menu' || state === 'gameover')) {
      e.preventDefault();
      startRun();
    }
  });

  /* =========================================================================
   *  WORLD PHYSICS & COLLISIONS
   * ========================================================================= */
  function resolveWorldBounds() {
    const r = player.r;
    if (player.x - r < 0) {
      player.x = r;
      if (player.vx < 0) {
        player.vx = -player.vx * CONFIG.WALL_BOUNCE;
        triggerSquash(1, 0, 0.22);
        Sound.bounce(Math.abs(player.vx) / 1100);
      }
    } else if (player.x + r > CONFIG.WORLD_W) {
      player.x = CONFIG.WORLD_W - r;
      if (player.vx > 0) {
        player.vx = -player.vx * CONFIG.WALL_BOUNCE;
        triggerSquash(-1, 0, 0.22);
        Sound.bounce(Math.abs(player.vx) / 1100);
      }
    }

    if (player.y - r < 0) {
      player.y = r;
      if (player.vy < 0) {
        player.vy = -player.vy * CONFIG.CEILING_BOUNCE;
        triggerSquash(0, 1, 0.2);
        Sound.bounce(Math.abs(player.vy) / 1100);
      }
    }

    // Glowing Lava floor
    const lavaTop = CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT;
    if (player.y + r > lavaTop) {
      player.y = lavaTop - r;
      if (player.iFrames <= 0) {
        damagePlayer(CONFIG.LAVA_DAMAGE, 0, -1, 0, true);
      } else {
        player.vy = CONFIG.LAVA_LAUNCH_VY * 0.85;
        player.grounded = false;
      }
    }
  }

  function resolveSolids() {
    let landedSafe = false;
    let landedAny = false;

    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      const hit = circleVsOBB(player.x, player.y, player.r, s);
      if (!hit) continue;

      // Push out strictly outside surface to prevent sticking
      player.x += hit.nx * (hit.penetration + 0.08);
      player.y += hit.ny * (hit.penetration + 0.08);

      const vn = player.vx * hit.nx + player.vy * hit.ny;

      if (s.kind === 'bumper') {
        if (vn < 0) {
          player.vx -= 2 * vn * hit.nx;
          player.vy -= 2 * vn * hit.ny;
        }
        const spd = Math.hypot(player.vx, player.vy);
        const targetSpd = Math.max(spd, CONFIG.BUMPER_BOUNCE_SPEED * (0.9 + getLaunchMult() * 0.1));
        if (spd > 1) {
          player.vx = (player.vx / spd) * targetSpd;
          player.vy = (player.vy / spd) * targetSpd;
        } else {
          player.vx = hit.nx * targetSpd;
          player.vy = hit.ny * targetSpd;
        }
        player.grounded = false;
        player.onSafe = false;
        solidFlash.set(i, 1);
        triggerSquash(hit.nx, hit.ny, 0.34);
        spawnRing(player.x, player.y, 12, 62, '#9eff4d', 0.24, 3);
        addShake(5.5);
        Sound.bumper();
        vibrate(14);
        continue;
      }

      if (s.kind === 'safe' && hit.ny < -0.65) {
        if (vn < 0) {
          if (Math.abs(vn) > CONFIG.GROUNDED_VY_THRESHOLD) {
            player.vx -= (1 + CONFIG.SAFE_FLOOR_BOUNCE) * vn * hit.nx;
            player.vy -= (1 + CONFIG.SAFE_FLOOR_BOUNCE) * vn * hit.ny;
            if (Math.abs(vn) > 220) {
              triggerSquash(hit.nx, hit.ny, 0.2);
              Sound.bounce(Math.abs(vn) / 1200);
            }
          } else {
            player.vy = 0;
            landedAny = true;
            landedSafe = true;
          }
        } else {
          landedAny = true;
          landedSafe = true;
        }
        solidFlash.set(i, Math.max(solidFlash.get(i) || 0, 0.22));
      } else {
        if (vn < 0) {
          player.vx -= (1 + CONFIG.SOLID_BOUNCE) * vn * hit.nx;
          player.vy -= (1 + CONFIG.SOLID_BOUNCE) * vn * hit.ny;
          const impact = Math.abs(vn) / 1200;
          if (impact > 0.14) {
            triggerSquash(hit.nx, hit.ny, clamp(impact * 0.28, 0.08, 0.28));
            Sound.bounce(impact);
            addShake(impact * 3);
          }
        }
        solidFlash.set(i, Math.max(solidFlash.get(i) || 0, 0.75));
      }
    }

    // Foot-probe keeps resting on safe islands rock-solid (no heal/Juice flicker)
    if (!landedSafe && Math.abs(player.vy) < 42) {
      for (const s of SOLIDS) {
        if (s.kind !== 'safe') continue;
        const probe = circleVsOBB(player.x, player.y + 3, player.r, s);
        if (probe && probe.ny < -0.65) {
          landedAny = true;
          landedSafe = true;
          break;
        }
      }
    }

    if (landedSafe && combo > 1) {
      combo = 1;
    }
    player.grounded = landedAny;
    player.onSafe = landedSafe;
  }

  function resolvePortals() {
    if (player.portalCooldown > 0) return;
    for (const p of PORTALS) {
      if (Math.hypot(player.x - p.x, player.y - p.y) < CONFIG.PORTAL_RADIUS + player.r * 0.7) {
        const dest = PORTALS.find((o) => o.id === p.pairId);
        if (!dest) return;
        spawnRing(p.x, p.y, 14, 96, p.color, 0.34, 4);
        spawnShatter(p.x, p.y, p.color, 12, 80, 260, 'dot');

        player.x = dest.x;
        player.y = dest.y;
        player.trail = [];
        player.portalCooldown = CONFIG.PORTAL_COOLDOWN_SEC;
        // Give a crisp gentle lift out of the destination portal
        player.vy = Math.min(player.vy, -240);
        player.grounded = false;
        player.onSafe = false;

        spawnRing(dest.x, dest.y, 18, 110, dest.color, 0.38, 4);
        spawnShatter(dest.x, dest.y, dest.color, 14, 90, 280, 'dot');
        addShake(5);
        Sound.portal();
        vibrate([12, 16, 12]);
        return;
      }
    }
  }

  function resolveEnemyCollisions() {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const ey = e.y + Math.sin(e.bobPhase) * 4;
      const hit = circleVsCircle(player.x, player.y, player.r, e.x, ey, e.r);
      if (!hit) continue;

      const preSpeed = Math.hypot(player.vx, player.vy);

      // Push ball outside enemy
      player.x += hit.nx * (hit.penetration + 0.1);
      player.y += hit.ny * (hit.penetration + 0.1);

      const vn = player.vx * hit.nx + player.vy * hit.ny;
      if (vn < 0) {
        player.vx -= (1 + CONFIG.ENEMY_BOUNCE) * vn * hit.nx;
        player.vy -= (1 + CONFIG.ENEMY_BOUNCE) * vn * hit.ny;
      }
      const postSpd = Math.hypot(player.vx, player.vy);
      if (postSpd < CONFIG.MIN_ENEMY_BOUNCE_SPEED) {
        if (postSpd > 1) {
          const k = CONFIG.MIN_ENEMY_BOUNCE_SPEED / postSpd;
          player.vx *= k;
          player.vy *= k;
        } else {
          player.vx = hit.nx * CONFIG.MIN_ENEMY_BOUNCE_SPEED;
          player.vy = hit.ny * CONFIG.MIN_ENEMY_BOUNCE_SPEED;
        }
      }
      player.grounded = false;
      player.onSafe = false;

      // Compute momentum-boosted impact damage
      const speedFactor = 0.8 + clamp(preSpeed / 900, 0, 0.9);
      const comboFactor = 1 + Math.min(0.65, (combo - 1) * 0.1);
      const dmg = Math.round(getPlayerDamage() * speedFactor * comboFactor);

      e.hp -= dmg;
      e.hitFlash = 1;
      triggerSquash(hit.nx, hit.ny, 0.26);

      if (e.hp <= 0) {
        // Enemy destroyed!
        const hitCombo = combo;
        combo += 1;
        if (hitCombo > maxCombo) maxCombo = hitCombo;

        const maxJ = getMaxJuice();
        player.juice = Math.min(maxJ, player.juice + e.juiceRefill);
        if (e.healPlayer) {
          player.hp = Math.min(getMaxHp(), player.hp + e.healPlayer);
        }

        const isGold = e.tier === 'gold';
        awardRewards(e.points, e.coins, e.x, ey, e.color, isGold, hitCombo >= 2 ? `x${hitCombo}` : '');
        hitstopTimer = Math.max(hitstopTimer, isGold ? CONFIG.HITSTOP_KILL_SEC + 0.02 : CONFIG.HITSTOP_KILL_SEC);
        addShake(isGold ? 8 : 5 + Math.min(4, hitCombo * 0.35));
        spawnRing(e.x, ey, e.r * 0.5, e.r * 2.8, e.color, 0.3, 3);
        spawnShatter(e.x, ey, e.color, isGold ? 18 : 12, 100, 360, 'shard');
        if (isGold) Sound.hitGold(hitCombo);
        else Sound.hitEnemy(hitCombo, true);
        vibrate(isGold ? [16, 16, 20] : 14);
        enemies.splice(i, 1);
      } else {
        // Damaged but alive — light knockback on enemy
        e.vx -= hit.nx * 140;
        e.vy -= hit.ny * 140;
        spawnPopup(e.x, ey - e.r - 6, `-${dmg}`, '#ffffff', 0.92);
        spawnShatter(e.x, ey, e.color, 5, 60, 180, 'dot');
        hitstopTimer = Math.max(hitstopTimer, CONFIG.HITSTOP_HIT_SEC);
        addShake(4);
        Sound.hitEnemy(combo, false);
        vibrate(10);
      }
    }
  }

  function resolveBossCollisions() {
    for (const key of ['left', 'right']) {
      const b = bosses[key];
      if (!b.alive) continue;

      const hit =
        b.shape === 'square'
          ? circleVsOBB(player.x, player.y, player.r, { x: b.x, y: b.y, w: b.r * 1.85, h: b.r * 1.85, angle: b.angle })
          : circleVsCircle(player.x, player.y, player.r, b.x, b.y, b.r);

      if (!hit) continue;

      player.x += hit.nx * (hit.penetration + 0.5);
      player.y += hit.ny * (hit.penetration + 0.5);

      const preSpd = Math.hypot(player.vx, player.vy);
      const vn = player.vx * hit.nx + player.vy * hit.ny;
      if (vn < 0) {
        player.vx -= (1 + 0.95) * vn * hit.nx;
        player.vy -= (1 + 0.95) * vn * hit.ny;
      }
      const postSpd = Math.hypot(player.vx, player.vy);
      const minBounce = 620;
      if (postSpd < minBounce) {
        player.vx = hit.nx * minBounce;
        player.vy = hit.ny * minBounce;
      }
      player.grounded = false;
      player.onSafe = false;

      // Boss slam hurts player if mid-dash/slam; otherwise player smashes boss!
      if (b.attackState === 'slam' && player.iFrames <= 0) {
        damagePlayer(CONFIG.BOSS_CONTACT_DAMAGE, hit.nx, hit.ny, 540, false);
        sayBossQuip(b, key === 'left' ? 'BONKED!' : 'ZOOMED!');
        continue;
      }

      const dmg = Math.round(getPlayerDamage() * (0.9 + clamp(preSpd / 950, 0, 0.85)));
      b.hp -= dmg;
      b.hitFlash = 1;
      player.juice = Math.min(getMaxJuice(), player.juice + 26);
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;

      spawnPopup(b.x + hit.nx * b.r * 0.5, b.y + hit.ny * b.r * 0.5, `-${dmg}`, '#ffe073', 1.2);
      spawnShatter(b.x + hit.nx * b.r * 0.7, b.y + hit.ny * b.r * 0.7, b.color, 9, 90, 290, 'shard');
      triggerSquash(hit.nx, hit.ny, 0.32);
      addShake(7.5);
      hitstopTimer = Math.max(hitstopTimer, CONFIG.HITSTOP_HIT_SEC + 0.015);
      Sound.hitBoss();
      vibrate(18);

      if (b.hp > 0 && b.speechTimer <= 0 && Math.random() < 0.35) {
        sayBossQuip(b);
      }

      if (b.hp <= 0) {
        defeatBoss(b);
      }
    }
  }

  function defeatBoss(b) {
    b.hp = 0;
    b.alive = false;
    activeBossKey = null;
    save.defeatedBosses[b.key] = true;

    // Bonus shape unlock!
    const bonusShape = b.key === 'left' ? 'square' : 'hexagon';
    let unlockNote = 'CROWN EARNED!';
    if (!save.unlockedShapes.includes(bonusShape)) {
      save.unlockedShapes.push(bonusShape);
      unlockNote = `${bonusShape.toUpperCase()} UNLOCKED!`;
    }

    const basePts = b.key === 'left' ? 500 : 700;
    const baseCoins = b.key === 'left' ? 120 : 160;
    awardRewards(basePts, baseCoins, b.x, b.y, '#ffcb2b', true, unlockNote);
    player.hp = getMaxHp();
    player.juice = getMaxJuice();

    // Clear nearby enemy bullets cleanly on victory
    projectiles = projectiles.filter((pr) => Math.hypot(pr.x - b.x, pr.y - b.y) > 700);

    hitstopTimer = CONFIG.HITSTOP_BOSS_SEC;
    addShake(18);
    Sound.bossKill();
    vibrate([60, 40, 80, 40, 100]);
    spawnRing(b.x, b.y, 40, 260, '#ffcb2b', 0.65, 6);
    spawnRing(b.x, b.y, 20, 190, b.color, 0.5, 4);
    spawnShatter(b.x, b.y, b.color, 28, 120, 540, 'shard');
    spawnShatter(b.x, b.y, '#ffcb2b', 24, 150, 480, 'dot');
    persistSave();
    updateMenuStats();
    updateHUD();
  }

  function stepPlayerPhysics(simDt) {
    if (!player.alive) return;

    const est = Math.hypot(player.vx, player.vy) * simDt + 0.5 * CONFIG.GRAVITY * simDt * simDt;
    const steps = clamp(Math.ceil(est / (player.r * CONFIG.SUBSTEP_DIST_FACTOR)), CONFIG.MIN_SUBSTEPS, CONFIG.MAX_SUBSTEPS);
    const subDt = simDt / steps;

    for (let s = 0; s < steps; s++) {
      player.vy += CONFIG.GRAVITY * subDt;
      const air = Math.exp(-CONFIG.AIR_DRAG * subDt);
      player.vx *= air;
      if (player.grounded) {
        player.vx *= Math.exp(-CONFIG.SAFE_FLOOR_FRICTION * subDt);
        if (Math.abs(player.vx) < 4) player.vx = 0;
      }

      const spd = Math.hypot(player.vx, player.vy);
      if (spd > CONFIG.MAX_BALL_SPEED) {
        const k = CONFIG.MAX_BALL_SPEED / spd;
        player.vx *= k;
        player.vy *= k;
      }

      player.x += player.vx * subDt;
      player.y += player.vy * subDt;
      player.angle += (player.vx / player.r) * subDt * 0.55;

      resolveWorldBounds();
      resolveSolids();
      resolvePortals();
      resolveEnemyCollisions();
      resolveBossCollisions();
      if (!player.alive) return;
    }

    const spd = Math.hypot(player.vx, player.vy);
    if (spd > 45) {
      player.trail.push({ x: player.x, y: player.y });
      if (player.trail.length > CONFIG.TRAIL_MAX_POINTS) player.trail.shift();
    } else if (player.trail.length > 0) {
      player.trail.shift();
    }
  }

  function updateEnemiesAndBosses(simDt) {
    // Tiered enemy AI
    for (const e of enemies) {
      e.bobPhase += simDt * 2.1;
      e.hitFlash = Math.max(0, e.hitFlash - simDt * 5.5);

      if (e.tier === 'medium') {
        e.angle += e.angVel * simDt;
        const dist = Math.hypot(player.x - e.x, player.y - e.y);
        if (dist < 420 && state === 'playing') {
          e.dashTimer -= simDt;
          if (e.dashTimer <= 0) {
            const dx = player.x - e.x;
            const dy = player.y - e.y;
            const d = Math.hypot(dx, dy) || 1;
            e.vx += (dx / d) * 145;
            e.vy += (dy / d) * 145;
            e.dashTimer = randRange(2.1, 3.2);
          }
        }
        // Soft tether toward home spot so enemies never pile in corners
        e.vx += (e.homeX - e.x) * 0.4 * simDt;
        e.vy += (e.homeY - e.y) * 0.4 * simDt;
        e.vx *= Math.exp(-1.9 * simDt);
        e.vy *= Math.exp(-1.9 * simDt);
        e.x += e.vx * simDt;
        e.y += e.vy * simDt;
      } else if (e.tier === 'shooter') {
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < CONFIG.SHOOTER_RANGE && state === 'playing') {
          e.angle = Math.atan2(dy, dx);
          if (e.windup > 0) {
            e.windup -= simDt;
            if (e.windup <= 0) {
              const spd = CONFIG.PROJECTILE_SPEED;
              projectiles.push({
                x: e.x + Math.cos(e.angle) * (e.r + 6),
                y: e.y + Math.sin(e.angle) * (e.r + 6),
                vx: Math.cos(e.angle) * spd,
                vy: Math.sin(e.angle) * spd,
                r: 8,
                color: '#ff4262',
                shape: 'diamond',
                damage: CONFIG.PROJECTILE_DAMAGE,
                life: 0,
                maxLife: 3.4,
              });
              Sound.shooterFire();
              e.fireCooldown = CONFIG.SHOOTER_COOLDOWN_SEC;
            }
          } else {
            e.fireCooldown -= simDt;
            if (e.fireCooldown <= 0) {
              e.windup = CONFIG.SHOOTER_WINDUP_SEC;
            }
          }
        } else {
          e.windup = 0;
          e.angle += 0.55 * simDt;
        }
      } else {
        e.angle += e.angVel * simDt;
        e.vx *= Math.exp(-2.8 * simDt);
        e.vy *= Math.exp(-2.8 * simDt);
        e.x += e.vx * simDt;
        e.y += e.vy * simDt;
      }
    }

    // Boss AI & zone detection
    activeBossKey = null;
    for (const key of ['left', 'right']) {
      const b = bosses[key];
      if (!b.alive) continue;

      b.hitFlash = Math.max(0, b.hitFlash - simDt * 5.2);
      if (b.speechTimer > 0) b.speechTimer -= simDt;

      const distPlayer = Math.hypot(player.x - b.homeX, player.y - b.homeY);
      const inZone = distPlayer < CONFIG.BOSS_ZONE_RADIUS;

      if (inZone && state === 'playing') {
        activeBossKey = key;
        if (!b.engaged) {
          b.engaged = true;
          sayBossQuip(b, BOSS_QUIPS[key][0]);
        }
      } else if (!inZone && distPlayer > CONFIG.BOSS_ZONE_RADIUS + 260) {
        b.engaged = false;
        b.attackState = 'idle';
        b.phaseTimer = 1.4;
      }

      if (!b.engaged) {
        // Gentle idle hover
        b.x = lerp(b.x, b.homeX, 1 - Math.exp(-2.2 * simDt));
        b.y = lerp(b.y, b.homeY + Math.sin(elapsedReal * 1.4) * 28, 1 - Math.exp(-2.2 * simDt));
        b.angle += (key === 'left' ? 0.25 : 0.7) * simDt;
        continue;
      }

      if (key === 'left') {
        // Giant Square Boss: Slam Dash + Expanding Square Bullet Bursts
        b.phaseTimer -= simDt;
        if (b.attackState === 'idle') {
          b.angle += 0.35 * simDt;
          const targetY = b.homeY + Math.sin(elapsedReal * 1.9) * 90;
          b.x = lerp(b.x, b.homeX + Math.cos(elapsedReal * 0.9) * 65, 1 - Math.exp(-2 * simDt));
          b.y = lerp(b.y, targetY, 1 - Math.exp(-2.5 * simDt));

          if (b.phaseTimer <= 0) {
            if (Math.random() < 0.52) {
              b.attackState = 'telegraph_slam';
              b.attackSubTimer = 0.72;
              b.targetX = clamp(player.x, 120, 860);
              b.targetY = clamp(player.y, 760, 1920);
            } else {
              // 8-way expanding square bullet ring
              const count = 8;
              const off = Math.random() * Math.PI * 0.25;
              for (let i = 0; i < count; i++) {
                const a = off + (i * Math.PI * 2) / count;
                projectiles.push({
                  x: b.x + Math.cos(a) * b.r,
                  y: b.y + Math.sin(a) * b.r,
                  vx: Math.cos(a) * 255,
                  vy: Math.sin(a) * 255,
                  r: 10,
                  color: '#ff526f',
                  shape: 'square',
                  damage: CONFIG.BOSS_BULLET_DAMAGE,
                  life: 0,
                  maxLife: 3.4,
                });
              }
              spawnRing(b.x, b.y, b.r * 0.9, b.r * 2.1, '#ff526f', 0.35, 3);
              Sound.shooterFire();
              b.phaseTimer = 2.0;
            }
          }
        } else if (b.attackState === 'telegraph_slam') {
          b.attackSubTimer -= simDt;
          // Pull back slightly for crisp anticipation
          const dx = b.targetX - b.x;
          const dy = b.targetY - b.y;
          const d = Math.hypot(dx, dy) || 1;
          b.x -= (dx / d) * 34 * simDt;
          b.y -= (dy / d) * 34 * simDt;
          if (b.attackSubTimer <= 0) {
            b.attackState = 'slam';
            b.attackSubTimer = 0.52;
            b.vx = (dx / d) * 760;
            b.vy = (dy / d) * 760;
            Sound.launch(0.8);
          }
        } else if (b.attackState === 'slam') {
          b.attackSubTimer -= simDt;
          b.x = clamp(b.x + b.vx * simDt, 110, 880);
          b.y = clamp(b.y + b.vy * simDt, 740, 1950);
          b.angle += 6.5 * simDt;
          if (b.attackSubTimer <= 0) {
            b.attackState = 'idle';
            b.vx = 0;
            b.vy = 0;
            b.phaseTimer = 1.65;
            addShake(5);
          }
        }
      } else {
        // Giant Circle Boss: Spiral Bullet-Hell Ring + Orbital Dash
        b.phaseTimer -= simDt;
        b.angle += (b.attackState === 'spiral' ? 3.8 : 1.0) * simDt;
        if (b.attackState === 'idle') {
          b.x = lerp(b.x, b.homeX + Math.sin(elapsedReal * 1.1) * 90, 1 - Math.exp(-2 * simDt));
          b.y = lerp(b.y, b.homeY + Math.cos(elapsedReal * 1.4) * 110, 1 - Math.exp(-2 * simDt));
          if (b.phaseTimer <= 0) {
            if (Math.random() < 0.58) {
              b.attackState = 'spiral';
              b.attackSubTimer = 1.6;
              b.spiralTick = 0;
            } else {
              b.attackState = 'telegraph_slam';
              b.attackSubTimer = 0.65;
              b.targetX = clamp(player.x, 3920, CONFIG.WORLD_W - 120);
              b.targetY = clamp(player.y, 760, 1920);
            }
          }
        } else if (b.attackState === 'spiral') {
          b.attackSubTimer -= simDt;
          b.spiralTick -= simDt;
          if (b.spiralTick <= 0) {
            b.spiralTick = 0.22;
            b.bulletAngle += 0.42;
            for (let k = 0; k < 3; k++) {
              const a = b.bulletAngle + (k * Math.PI * 2) / 3;
              projectiles.push({
                x: b.x + Math.cos(a) * b.r,
                y: b.y + Math.sin(a) * b.r,
                vx: Math.cos(a) * 235,
                vy: Math.sin(a) * 235,
                r: 9,
                color: '#ea6bff',
                shape: 'circle',
                damage: CONFIG.BOSS_BULLET_DAMAGE,
                life: 0,
                maxLife: 3.6,
              });
            }
            Sound.shooterFire();
          }
          if (b.attackSubTimer <= 0) {
            b.attackState = 'idle';
            b.phaseTimer = 1.85;
          }
        } else if (b.attackState === 'telegraph_slam') {
          b.attackSubTimer -= simDt;
          if (b.attackSubTimer <= 0) {
            const dx = b.targetX - b.x;
            const dy = b.targetY - b.y;
            const d = Math.hypot(dx, dy) || 1;
            b.attackState = 'slam';
            b.attackSubTimer = 0.5;
            b.vx = (dx / d) * 820;
            b.vy = (dy / d) * 820;
            Sound.launch(0.85);
          }
        } else if (b.attackState === 'slam') {
          b.attackSubTimer -= simDt;
          b.x = clamp(b.x + b.vx * simDt, 3920, CONFIG.WORLD_W - 110);
          b.y = clamp(b.y + b.vy * simDt, 740, 1950);
          if (b.attackSubTimer <= 0) {
            b.attackState = 'idle';
            b.vx = 0;
            b.vy = 0;
            b.phaseTimer = 1.5;
            addShake(5);
          }
        }
      }
    }

    // Projectiles update + hit player
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.life += simDt;
      pr.x += pr.vx * simDt;
      pr.y += pr.vy * simDt;

      if (
        pr.life >= pr.maxLife ||
        pr.x < -40 ||
        pr.x > CONFIG.WORLD_W + 40 ||
        pr.y < -40 ||
        pr.y > CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT
      ) {
        projectiles.splice(i, 1);
        continue;
      }

      if (player.alive && player.iFrames <= 0) {
        const hit = circleVsCircle(player.x, player.y, player.r * 0.88, pr.x, pr.y, pr.r * 0.85);
        if (hit) {
          damagePlayer(pr.damage, hit.nx, hit.ny, 360, false);
          spawnShatter(pr.x, pr.y, pr.color, 6, 50, 170, 'dot');
          projectiles.splice(i, 1);
        }
      }
    }
  }

  function computeTrajectoryPoints() {
    if (!drag.active || !drag.valid || state !== 'playing') return [];
    const pts = [];
    let px = player.x;
    let py = player.y;
    let vx = drag.launchVx;
    let vy = drag.launchVy;
    let bounces = 0;

    const simStep = 1 / 90;
    const stepsPerDot = Math.max(1, Math.round(CONFIG.TRAJECTORY_STEP_SEC / simStep));
    const maxSteps = CONFIG.TRAJECTORY_DOTS * stepsPerDot;
    const lavaTop = CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT;

    for (let step = 1; step <= maxSteps; step++) {
      vy += CONFIG.GRAVITY * simStep;
      const air = Math.exp(-CONFIG.AIR_DRAG * simStep);
      vx *= air;
      px += vx * simStep;
      py += vy * simStep;

      let bounced = false;
      if (px - player.r < 0) { px = player.r; vx = -vx * CONFIG.WALL_BOUNCE; bounced = true; }
      else if (px + player.r > CONFIG.WORLD_W) { px = CONFIG.WORLD_W - player.r; vx = -vx * CONFIG.WALL_BOUNCE; bounced = true; }
      if (py - player.r < 0) { py = player.r; vy = -vy * CONFIG.CEILING_BOUNCE; bounced = true; }
      if (py + player.r > lavaTop) break;

      if (!bounced) {
        for (const s of SOLIDS) {
          const hit = circleVsOBB(px, py, player.r, s);
          if (hit) {
            px += hit.nx * hit.penetration;
            py += hit.ny * hit.penetration;
            const vn = vx * hit.nx + vy * hit.ny;
            if (vn < 0) {
              const e = s.kind === 'bumper' ? 1.0 : CONFIG.SOLID_BOUNCE;
              vx -= (1 + e) * vn * hit.nx;
              vy -= (1 + e) * vn * hit.ny;
              if (s.kind === 'bumper') {
                const sp = Math.hypot(vx, vy) || 1;
                const boost = Math.max(sp, CONFIG.BUMPER_BOUNCE_SPEED);
                vx = (vx / sp) * boost;
                vy = (vy / sp) * boost;
              }
            }
            bounced = true;
            break;
          }
        }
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
   *  UPDATE LOOP (Unscaled UI/Aiming/Camera + Scaled Physics)
   * ========================================================================= */
  function updateCamera(dt) {
    let targetX = player.x + clamp(player.vx * CONFIG.CAM_LOOK_AHEAD, -CONFIG.CAM_LOOK_AHEAD_MAX, CONFIG.CAM_LOOK_AHEAD_MAX);
    let targetY = player.y + clamp(player.vy * CONFIG.CAM_LOOK_AHEAD * 0.85, -135, 135) - 24;

    const speed = Math.hypot(player.vx, player.vy);
    let targetZoom = cam.baseZoom * (1 - clamp(speed / 1500, 0, 1) * CONFIG.CAM_SPEED_ZOOM_OUT);

    // Frame boss fights smoothly
    const activeBoss = activeBossKey ? bosses[activeBossKey] : null;
    if (activeBoss && activeBoss.alive && state === 'playing') {
      targetX = lerp(player.x, activeBoss.x, 0.36);
      targetY = lerp(player.y, activeBoss.y, 0.32);
      targetZoom = Math.min(targetZoom, cam.baseZoom * 0.78);
    }

    const follow = 1 - Math.exp(-CONFIG.CAM_FOLLOW_SPEED * dt);
    cam.x = lerp(cam.x, targetX, follow);
    cam.y = lerp(cam.y, targetY, follow);
    cam.zoom = lerp(cam.zoom, targetZoom, 1 - Math.exp(-CONFIG.CAM_ZOOM_SPEED * dt));

    // Clamp camera inside world bounds cleanly
    const halfW = (viewW * 0.5) / cam.zoom;
    const halfH = (viewH * 0.5) / cam.zoom;
    if (halfW * 2 < CONFIG.WORLD_W) {
      cam.x = clamp(cam.x, halfW, CONFIG.WORLD_W - halfW);
    } else {
      cam.x = CONFIG.WORLD_W * 0.5;
    }
    if (halfH * 2 < CONFIG.WORLD_H) {
      cam.y = clamp(cam.y, halfH, CONFIG.WORLD_H - halfH);
    } else {
      cam.y = CONFIG.WORLD_H * 0.5;
    }
  }

  function update(rawDt) {
    const dt = Math.min(rawDt, CONFIG.MAX_FRAME_DT);
    elapsedReal += dt;

    if (state === 'paused') {
      // Keep UI crisp & overlays responsive while frozen
      return;
    }

    // Unscaled timers
    if (comboPopTimer > 0) {
      comboPopTimer -= dt;
      if (comboPopTimer <= 0) comboBadgeEl.classList.remove('pop');
    }
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - dt * 2.6);
    if (player.iFrames > 0) player.iFrames = Math.max(0, player.iFrames - dt);
    if (player.portalCooldown > 0) player.portalCooldown = Math.max(0, player.portalCooldown - dt);

    for (const [k, v] of solidFlash.entries()) {
      const next = v - dt * 2.5;
      if (next <= 0) solidFlash.delete(k);
      else solidFlash.set(k, next);
    }

    if (shakeMag > 0.05) {
      shakeMag = Math.max(0, shakeMag - dt * CONFIG.SHAKE_DECAY);
      shakeX = (Math.random() * 2 - 1) * shakeMag;
      shakeY = (Math.random() * 2 - 1) * shakeMag;
    } else {
      shakeMag = 0;
      shakeX = 0;
      shakeY = 0;
    }

    const sqBlend = 1 - Math.exp(-18 * dt);
    player.squashX = lerp(player.squashX, 1, sqBlend);
    player.squashY = lerp(player.squashY, 1, sqBlend);

    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
    } else if (state === 'playing') {
      const maxJ = getMaxJuice();
      const maxHp = getMaxHp();

      if (drag.active) {
        player.juice -= CONFIG.JUICE_DRAIN_PER_SEC_AIM * dt;
        if (player.juice <= 0) {
          player.juice = 0;
          releaseDrag(true);
        }
      } else if (player.onSafe) {
        player.juice = Math.min(maxJ, player.juice + CONFIG.JUICE_REFILL_SAFE_PER_SEC * dt);
        if (player.hp < maxHp) {
          player.hp = Math.min(maxHp, player.hp + CONFIG.HP_HEAL_SAFE_PER_SEC * dt);
        }
      }

      const targetScale = drag.active ? CONFIG.SLOW_MO_SCALE : 1;
      timeScale = lerp(timeScale, targetScale, 1 - Math.exp(-CONFIG.SLOW_MO_BLEND_SPEED * dt));

      const simDt = dt * timeScale;
      stepPlayerPhysics(simDt);
      updateEnemiesAndBosses(simDt);

      // Keep world populated off-screen
      respawnCheckTimer -= dt;
      if (respawnCheckTimer <= 0) {
        respawnCheckTimer = CONFIG.ENEMY_RESPAWN_CHECK_SEC;
        if (enemies.length < CONFIG.MAX_WORLD_ENEMIES) {
          spawnEnemyAnywhere(false, true);
        }
      }
    } else if (state === 'dying') {
      timeScale = 1;
      deathTimer -= dt;
      if (deathTimer <= 0) showGameOver();
    } else {
      // Gentle living menu animation
      timeScale = 1;
      for (const e of enemies) {
        e.bobPhase += dt * 1.6;
        e.angle += e.angVel * dt * 0.55;
      }
      cam.x = CONFIG.HUB_X + Math.sin(elapsedReal * 0.22) * 110;
      cam.y = CONFIG.HUB_Y - 120 + Math.cos(elapsedReal * 0.17) * 45;
    }

    if (state === 'playing' || state === 'dying') {
      updateCamera(dt);
    }

    // FX particles
    const fxDt = dt * (hitstopTimer > 0 ? 0.15 : lerp(0.55, 1, timeScale));
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += fxDt;
      if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
      p.vy += p.gravity * fxDt;
      p.x += p.vx * fxDt;
      p.y += p.vy * fxDt;
      p.angle += p.vAngle * fxDt;
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.duration) rings.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.age += dt;
      if (pop.age >= pop.maxLife) { popups.splice(i, 1); continue; }
      pop.y += pop.vy * dt;
      pop.vy *= Math.exp(-3.2 * dt);
    }

    // Vignettes
    const vigAlpha = state === 'playing' ? clamp((1 - timeScale) / (1 - CONFIG.SLOW_MO_SCALE), 0, 1) : 0;
    slowMoVignette.style.opacity = vigAlpha.toFixed(3);
    damageVignette.style.opacity = (damageFlash * 0.72).toFixed(3);

    // Throttled HUD DOM sync (~30Hz keeps mobile smooth)
    hudDirtyTimer -= dt;
    if (hudDirtyTimer <= 0) {
      hudDirtyTimer = 0.033;
      if (state === 'playing' || state === 'dying') updateHUD();
    }
  }

  /* =========================================================================
   *  RENDERING (PARALLAX SPACE, LANDMARKS, PORTALS, BOSSES, SHAPES, MINIMAP)
   * ========================================================================= */
  function drawParallaxBackground() {
    const grad = ctx.createRadialGradient(viewW * 0.5, viewH * 0.4, 30, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.9);
    // Subtle zone-tinted cosmic backdrop
    const leftTint = clamp((1300 - cam.x) / 1000, 0, 1);
    const rightTint = clamp((cam.x - 3500) / 1000, 0, 1);
    if (leftTint > 0.1) {
      grad.addColorStop(0, `rgba(${Math.round(16 + leftTint * 36)}, 14, 28, 1)`);
    } else if (rightTint > 0.1) {
      grad.addColorStop(0, `rgba(${Math.round(18 + rightTint * 30)}, 14, ${Math.round(30 + rightTint * 24)}, 1)`);
    } else {
      grad.addColorStop(0, '#0c1528');
    }
    grad.addColorStop(1, '#04060d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Multi-layer parallax starfield
    for (const layer of STAR_LAYERS) {
      const wrapW = 2000;
      const wrapH = 1400;
      const offX = ((-cam.x * layer.factor) % wrapW + wrapW) % wrapW;
      const offY = ((-cam.y * layer.factor) % wrapH + wrapH) % wrapH;
      for (const s of layer.stars) {
        let sx = (s.x + offX) % wrapW;
        let sy = (s.y + offY) % wrapH;
        if (sx > viewW + 4 || sy > viewH + 4) continue;
        const tw = 0.72 + 0.28 * Math.sin(elapsedReal * 1.4 + s.phase);
        ctx.fillStyle = `rgba(210, 232, 255, ${(s.a * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawWorldLandmarks() {
    // Center Hub orbital emblem
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 232, 255, 0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(CONFIG.HUB_X, CONFIG.HUB_Y - 110, 320, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.arc(CONFIG.HUB_X, CONFIG.HUB_Y - 110, 360, elapsedReal * 0.05, elapsedReal * 0.05 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '900 32px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(45, 232, 255, 0.1)';
    ctx.fillText('SAFE HUB', CONFIG.HUB_X, CONFIG.HUB_Y - 380);
    ctx.restore();

    // Boss Zone ground glows
    for (const key of ['left', 'right']) {
      const b = bosses[key];
      const col = key === 'left' ? '255, 65, 95' : '220, 92, 255';
      const g = ctx.createRadialGradient(b.homeX, b.homeY, 30, b.homeX, b.homeY, CONFIG.BOSS_ZONE_RADIUS);
      g.addColorStop(0, `rgba(${col}, 0.12)`);
      g.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.homeX, b.homeY, CONFIG.BOSS_ZONE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing crystals behind platforms
    for (const c of CRYSTALS) {
      if (Math.abs(c.x - cam.x) > (viewW * 0.65) / cam.zoom) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.tilt);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.moveTo(-c.w * 0.5, 2);
      ctx.lineTo(0, -c.h);
      ctx.lineTo(c.w * 0.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWorldBoundsAndLava() {
    const lavaTop = CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT;

    // Soft glowing outer borders
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 232, 255, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, CONFIG.WORLD_W, lavaTop + 12);

    // Lava glow gradient
    const lavaGrad = ctx.createLinearGradient(0, lavaTop - 40, 0, CONFIG.WORLD_H + 40);
    lavaGrad.addColorStop(0, 'rgba(255, 90, 28, 0)');
    lavaGrad.addColorStop(0.28, 'rgba(255, 70, 28, 0.5)');
    lavaGrad.addColorStop(0.32, '#ff4d24');
    lavaGrad.addColorStop(0.65, '#ff9c24');
    lavaGrad.addColorStop(1, '#c91b22');

    ctx.fillStyle = lavaGrad;
    ctx.fillRect(-100, lavaTop - 40, CONFIG.WORLD_W + 200, CONFIG.LAVA_HEIGHT + 120);

    // Animated wavy lava crest
    const startX = Math.max(0, Math.floor((cam.x - (viewW * 0.65) / cam.zoom) / 40) * 40);
    const endX = Math.min(CONFIG.WORLD_W, Math.ceil((cam.x + (viewW * 0.65) / cam.zoom) / 40) * 40);
    ctx.strokeStyle = '#ffdf78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = startX; x <= endX; x += 28) {
      const y = lavaTop + Math.sin(x * 0.025 + elapsedReal * 3.8) * 5;
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSolids() {
    const viewHW = (viewW * 0.6) / cam.zoom;
    const viewHH = (viewH * 0.6) / cam.zoom;

    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (Math.abs(s.x - cam.x) > viewHW + s.w || Math.abs(s.y - cam.y) > viewHH + s.h) continue;

      const flash = solidFlash.get(i) || 0;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      const hw = s.w * 0.5;
      const hh = s.h * 0.5;

      if (s.kind === 'safe') {
        ctx.fillStyle = '#0d1f26';
        ctx.strokeStyle = flash > 0.05 ? '#9effea' : 'rgba(36, 245, 184, 0.55)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-hw, -hh, s.w, s.h, 8);
        ctx.fill();
        ctx.stroke();

        // Bright healing landing strip on top
        ctx.fillStyle = '#24f5b8';
        ctx.shadowColor = '#24f5b8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(-hw + 4, -hh, s.w - 8, 5, 3);
        ctx.fill();
      } else if (s.kind === 'bumper') {
        ctx.fillStyle = '#192a14';
        ctx.strokeStyle = flash > 0.05 ? '#ffffff' : '#9eff4d';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#9eff4d';
        ctx.shadowBlur = 14 + flash * 14;
        ctx.beginPath();
        ctx.roundRect(-hw, -hh, s.w, s.h, 9);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#111c30';
        ctx.strokeStyle = flash > 0.05 ? '#8feaff' : 'rgba(85, 150, 210, 0.55)';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = flash > 0.05 ? '#2de8ff' : 'transparent';
        ctx.shadowBlur = flash * 12;
        ctx.beginPath();
        ctx.roundRect(-hw, -hh, s.w, s.h, 7);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPortals() {
    for (const p of PORTALS) {
      if (Math.abs(p.x - cam.x) > (viewW * 0.65) / cam.zoom) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      const pulse = 1 + 0.08 * Math.sin(elapsedReal * 4);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 22;

      ctx.fillStyle = 'rgba(6, 12, 24, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, CONFIG.PORTAL_RADIUS * 0.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(elapsedReal * 1.9);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, CONFIG.PORTAL_RADIUS * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-elapsedReal * 3.8);
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, CONFIG.PORTAL_RADIUS * 0.58, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      ctx.rotate(elapsedReal * 1.9);
      ctx.fillStyle = '#e8f6ff';
      ctx.font = '800 9px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, 0, -CONFIG.PORTAL_RADIUS - 10);
      ctx.restore();
    }
  }

  function drawShapePath(shape, r) {
    ctx.beginPath();
    if (shape === 'circle') {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      return;
    }
    if (shape === 'diamond') {
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(0, r * 1.15);
      ctx.lineTo(-r * 0.9, 0);
      ctx.closePath();
      return;
    }
    const sides = shape === 'triangle' ? 3 : shape === 'square' ? 4 : 6;
    const off = sides === 4 ? Math.PI * 0.25 : sides === 3 ? 0 : Math.PI / 6;
    for (let i = 0; i < sides; i++) {
      const a = off + (i * Math.PI * 2) / sides;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawEnemies() {
    const viewHW = (viewW * 0.62) / cam.zoom;
    const viewHH = (viewH * 0.62) / cam.zoom;

    for (const e of enemies) {
      const ey = e.y + Math.sin(e.bobPhase) * 4;
      if (Math.abs(e.x - cam.x) > viewHW + e.r || Math.abs(ey - cam.y) > viewHH + e.r) continue;

      ctx.save();
      ctx.translate(e.x, ey);

      // Shooter telegraph aim laser
      if (e.tier === 'shooter' && e.windup > 0) {
        const pulse = 0.4 + 0.6 * Math.sin(elapsedReal * 32);
        ctx.save();
        ctx.rotate(e.angle);
        ctx.strokeStyle = `rgba(255, 66, 98, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(e.r, 0);
        ctx.lineTo(e.r + 180, 0);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.rotate(e.angle);
      ctx.shadowColor = e.hitFlash > 0.1 ? '#ffffff' : e.color;
      ctx.shadowBlur = e.tier === 'gold' ? 20 : 12;
      ctx.fillStyle = e.hitFlash > 0.2 ? '#ffffff' : e.fill;
      ctx.strokeStyle = e.hitFlash > 0.2 ? '#ffffff' : e.color;
      ctx.lineWidth = e.tier === 'medium' ? 3 : 2.5;
      ctx.lineJoin = 'round';
      drawShapePath(e.shape, e.r);
      ctx.fill();
      ctx.stroke();

      // Inner turret core for shooter
      if (e.tier === 'shooter') {
        ctx.shadowBlur = 0;
        ctx.fillStyle = e.windup > 0 ? '#ffffff' : '#ff6c85';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Clean radial/bar HP indicator for damaged medium/shooter enemies
      if (e.hp < e.maxHp) {
        const bw = e.r * 1.7;
        const pct = clamp(e.hp / e.maxHp, 0, 1);
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(-bw * 0.5, e.r + 7, bw, 4.5);
        ctx.fillStyle = e.color;
        ctx.fillRect(-bw * 0.5, e.r + 7, bw * pct, 4.5);
      }

      ctx.restore();
    }
  }

  function drawBosses() {
    for (const key of ['left', 'right']) {
      const b = bosses[key];
      if (!b.alive) continue;
      if (
        Math.abs(b.x - cam.x) > (viewW * 0.72) / cam.zoom + b.r ||
        Math.abs(b.y - cam.y) > (viewH * 0.72) / cam.zoom + b.r + 60
      ) continue;

      ctx.save();
      ctx.translate(b.x, b.y);

      // Telegraph slam line
      if (b.attackState === 'telegraph_slam') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 110, 130, 0.72)';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(b.targetX - b.x, b.targetY - b.y);
        ctx.stroke();
        ctx.restore();
      }

      // Outer spinning aura ring
      ctx.save();
      ctx.rotate(-elapsedReal * 1.2);
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 1.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Main body
      ctx.save();
      ctx.rotate(b.angle);
      ctx.shadowColor = b.hitFlash > 0.2 ? '#ffffff' : b.glow;
      ctx.shadowBlur = b.attackState === 'slam' ? 32 : 22;
      ctx.fillStyle = b.hitFlash > 0.2 ? '#ffffff' : key === 'left' ? 'rgba(255, 71, 101, 0.22)' : 'rgba(224, 92, 255, 0.22)';
      ctx.strokeStyle = b.hitFlash > 0.2 ? '#ffffff' : b.color;
      ctx.lineWidth = 4.5;
      if (b.shape === 'square') {
        const s = b.r * 1.85;
        ctx.beginPath();
        ctx.roundRect(-s * 0.5, -s * 0.5, s, s, 14);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Cheeky angry eyes tracking player
      const ang = Math.atan2(player.y - b.y, player.x - b.x);
      const ex = Math.cos(ang) * 7;
      const ey = Math.sin(ang) * 7;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-18 + ex, -8 + ey, 8.5, 0, Math.PI * 2);
      ctx.arc(18 + ex, -8 + ey, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090910';
      ctx.beginPath();
      ctx.arc(-18 + ex * 1.25, -8 + ey * 1.25, 4, 0, Math.PI * 2);
      ctx.arc(18 + ex * 1.25, -8 + ey * 1.25, 4, 0, Math.PI * 2);
      ctx.fill();
      // Angry brows
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-29, -22);
      ctx.lineTo(-9, -15);
      ctx.moveTo(29, -22);
      ctx.lineTo(9, -15);
      ctx.stroke();

      // Cheeky speech bubble!
      if (b.speechTimer > 0 && b.speech) {
        const alpha = b.speechTimer < 0.5 ? b.speechTimer / 0.5 : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '800 13px ui-sans-serif, system-ui, sans-serif';
        const tw = ctx.measureText(b.speech).width + 22;
        const bh = 30;
        const bx = -tw * 0.5;
        const by = -b.r - 48;
        ctx.fillStyle = '#f4f8ff';
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, bh, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0a0e18';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.speech, 0, by + bh * 0.5);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  function drawProjectiles() {
    for (const pr of projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(elapsedReal * 4);
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      drawShapePath(pr.shape, pr.r);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPlayer() {
    if (!player.alive) return;

    // Seamless tapered neon ribbon trail
    if (player.trail.length > 1) {
      const trailRGB = combo >= 7 ? '255, 118, 80' : combo >= 4 ? '255, 203, 43' : '45, 232, 255';
      const pts = player.trail;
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
        const hw = player.r * 0.72 * t;
        leftPts.push({ x: curr.x + nx * hw, y: curr.y + ny * hw });
        rightPts.push({ x: curr.x - nx * hw, y: curr.y - ny * hw });
      }
      const tail = pts[0];
      const head = pts[pts.length - 1];
      const tg = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      tg.addColorStop(0, `rgba(${trailRGB}, 0)`);
      tg.addColorStop(1, `rgba(${trailRGB}, 0.56)`);
      ctx.save();
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
      for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Blink during i-frames
    if (player.iFrames > 0 && Math.floor(elapsedReal * 18) % 2 === 0) {
      return;
    }

    const halo = combo >= 7 ? '#ff6b4a' : combo >= 4 ? '#ffcb2b' : '#2de8ff';
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.squashAngle);
    ctx.scale(player.squashX, player.squashY);
    ctx.rotate(-player.squashAngle + (save.selectedShape === 'circle' ? 0 : player.angle));

    ctx.shadowColor = halo;
    ctx.shadowBlur = combo >= 4 ? 22 : 16;

    const g = ctx.createRadialGradient(-player.r * 0.25, -player.r * 0.28, 1, 0, 0, player.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#d9f8ff');
    g.addColorStop(1, halo);
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    drawShapePath(save.selectedShape, player.r);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  }

  function drawWorldFX() {
    for (const ring of rings) {
      const t = ring.age / ring.duration;
      const ease = 1 - Math.pow(1 - t, 3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.lineWidth * (1 - t * 0.65);
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, lerp(ring.startR, ring.endR, ease), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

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
        ctx.lineTo(s * 0.72, s * 0.6);
        ctx.lineTo(-s * 0.8, s * 0.4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    for (const pop of popups) {
      const t = pop.age / pop.maxLife;
      const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      const sp = t < 0.14 ? lerp(0.55, 1.18, t / 0.14) : lerp(1.18, 1, Math.min(1, (t - 0.14) / 0.16));
      ctx.save();
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale * sp, pop.scale * sp);
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 18px ui-monospace, Menlo, Consolas, monospace';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      if (pop.subtext) {
        ctx.font = '800 11.5px ui-monospace, Menlo, Consolas, monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(pop.subtext, 0, -16);
      }
      ctx.restore();
    }
  }

  function drawWorldTrajectory() {
    if (!drag.active || state !== 'playing') return;
    const pts = computeTrajectoryPoints();
    if (!pts.length) return;
    ctx.save();
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      const t = i / Math.max(1, pts.length - 1);
      const alpha = (1 - t * 0.82) * (pt.bounced ? 0.65 : 0.96);
      const r = lerp(4.8, 2.0, t) / Math.max(0.7, cam.zoom);
      ctx.fillStyle = pt.bounced
        ? `rgba(158, 255, 77, ${alpha.toFixed(3)})`
        : `rgba(45, 232, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScreenAimAndIndicators() {
    // Drag anchor/puck in pure screen space
    if (drag.active && state === 'playing') {
      const dx = drag.currX - drag.anchorX;
      const dy = drag.currY - drag.anchorY;
      const dist = Math.hypot(dx, dy);
      const cDist = Math.min(dist, CONFIG.MAX_DRAG_DISTANCE);
      const px = dist > 0.1 ? drag.anchorX + (dx / dist) * cDist : drag.anchorX;
      const py = dist > 0.1 ? drag.anchorY + (dy / dist) * cDist : drag.anchorY;

      ctx.save();
      ctx.strokeStyle = 'rgba(200, 238, 255, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(drag.anchorX, drag.anchorY, 15, 0, Math.PI * 2);
      ctx.stroke();

      if (dist > 4) {
        ctx.strokeStyle = drag.valid
          ? `rgba(45, 232, 255, ${lerp(0.35, 0.85, drag.power).toFixed(3)})`
          : 'rgba(160, 190, 215, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(drag.anchorX, drag.anchorY);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = drag.valid ? 'rgba(45, 232, 255, 0.25)' : 'rgba(255,255,255,0.1)';
      ctx.strokeStyle = drag.valid ? '#2de8ff' : 'rgba(200,220,240,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, drag.valid ? 10 + drag.power * 3 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Subtle off-screen boss edge markers
    if (state === 'playing') {
      for (const key of ['left', 'right']) {
        const b = bosses[key];
        if (!b.alive) continue;
        const sx = (b.x - cam.x) * cam.zoom + viewW * 0.5;
        const sy = (b.y - cam.y) * cam.zoom + viewH * 0.5;
        if (sx >= 24 && sx <= viewW - 24 && sy >= 110 && sy <= viewH - 24) continue;

        const padX = 24;
        const padTop = 138;
        const padBot = 36;
        const angle = Math.atan2(sy - viewH * 0.5, sx - viewW * 0.5);
        const ex = clamp(sx, padX, viewW - padX);
        const ey = clamp(sy, padTop, viewH - padBot);

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(angle);
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const sx = mw / CONFIG.WORLD_W;
    const sy = mh / CONFIG.WORLD_H;

    miniCtx.clearRect(0, 0, mw, mh);

    // Subtle hub glow
    miniCtx.fillStyle = 'rgba(45, 232, 255, 0.14)';
    miniCtx.beginPath();
    miniCtx.arc(CONFIG.HUB_X * sx, CONFIG.HUB_Y * sy, 10, 0, Math.PI * 2);
    miniCtx.fill();

    // Lava floor strip
    miniCtx.fillStyle = 'rgba(255, 78, 36, 0.72)';
    miniCtx.fillRect(0, (CONFIG.WORLD_H - CONFIG.LAVA_HEIGHT) * sy, mw, mh);

    // Safe platforms
    miniCtx.fillStyle = 'rgba(36, 245, 184, 0.65)';
    for (const s of SOLIDS) {
      if (s.kind !== 'safe') continue;
      miniCtx.fillRect((s.x - s.w * 0.5) * sx, s.y * sy - 1, Math.max(4, s.w * sx), 2);
    }

    // Portals
    for (const p of PORTALS) {
      miniCtx.fillStyle = p.color;
      miniCtx.beginPath();
      miniCtx.arc(p.x * sx, p.y * sy, 2, 0, Math.PI * 2);
      miniCtx.fill();
    }

    // Boss markers (crown gold dot if defeated)
    for (const key of ['left', 'right']) {
      const b = bosses[key];
      const bx = b.x * sx;
      const by = b.y * sy;
      miniCtx.fillStyle = b.alive ? b.color : '#ffcb2b';
      if (key === 'left') {
        miniCtx.fillRect(bx - 3.5, by - 3.5, 7, 7);
      } else {
        miniCtx.beginPath();
        miniCtx.arc(bx, by, 3.8, 0, Math.PI * 2);
        miniCtx.fill();
      }
    }

    // Player pulsing dot
    miniCtx.fillStyle = '#ffffff';
    miniCtx.beginPath();
    miniCtx.arc(player.x * sx, player.y * sy, 3.0 + Math.sin(elapsedReal * 8) * 0.6, 0, Math.PI * 2);
    miniCtx.fill();
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawParallaxBackground();

    // World space transform
    ctx.save();
    ctx.translate(viewW * 0.5 + shakeX, viewH * 0.5 + shakeY);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    drawWorldLandmarks();
    drawWorldBoundsAndLava();
    drawSolids();
    drawPortals();
    drawEnemies();
    drawBosses();
    drawProjectiles();
    drawWorldTrajectory();
    drawPlayer();
    drawWorldFX();

    ctx.restore();

    // Pure screen space overlays
    drawScreenAimAndIndicators();
    drawMinimap();
  }

  /* =========================================================================
   *  BOOT & LOOP
   * ========================================================================= */
  let lastFrame = performance.now();

  function frame(now) {
    const rawDt = Math.max(0, (now - lastFrame) / 1000);
    lastFrame = now;
    update(rawDt);
    render();
    requestAnimationFrame(frame);
  }

  function init() {
    resize();
    initBosses();
    populateWorldEnemies();
    placePlayerAtHub();
    player.hp = getMaxHp();
    player.juice = getMaxJuice();

    updateMuteUI();
    updateAimStyleUI();
    updateMenuStats();
    updateHUD();

    window.addEventListener('resize', resize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
    }

    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  init();
})();
