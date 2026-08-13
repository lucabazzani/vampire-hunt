window.VH = window.VH || {};

// --- 1. THRALL (ESQUELETO CON IA DE CAZA Y HUIDA POR POCA VIDA) ---
VH.Thrall = class extends VH.Entity {
  constructor(config) {
    super(config.x, config.y, 12, 24);
    this.type = "thrall";
    const cfg = (VH.CONFIG.ENEMIES && VH.CONFIG.ENEMIES.THRALL) || {
      HP: 5,
      SPEED: 0.65,
    };
    this.hp = cfg.HP;
    this.maxHp = cfg.HP;
    this.speed = cfg.SPEED;
    this.vx = this.speed;
    this.facing = "right";
    this.minX = config.minX || Math.max(16, config.x - 60);
    this.maxX = config.maxX || config.x + 60;
  }

  update(level, player) {
    super.update();

    const distToPlayer = player ? player.x - this.x : 999;
    const absDist = Math.abs(distToPlayer);
    const isLowHp = this.hp <= this.maxHp * 0.3; // Poca vida (<= 30%)

    // IA: Huida si tiene poca vida
    if (isLowHp && player && absDist < 120) {
      const fleeDir = distToPlayer < 0 ? 1 : -1;
      this.vx = fleeDir * (this.speed * 1.3); // Corre más rápido por miedo
      this.facing = fleeDir > 0 ? "right" : "left";
    }
    // IA: Persigue a Alaric si está cerca (< 90px)
    else if (absDist < 90 && player) {
      const chaseDir = distToPlayer < 0 ? -1 : 1;
      this.vx = chaseDir * this.speed;
      this.facing = chaseDir > 0 ? "right" : "left";
    }
    // Patrulla normal si no ve a Alaric
    else {
      if (this.x >= this.maxX) {
        this.vx = -this.speed;
        this.facing = "left";
      } else if (this.x <= this.minX) {
        this.vx = this.speed;
        this.facing = "right";
      }
    }

    // Paredes
    if (
      this.vx > 0 &&
      level &&
      level.isSolid(
        Math.floor((this.x + this.width + 1) / level.tileSize),
        Math.floor(this.y / level.tileSize),
      )
    ) {
      this.vx = -this.speed;
      this.facing = "left";
    } else if (
      this.vx < 0 &&
      level &&
      level.isSolid(
        Math.floor((this.x - 1) / level.tileSize),
        Math.floor(this.y / level.tileSize),
      )
    ) {
      this.vx = this.speed;
      this.facing = "right";
    }

    this.vy += VH.CONFIG.GRAVITY;
    if (level && VH.Physics) {
      VH.Physics.resolve(this, level);
    }
  }
};

// --- 2. NIGHT-WING (MURCIÉLAGO ENJAMBRE AÉREO) ---
VH.NightWing = class extends VH.Entity {
  constructor(config) {
    super(config.x, config.y, 16, 12);
    this.type = "wing";
    const cfg = (VH.CONFIG.ENEMIES && VH.CONFIG.ENEMIES.WING) || {
      HP: 1,
      SPEED: 0.8,
    };
    this.hp = cfg.HP;
    this.maxHp = cfg.HP;
    this.speed = config.speed || cfg.SPEED;
    this.vx = -this.speed;
    this.amplitude = config.amplitude || 16;
    this.startY = config.startY || config.y;
    this.waveAngle = Math.random() * Math.PI * 2;
    this.minX = config.minX || Math.max(16, config.x - 100);
    this.maxX = config.maxX || config.x + 100;
    this.animFrame = 0;
  }

  update(level, player) {
    super.update();
    this.animFrame++;
    this.waveAngle += 0.06;

    // IA: Flota dirigiéndose gradualmente hacia la posición X del jugador
    if (player) {
      const dx = player.x - this.x;
      if (Math.abs(dx) < 150) {
        this.vx = (dx < 0 ? -1 : 1) * this.speed;
        this.facing = this.vx > 0 ? "right" : "left";
      }
    }

    this.x += this.vx;
    this.y = this.startY + Math.sin(this.waveAngle) * this.amplitude;

    if (this.x >= this.maxX) {
      this.vx = -Math.abs(this.speed);
      this.facing = "left";
    } else if (this.x <= this.minX) {
      this.vx = Math.abs(this.speed);
      this.facing = "right";
    }
  }
};

