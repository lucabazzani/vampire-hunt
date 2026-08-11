/* ==========================================================================
   Vampire Hunt - Configuration & Global Constants
   No ES6 modules - Exposed globally
   ========================================================================== */

const CONFIG = {
  // Render & Screen (16:9 retro viewport, scaled by CSS without distortion)
  CANVAS_WIDTH: 256,
  CANVAS_HEIGHT: 144,
  TILE_SIZE: 16,

  // Physics
  GRAVITY: 0.22,
  MAX_FALL_SPEED: 4.2,
  FRICTION: 0.82,

  // Player Settings
  PLAYER: {
    WIDTH: 12,
    HEIGHT: 24,
    SPEED: 1.2,
    JUMP_FORCE: -4.3,
    MAX_HP: 12,
    ATTACK_DURATION: 18, // frames
    ATTACK_COOLDOWN: 24,
    WHIP_REACH: 28,
    WHIP_HEIGHT: 10,
    INVULNERABLE_FRAMES: 45,
    INVULN_DURATION: 45,
  },

  // Enemy Settings
  ENEMIES: {
    SKELETON: {
      HP: 5,
      SPEED: 0.65,
    },
    BAT: {
      HP: 1,
      SPEED: 0.65,
    },
  },

  // Boss Settings
  BOSS: {
    WIDTH: 16,
    HEIGHT: 32,
    MAX_HP: 24,
    TELEPORT_INTERVAL: 180,
    FIREBALL_SPEED: 1,
  },

  MAX_STAGES: 3,

  // Color Palette & Visuals (Gothic Pixel Art)
  COLORS: {
    BACKGROUND: "#07040b",
    VOID: "#050208",
    NIGHT_PURPLE: "#13091d",
    DEEP_PURPLE: "#21122f",
    MIST_PURPLE: "#36204a",
    CRIMSON: "#9e1025",
    BLOOD_DARK: "#4b0712",
    GOLD_DARK: "#7f6320",
    STONE: "#51495e",
    STONE_LIGHT: "#80778d",
    STONE_SHADOW: "#18121f",
    NEON_ORANGE: "#ff7a18",
    NEON_YELLOW: "#ffe766",
    NEON_BLUE: "#64e8ff",
    // Castle & Tiles
    BRICK_DARK: "#20182b",
    BRICK_LIGHT: "#4c4358",
    BRICK_BORDER: "#0a050e",
    CLOCK_BRICK: "#282234",
    CLOCK_BRICK_LIGHT: "#6b5c45",
    THRONE_BRICK: "#2b0d19",
    THRONE_BRICK_GOLD: "#9c7a2d",
    PLATFORM_WOOD: "#56351e",

    // Hero (Inspirado en Soma Cruz: cabello plateado, abrigo oscuro)
    HERO_HAIR: "#f2f4ff",
    HERO_COAT: "#263052",
    HERO_SKIN: "#f0c7a2",
    HERO_BOOTS: "#120b08",
    WHIP_FLASH: "#ffe766",

    // Enemies
    SKELETON_BONE: "#d8d0ba",
    SKELETON_EYES: "#ff2438",
    BAT_WING: "#271134",
    BAT_BODY: "#7e1c79",

    // Boss (Drácula)
    DRACULA_CAPE: "#09070f",
    DRACULA_INSIDE: "#9e1025",
    DRACULA_SUIT: "#17131f",
    DRACULA_SKIN: "#d8d2cb",
    FIREBALL: "#4bc50f",

    // Visual Effects
    HIT_WHITE: "#ffffff",
    HUD_GOLD: "#d9b84c",
    HUD_RED: "#d91f32",
    HUD_DARK: "#0c0711",
    HUD_FRAME: "#6f5520",
  },

  // Level Stage Definitions (0, 1, 2)
  STAGES: [
    {
      id: 0,
      name: "1. Entrance Hall",
      bgColor: "#0c0811",
      widthInTiles: 40,
      heightInTiles: 10,
      spawnX: 32,
      spawnY: 100,
      nextStageTriggerX: 600,
      // Leyenda de Tiles:
      // 0 = Aire / Vacío
      // 1 = Bloque de piedra sólido
      // 2 = Plataforma de madera semi-sólida (se atraviesa saltando desde abajo)
      // 3 = Puerta de salida
      map: [
        [
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 2, 2,
          2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1,
        ],
        [
          1, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0,
          0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
      ],
      enemies: [
        { type: "skeleton", x: 180, y: 112, minX: 120, maxX: 240 },
        { type: "skeleton", x: 340, y: 112, minX: 280, maxX: 420 },
        { type: "skeleton", x: 480, y: 112, minX: 430, maxX: 560 },
      ],
    },

    {
      id: 1,
      name: "2. Clock Tower",
      bgColor: "#0d0907",
      widthInTiles: 40,
      heightInTiles: 10,
      spawnX: 24,
      spawnY: 112,
      nextStageTriggerX: 600,
      map: [
        [
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0,
          0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2,
          2, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 1, 1, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
        [
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
      ],
      movingPlatforms: [
        {
          x: 140,
          y: 80,
          width: 32,
          height: 8,
          startX: 120,
          endX: 200,
          speed: 0.8,
          dir: 1,
        },
        {
          x: 300,
          y: 96,
          width: 32,
          height: 8,
          startY: 60,
          endY: 110,
          speed: 0.7,
          dir: 1,
        },
      ],
      enemies: [
        { type: "bat", x: 160, y: 40, startY: 40, amplitude: 20, speed: 0.05 },
        { type: "bat", x: 280, y: 35, startY: 35, amplitude: 25, speed: 0.06 },
        { type: "bat", x: 420, y: 45, startY: 45, amplitude: 15, speed: 0.04 },
        { type: "skeleton", x: 460, y: 80, minX: 440, maxX: 520 },
      ],
    },

    {
      id: 2,
      name: "3. Throne Room",
      bgColor: "#14050a",
      widthInTiles: 20,
      heightInTiles: 10,
      spawnX: 32,
      spawnY: 112,
      nextStageTriggerX: -1, // Batalla de Boss sin salida directa
      map: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      boss: {
        type: "dracula",
        x: 230,
        y: 88,
        hp: 150,
        maxHp: 150,
      },
    },
  ],
};
