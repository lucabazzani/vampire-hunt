/* ==========================================================================
   Vampire Hunt - Game Entities
   Includes Base Entity, Player, Skeleton, Bat, Dracula, and Fireball
   ========================================================================== */

// --- BASE ENTITY ---
class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = 0;
    this.vy = 0;
    this.facing = "right";
    this.isGrounded = false;
    this.isDead = false;
    this.hp = 1;
    this.maxHp = 1;
    this.hitFlashTimer = 0;
  }

  takeDamage(amount) {
    if (this.hitFlashTimer > 0 || this.isDead) return false;
    this.hp -= amount;
    this.hitFlashTimer = 15; // Duración del destello en frames
    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
    }
    return true;
  }

  update() {
    if (this.hitFlashTimer > 0) this.hitFlashTimer--;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }
}

// --- PLAYER ---
class Player extends Entity {
  constructor(x, y) {
    super(x, y, CONFIG.PLAYER.WIDTH, CONFIG.PLAYER.HEIGHT);
    this.hp = CONFIG.PLAYER.MAX_HP;
    this.maxHp = CONFIG.PLAYER.MAX_HP;

    this.isAttacking = false;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.invulnerableTimer = 0;
  }

  update(input, level) {
    super.update();

    if (this.invulnerableTimer > 0) this.invulnerableTimer--;

    // Ataque con látigo
    if (input.keys.attack && this.attackCooldown <= 0 && !this.isAttacking) {
      this.isAttacking = true;
      this.attackTimer = CONFIG.PLAYER.ATTACK_DURATION;
      this.attackCooldown = CONFIG.PLAYER.ATTACK_COOLDOWN;
    }

    if (this.isAttacking) {
      this.attackTimer--;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
      }
    }

    if (this.attackCooldown > 0) this.attackCooldown--;

    // Movimiento horizontal
    if (input.keys.left) {
      this.vx = -CONFIG.PLAYER.SPEED;
      this.facing = "left";
    } else if (input.keys.right) {
      this.vx = CONFIG.PLAYER.SPEED;
      this.facing = "right";
    } else {
      this.vx = 0;
    }

    // Salto
    if (input.keys.jump && this.isGrounded) {
      this.vy = CONFIG.PLAYER.JUMP_FORCE;
      this.isGrounded = false;
    }

    // Gravedad
    this.vy += CONFIG.GRAVITY;

    // Colisiones con el mapa
    level.checkEntityCollisions(this);
  }

  getWhipBounds() {
    if (!this.isAttacking) return null;

    const whipX =
      this.facing === "left"
        ? this.x - CONFIG.PLAYER.WHIP_REACH
        : this.x + this.width;

    return {
      x: whipX,
      y: this.y + 4,
      width: CONFIG.PLAYER.WHIP_REACH,
      height: 12,
    };
  }

  takeDamage(amount) {
    if (this.invulnerableTimer > 0 || this.isDead) return false;

    const tookDamage = super.takeDamage(amount);
    if (tookDamage) {
      this.invulnerableTimer = CONFIG.PLAYER.INVULN_DURATION;
      // Empuje hacia atrás al recibir golpe
      this.vy = -3;
      this.vx = this.facing === "left" ? 3 : -3;
    }
    return tookDamage;
  }
}

// --- SKELETON ENEMY ---
class Skeleton extends Entity {
  constructor(x, y) {
    super(x, y, 12, 24);
    this.hp = CONFIG.ENEMIES.SKELETON.HP;
    this.maxHp = CONFIG.ENEMIES.SKELETON.HP;
    this.speed = CONFIG.ENEMIES.SKELETON.SPEED;
    this.vx = this.speed;
    this.facing = "right";
  }

  update(level) {
    super.update();

    // Invertir marcha al chocar con muros
    if (
      this.vx > 0 &&
      level.isSolidTileAt(this.x + this.width + 1, this.y + 12)
    ) {
      this.vx = -this.speed;
      this.facing = "left";
    } else if (this.vx < 0 && level.isSolidTileAt(this.x - 1, this.y + 12)) {
      this.vx = this.speed;
      this.facing = "right";
    }

    this.vy += CONFIG.GRAVITY;
    level.checkEntityCollisions(this);
  }
}

// --- BAT ENEMY ---
class Bat extends Entity {
  constructor(x, y) {
    super(x, y, 16, 12);
    this.hp = CONFIG.ENEMIES.BAT.HP;
    this.maxHp = CONFIG.ENEMIES.BAT.HP;
    this.speed = CONFIG.ENEMIES.BAT.SPEED;
    this.startY = y;
    this.waveAngle = Math.random() * Math.PI * 2;
    this.animFrame = 0;
  }

  update() {
    super.update();
    this.animFrame++;

    // Vuelo sinusoidal
    this.waveAngle += 0.05;
    this.x -= this.speed;
    this.y = this.startY + Math.sin(this.waveAngle) * 16;
  }
}

// --- DRACULA (BOSS) ---
class Dracula extends Entity {
  constructor(x, y) {
    super(x, y, CONFIG.BOSS.WIDTH, CONFIG.BOSS.HEIGHT);
    this.hp = CONFIG.BOSS.MAX_HP;
    this.maxHp = CONFIG.BOSS.MAX_HP;

    this.teleportTimer = CONFIG.BOSS.TELEPORT_INTERVAL;
    this.isTeleporting = false;
    this.shootTimer = 0;
    this.shouldShoot = false;
  }

  update(playerX) {
    super.update();

    // Mirar hacia el jugador
    this.facing = playerX < this.x ? "left" : "right";

    // Ciclo de teletransporte
    this.teleportTimer--;
    if (this.teleportTimer <= 0) {
      this.teleportTimer = CONFIG.BOSS.TELEPORT_INTERVAL;
      this.isTeleporting = true;
      this.shootTimer = 40; // Preparar bola de fuego tras aparecer
    }

    if (this.shootTimer > 0) {
      this.shootTimer--;
      if (this.shootTimer === 0) {
        this.shouldShoot = true;
      }
    }
  }

  teleportTo(x, y) {
    this.x = x;
    this.y = y;
    this.isTeleporting = false;
  }
}

// --- FIREBALL PROJECTILE ---
class Fireball extends Entity {
  constructor(x, y, targetX, targetY) {
    super(x, y, 8, 8);
    const angle = Math.atan2(targetY - y, targetX - x);
    const speed = CONFIG.BOSS.FIREBALL_SPEED;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
  }
}
