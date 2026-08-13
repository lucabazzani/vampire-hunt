window.VH = window.VH || {};

VH.CONFIG = {
  CANVAS_WIDTH: 256,
  CANVAS_HEIGHT: 144,
  TILE_SIZE: 16,

  GRAVITY: 0.22,
  MAX_FALL_SPEED: 4.2,
  FRICTION: 0.82,

  PLAYER: {
    WIDTH: 12,
    HEIGHT: 24,
    SPEED: 1.2,
    JUMP_FORCE: -4.3,
    MAX_HP: 12,
    ATTACK_DURATION: 18,
    ATTACK_COOLDOWN: 24,
    WHIP_REACH: 28,
    WHIP_HEIGHT: 10,
    INVULNERABLE_FRAMES: 45,
    INVULN_DURATION: 45,
  },

  ENEMIES: {
    THRALL: { HP: 5, SPEED: 0.65 },
    WING: { HP: 1, SPEED: 0.8 },
    CULTIST: { HP: 8, SPEED: 0.4 },
    STALKER: { HP: 10, SPEED: 1.0 },
  },

  // Bosses
  BOSS: {
    SQUIRE: { HP: 50, SPEED: 0.5, WIDTH: 18, HEIGHT: 28 },
    MALAKOR: {
      HP: 150,
      SPEED: 0.8,
      TELEPORT_INTERVAL: 180,
      FIREBALL_SPEED: 1.0,
      WIDTH: 18,
      HEIGHT: 32,
    },
  },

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

    // Alaric (Héroe)
    HERO_HAIR: "#f2f4ff",
    HERO_COAT: "#263052",
    HERO_SKIN: "#f0c7a2",
    HERO_BOOTS: "#120b08",
    WHIP_FLASH: "#ffe766",

    // Escenario & Tiles
    BRICK_DARK: "#20182b",
    BRICK_LIGHT: "#4c4358",
    BRICK_BORDER: "#0a050e",
    PLATFORM_WOOD: "#56351e",

    // Enemigos
    SKELETON_BONE: "#d8d0ba",
    SKELETON_EYES: "#ff2438",
    BAT_WING: "#271134",
    BAT_BODY: "#7e1c79",

    // Nuevos Colores de Armadura y Fuego Espectral (Bosses)
    ARMOR_STEEL: "#606278",
    ARMOR_LIGHT: "#9396ac",
    ARMOR_DARK: "#2d2f3d",
    SPECTRAL_FLAME: "#3bf0ac",

    // Lord Malakor
    DRACULA_CAPE: "#09070f",
    DRACULA_INSIDE: "#9e1025",
    DRACULA_SUIT: "#17131f",
    DRACULA_SKIN: "#d8d2cb",

    // UI
    HIT_WHITE: "#ffffff",
    HUD_GOLD: "#d9b84c",
    HUD_RED: "#d91f32",
    HUD_DARK: "#0c0711",
    HUD_FRAME: "#6f5520",
  },

  // --- CONFIGURACIÓN DE ESCENARIOS Y MAPAS ---
  MAX_STAGES: 3,
  STAGES: [
    // --- STAGE 0: EL PATIO EXTERIOR ---
    {
      id: 0,
      name: "1. El Patio Exterior",
      bgColor: "#0c0811",
      spawnX: 32,
      spawnY: 96,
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
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0,
          2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0,
          0, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1,
        ],
        [
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
      ],
      enemies: [
        { type: "thrall", x: 160, y: 96, minX: 100, maxX: 220 },
        { type: "wing", x: 220, y: 40, startY: 40, amplitude: 16, speed: 0.8 },
        { type: "thrall", x: 360, y: 96, minX: 280, maxX: 420 },
      ],
      movingPlatforms: [],
    },

    // --- STAGE 1: EL OSARIO (CATACUMBAS & PLATAFORMAS MÓVILES) ---
    {
      id: 1,
      name: "2. El Osario",
      bgColor: "#08040d",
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
          0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2,
          2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2,
          2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
        ],
        [
          1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1,
        ],
        [
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
          1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ],
      ],
      enemies: [
        { type: "thrall", x: 120, y: 112, minX: 80, maxX: 180 },
        { type: "cultist", x: 280, y: 112, facing: "left" },
        { type: "squire", x: 480, y: 100, facing: "left" }, // Mini-Boss Guardian Squire custodiando la puerta!
      ],
      movingPlatforms: [],
    },

    // --- STAGE 2: LA AGUJA MALDITA (SALÓN DEL TRONO & LORD MALAKOR) ---
    {
      id: 2,
      name: "3. La Aguja Maldita",
      bgColor: "#14050a",
      spawnX: 32,
      spawnY: 112,
      nextStageTriggerX: 300,
      map: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      enemies: [
        { type: "stalker", x: 120, y: 104, facing: "left" },
        { type: "malakor", x: 230, y: 88, facing: "left" },
      ],
      movingPlatforms: [],
    },
  ],
};