// --- 3. BLOOD-CULTIST (CULTISTA DISTANCIA CON KITING DE SEGURIDAD) ---
VH.BloodCultist = class extends VH.Entity {
  constructor(config) {
    super(config.x, config.y, 12, 24);
    this.type = "cultist";
    const cfg = (VH.CONFIG.ENEMIES && VH.CONFIG.ENEMIES.CULTIST) || {
      HP: 8,
      SPEED: 0.5,
    };
    this.hp = cfg.HP;
    this.maxHp = cfg.HP;
    this.speed = cfg.SPEED;
    this.facing = config.facing || "left";
    this.shootTimer = 110;
    this.shouldShoot = false;
    this.animFrame = 0;
  }

  update(level, player) {
    super.update();
    this.animFrame++;

    if (player) {
      const dist = player.x - this.x;
      const absDist = Math.abs(dist);
      this.facing = dist < 0 ? "left" : "right";

      // IA Kiting: Mantiene distancia de seguridad. Si Alaric se acerca demasiado (<50px), retrocede.
      if (absDist < 50) {
        this.vx = dist < 0 ? this.speed : -this.speed; // Retrocede
      } else if (absDist > 130) {
        this.vx = dist < 0 ? -this.speed : this.speed; // Se acerca
      } else {
        this.vx = 0; // Distancia óptima de disparo
      }

      // Disparo periódico de orbes de sangre
      this.shootTimer--;
      if (this.shootTimer <= 0) {
        this.shootTimer = 110;
        this.shouldShoot = true; // Señal para que app.js genere el proyectil
      }
    }

    this.vy += VH.CONFIG.GRAVITY;
    if (level && VH.Physics) {
      VH.Physics.resolve(this, level);
    }
  }
};

// --- 4. SHADOW-STALKER (ACECHADOR ÁGIL QUE SALTA A POR TI) ---
VH.ShadowStalker = class extends VH.Entity {
  constructor(config) {
    super(config.x, config.y, 14, 18);
    this.type = "stalker";
    const cfg = (VH.CONFIG.ENEMIES && VH.CONFIG.ENEMIES.STALKER) || {
      HP: 10,
      SPEED: 1.0,
    };
    this.hp = cfg.HP;
    this.maxHp = cfg.HP;
    this.speed = cfg.SPEED;
    this.vx = -this.speed;
    this.facing = "left";
    this.jumpCooldown = 0;
    this.minX = config.minX || Math.max(16, config.x - 80);
    this.maxX = config.maxX || config.x + 80;
    this.animFrame = 0;
  }

  update(level, player) {
    super.update();
    this.animFrame++;
    if (this.jumpCooldown > 0) this.jumpCooldown--;

    if (player && this.isGrounded) {
      const dx = player.x - this.x;
      const absDx = Math.abs(dx);
      this.facing = dx < 0 ? "left" : "right";

      // IA Salto Emboscada: Si Alaric está a menos de 85px, salta parabólicamente hacia él
      if (absDx < 85 && this.jumpCooldown <= 0) {
        this.jumpCooldown = 90; // Cooldown entre saltos
        this.vy = -3.8; // Impulso vertical
        this.vx = dx < 0 ? -1.8 : 1.8; // Impulso horizontal hacia Alaric
      } else if (absDx >= 85) {
        if (this.x >= this.maxX) {
          this.vx = -this.speed;
        } else if (this.x <= this.minX) {
          this.vx = this.speed;
        }
      }
    }

    this.vy += VH.CONFIG.GRAVITY;
    if (level && VH.Physics) {
      VH.Physics.resolve(this, level);
    }
  }
};

