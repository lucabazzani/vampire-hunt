window.VH = window.VH || {};

VH.Player = class extends VH.Entity {
  constructor(x, y) {
    const cfg = VH.CONFIG.PLAYER || { WIDTH: 12, HEIGHT: 24, MAX_HP: 1000 };
    super(x, y, cfg.WIDTH, cfg.HEIGHT);

    this.hp = cfg.MAX_HP;
    this.maxHp = cfg.MAX_HP;
    this.isAttacking = false;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.invulnerableTimer = 0;
    this.animFrame = 0;
  }

  update(input, level) {
    super.update();
    this.animFrame++;

    if (this.invulnerableTimer > 0) this.invulnerableTimer--;

    // Ataque con Látigo (Z o J)
    if (
      input &&
      (input.isPressed("KeyZ") || input.isPressed("KeyJ")) &&
      this.attackCooldown <= 0 &&
      !this.isAttacking
    ) {
      this.isAttacking = true;
      this.attackTimer = VH.CONFIG.PLAYER.ATTACK_DURATION;
      this.attackCooldown = VH.CONFIG.PLAYER.ATTACK_COOLDOWN;
    }

    if (this.isAttacking) {
      this.attackTimer--;
      if (this.attackTimer <= 0) this.isAttacking = false;
    }

    if (this.attackCooldown > 0) this.attackCooldown--;

    // Movimiento Horizontal
    if (input) {
      if (input.isPressed("ArrowLeft") || input.isPressed("KeyA")) {
        this.vx = -VH.CONFIG.PLAYER.SPEED;
        this.facing = "left";
      } else if (input.isPressed("ArrowRight") || input.isPressed("KeyD")) {
        this.vx = VH.CONFIG.PLAYER.SPEED;
        this.facing = "right";
      } else {
        this.vx = 0;
      }

      // Salto (Espacio o X)
      if (
        (input.isPressed("Space") || input.isPressed("KeyX")) &&
        this.isGrounded
      ) {
        this.vy = VH.CONFIG.PLAYER.JUMP_FORCE;
        this.isGrounded = false;
      }
    }

    // Gravedad
    this.vy += VH.CONFIG.GRAVITY;

    // Resolución de colisiones
    if (level && VH.Physics) {
      VH.Physics.resolve(this, level);
    }
  }

  getWhipBounds() {
    if (!this.isAttacking) return null;
    const reach = VH.CONFIG.PLAYER.WHIP_REACH;
    const whipX = this.facing === "left" ? this.x - reach : this.x + this.width;
    return { x: whipX, y: this.y + 6, width: reach, height: 10 };
  }
};
