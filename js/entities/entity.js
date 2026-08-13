window.VH = window.VH || {};

VH.Entity = class {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = 0;
    this.vy = 0;
    this.facing = "right"; // "left" o "right"
    this.isGrounded = false;
    this.isDead = false;
    this.hp = 1;
    this.maxHp = 1;
    this.hitFlashTimer = 0;
  }

  takeDamage(amount) {
    if (this.hitFlashTimer > 0 || this.isDead) return false;
    this.hp -= amount;
    this.hitFlashTimer = 15; // Frames de parpadeo al recibir daño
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
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
};