// --- 5. GUARDIAN SQUIRE (MINI-BOSS EMBESTIDOR) ---
VH.GuardianSquire = class extends VH.Entity {
  constructor(config) {
    super(config.x, config.y, 18, 28);
    this.type = "squire";
    const cfg = (VH.CONFIG.BOSS && VH.CONFIG.BOSS.SQUIRE) || {
      HP: 50,
      SPEED: 0.5,
    };
    this.hp = config.hp || cfg.HP;
    this.maxHp = config.maxHp || cfg.HP;
    this.speed = cfg.SPEED;
    this.vx = -this.speed;
    this.facing = "left";
    this.minX = config.minX || Math.max(32, config.x - 120);
    this.maxX = config.maxX || config.x + 120;
    this.animFrame = 0;
  }

  update(level, player) {
    super.update();
    this.animFrame++;

    if (player) {
      const dx = player.x - this.x;
      const absDx = Math.abs(dx);
      this.facing = dx < 0 ? "left" : "right";

      // IA Embestida: Avanza pesado. Al estar cerca (< 40px) acelera con el mandoble
      if (absDx < 40 && this.isGrounded && Math.random() < 0.03) {
        this.vx = dx < 0 ? -2.0 : 2.2;
      } else if (this.isGrounded) {
        this.vx = dx < 0 ? -this.speed : this.speed;
      }
    }

    this.vy += VH.CONFIG.GRAVITY;
    if (level && VH.Physics) {
      VH.Physics.resolve(this, level);
    }
  }
};

// --- 6. LORD MALAKOR (BOSS FINAL CON TELETRANSPORTACIÓN Y RAFAGAS) ---
VH.LordMalakor = class extends VH.Entity {
  constructor(config) {
    super(config.x, config.y, 18, 32);
    this.type = "malakor";
    const cfg = (VH.CONFIG.BOSS && VH.CONFIG.BOSS.MALAKOR) || {
      HP: 150,
      SPEED: 0.8,
    };
    this.hp = config.hp || cfg.HP;
    this.maxHp = config.maxHp || cfg.HP;
    this.teleportTimer = 150;
    this.isTeleporting = false;
    this.shouldShoot = false;
    this.animFrame = 0;
  }

  update(level, player) {
    super.update();
    this.animFrame++;

    if (player) {
      this.facing = player.x < this.x ? "left" : "right";
    }

    // Fase Furia: Si tiene menos del 40% de vida, se teletransporta más rápido
    const isEnraged = this.hp <= this.maxHp * 0.4;
    const interval = isEnraged ? 80 : 150;

    this.teleportTimer--;
    if (this.teleportTimer <= 0) {
      this.teleportTimer = interval;
      this.isTeleporting = true;
      this.shouldShoot = true; // Genera orbes mágicos al reaparecer
    }
  }

  teleportTo(x, y) {
    this.x = x;
    this.y = y;
    this.isTeleporting = false;
  }
};

// --- 7. PROYECTIL DE SANGRE ---
VH.BloodOrb = class extends VH.Entity {
  constructor(x, y, targetX, targetY) {
    super(x, y, 6, 6);
    this.type = "orb";
    const angle = Math.atan2(targetY - y, targetX - x);
    const speed = 1.5;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.lifeTimer = 180;
  }

  update(level) {
    this.x += this.vx;
    this.y += this.vy;
    this.lifeTimer--;

    if (this.lifeTimer <= 0) {
      this.isDead = true;
    }
    if (
      level &&
      level.isSolid(
        Math.floor((this.x + 3) / level.tileSize),
        Math.floor((this.y + 3) / level.tileSize),
      )
    ) {
      this.isDead = true;
    }
  }
};
