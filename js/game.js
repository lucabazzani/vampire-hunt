/* ==========================================================================
   Vampire Hunt - Main Game Logic & Loop
   Integrates Level, Input, Entities, Audio, and HUD
   ========================================================================== */

// --- AUDIO SYNTHESIZER (Web Audio API) ---
class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  playTone(freq, type, duration, vol = 0.1) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        this.ctx.currentTime + duration,
      );
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  jump() {
    this.playTone(400, "square", 0.15, 0.08);
  }
  whip() {
    this.playTone(180, "sawtooth", 0.1, 0.12);
  }
  hit() {
    this.playTone(90, "square", 0.2, 0.15);
  }
  enemyDie() {
    this.playTone(120, "triangle", 0.25, 0.1);
  }
  win() {
    this.playTone(587.33, "sine", 0.4, 0.15);
  }
}

// --- LEVEL MANAGEMENT ---
class Level {
  constructor(stageId) {
    this.stageId = stageId;
    this.tileSize = CONFIG.TILE_SIZE;
    this.movingPlatforms = [];
    this.map = [];
    this.width = 0;
    this.height = 0;
    this.doorPos = { x: 0, y: 0 };
    this.loadStage(stageId);
  }

  loadStage(stageId) {
    // Leyenda: 0: Aire, 1: Ladrillo Sólido, 2: Plataforma Madera, 3: Puerta de Salida
    if (stageId === 0) {
      // Stage 0: Entrada al Castillo
      this.rawMap = [
        "1111111111111111111111111111111111111111",
        "1000000000000000000000000000000000000001",
        "1000000000000000000000000000000000000001",
        "1000000000000000000000000000000000000001",
        "1000000000000000222200000000000000000001",
        "1000000000000000000000000000000000000001",
        "1000000222200000000000000222200000000001",
        "1000000000000000000000000000000000000031",
        "1111111111111111111111111111111111111111",
      ];
    } else if (stageId === 1) {
      // Stage 1: Torre del Reloj (Plataformas móviles)
      this.rawMap = [
        "1111111111111111111111111111111111111111",
        "1000000000000000000000000000000000000001",
        "100000000000000000000000000000222200001",
        "1000000000022220000000000000000000000001",
        "1000022220000000000002222000000000000001",
        "1000000000000000000000000000000000000001",
        "1022200000000000222200000000000000000001",
        "1000000000000000000000000000000000000031",
        "1111111111111111111111111111111111111111",
      ];
      this.movingPlatforms.push({
        x: 100,
        y: 90,
        width: 32,
        height: 6,
        dir: 1,
        minX: 80,
        maxX: 160,
        speed: 0.8,
      });
    } else {
      // Stage 2: Salón del Trono (Drácula Boss Arena)
      this.rawMap = [
        "1111111111111111111111111111111111111111",
        "1000000000000000000000000000000000000001",
        "1000000000000000000000000000000000000001",
        "1000000000000000000000000000000000000001",
        "1000000000000000000000000000000000000001",
        "1000000222200000000000000222200000000001",
        "1000000000000000000000000000000000000001",
        "1000000000000000000000000000000000000001",
        "1111111111111111111111111111111111111111",
      ];
    }

    this.height = this.rawMap.length;
    this.width = this.rawMap[0].length;
    this.map = [];

    for (let r = 0; r < this.height; r++) {
      this.map[r] = [];
      for (let c = 0; c < this.width; c++) {
        const val = parseInt(this.rawMap[r][c]);
        this.map[r][c] = val;
        if (val === 3) {
          this.doorPos = { x: c * this.tileSize, y: r * this.tileSize };
        }
      }
    }
  }

  update() {
    this.movingPlatforms.forEach((p) => {
      p.x += p.speed * p.dir;
      if (p.x >= p.maxX || p.x <= p.minX) {
        p.dir *= -1;
      }
    });
  }

  getTile(col, row) {
    if (row < 0 || row >= this.height || col < 0 || col >= this.width) {
      return 1;
    }
    return this.map[row][col];
  }

  isSolidTileAt(x, y) {
    const col = Math.floor(x / this.tileSize);
    const row = Math.floor(y / this.tileSize);
    return this.getTile(col, row) === 1;
  }

  checkEntityCollisions(entity) {
    // Colisión Horizontal
    entity.x += entity.vx;
    if (entity.vx > 0) {
      let rightCol = Math.floor((entity.x + entity.width) / this.tileSize);
      let topRow = Math.floor(entity.y / this.tileSize);
      let bottomRow = Math.floor(
        (entity.y + entity.height - 1) / this.tileSize,
      );
      for (let r = topRow; r <= bottomRow; r++) {
        if (this.getTile(rightCol, r) === 1) {
          entity.x = rightCol * this.tileSize - entity.width;
          entity.vx = 0;
          break;
        }
      }
    } else if (entity.vx < 0) {
      let leftCol = Math.floor(entity.x / this.tileSize);
      let topRow = Math.floor(entity.y / this.tileSize);
      let bottomRow = Math.floor(
        (entity.y + entity.height - 1) / this.tileSize,
      );
      for (let r = topRow; r <= bottomRow; r++) {
        if (this.getTile(leftCol, r) === 1) {
          entity.x = (leftCol + 1) * this.tileSize;
          entity.vx = 0;
          break;
        }
      }
    }

    // Colisión Vertical
    entity.isGrounded = false;
    entity.y += entity.vy;

    if (entity.vy >= 0) {
      let bottomRow = Math.floor((entity.y + entity.height) / this.tileSize);
      let leftCol = Math.floor((entity.x + 1) / this.tileSize);
      let rightCol = Math.floor((entity.x + entity.width - 1) / this.tileSize);

      for (let c = leftCol; c <= rightCol; c++) {
        let tile = this.getTile(c, bottomRow);
        if (
          tile === 1 ||
          (tile === 2 &&
            entity.y + entity.height - entity.vy <= bottomRow * this.tileSize)
        ) {
          entity.y = bottomRow * this.tileSize - entity.height;
          entity.vy = 0;
          entity.isGrounded = true;
          break;
        }
      }

      // Plataformas Móviles
      this.movingPlatforms.forEach((p) => {
        if (
          entity.x + entity.width > p.x &&
          entity.x < p.x + p.width &&
          entity.y + entity.height >= p.y &&
          entity.y + entity.height <= p.y + p.height + 4 &&
          entity.vy >= 0
        ) {
          entity.y = p.y - entity.height;
          entity.vy = 0;
          entity.isGrounded = true;
          entity.x += p.speed * p.dir;
        }
      });
    } else if (entity.vy < 0) {
      let topRow = Math.floor(entity.y / this.tileSize);
      let leftCol = Math.floor((entity.x + 1) / this.tileSize);
      let rightCol = Math.floor((entity.x + entity.width - 1) / this.tileSize);

      for (let c = leftCol; c <= rightCol; c++) {
        if (this.getTile(c, topRow) === 1) {
          entity.y = (topRow + 1) * this.tileSize;
          entity.vy = 0;
          break;
        }
      }
    }
  }

  draw(ctx) {
    for (let r = 0; r < this.height; r++) {
      for (let c = 0; c < this.width; c++) {
        const tile = this.map[r][c];
        SpriteRenderer.drawTile(
          ctx,
          tile,
          c * this.tileSize,
          r * this.tileSize,
          this.tileSize,
          this.stageId,
        );
      }
    }
    this.movingPlatforms.forEach((p) =>
      SpriteRenderer.drawMovingPlatform(ctx, p),
    );
  }
}

// --- MAIN GAME ENGINE ---
class Game {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;

    this.input = new InputHandler();
    this.sfx = new SoundEffects();

    this.gameState = "START"; // START, PLAYING, GAME_OVER, VICTORY
    this.currentStage = 0;
    this.score = 0;

    this.level = null;
    this.player = null;
    this.enemies = [];
    this.boss = null;
    this.fireballs = [];
    this.camera = { x: 0, y: 0, targetX: 0 };
    this.frameCount = 0;

    this.initEventListeners();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  initEventListeners() {
    window.addEventListener("keydown", (e) => {
      this.sfx.init();
      if (
        this.gameState === "START" ||
        this.gameState === "GAME_OVER" ||
        this.gameState === "VICTORY"
      ) {
        if (e.code === "KeyX" || e.code === "Space" || e.code === "Enter") {
          this.startNewGame();
        }
      }
    });
  }

  startNewGame() {
    this.score = 0;
    this.currentStage = 0;
    this.loadStage(this.currentStage);
    this.gameState = "PLAYING";
  }

  loadStage(stageId) {
    this.currentStage = stageId;
    this.level = new Level(stageId);
    this.player = new Player(20, 90);
    this.enemies = [];
    this.boss = null;
    this.fireballs = [];
    this.camera.x = 0;
    this.camera.y = 0;
    this.camera.targetX = 0;

    if (stageId === 0) {
      this.enemies.push(new Skeleton(120, 90));
      this.enemies.push(new Bat(200, 40));
      this.enemies.push(new Skeleton(220, 90));
    } else if (stageId === 1) {
      this.enemies.push(new Bat(100, 30));
      this.enemies.push(new Skeleton(160, 70));
      this.enemies.push(new Bat(240, 40));
    } else if (stageId === 2) {
      this.boss = new Dracula(240, 80);
    }
  }

  nextStage() {
    if (this.currentStage < CONFIG.MAX_STAGES - 1) {
      this.loadStage(this.currentStage + 1);
    } else {
      this.gameState = "VICTORY";
      this.sfx.win();
    }
  }

  update() {
    this.frameCount++;
    if (this.gameState !== "PLAYING") return;

    this.level.update();
    this.player.update(this.input, this.level);
    this.updateCamera();

    if (this.input.isJustPressed("jump") && this.player.isGrounded) {
      this.sfx.jump();
    }
    if (this.input.isJustPressed("attack")) {
      this.sfx.whip();
    }

    if (this.player.isDead || this.player.y > CONFIG.CANVAS_HEIGHT) {
      this.gameState = "GAME_OVER";
      this.sfx.hit();
      return;
    }

    // Puerta al siguiente nivel
    if (this.currentStage < 2) {
      const door = this.level.doorPos;
      if (
        this.player.x + this.player.width >= door.x &&
        this.player.y + this.player.height >= door.y
      ) {
        this.nextStage();
        return;
      }
    }

    const whipBox = this.player.getWhipBounds();

    // Actualizar Enemigos
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(this.level);

      if (whipBox && this.checkAABB(whipBox, enemy.getBounds())) {
        if (enemy.takeDamage(1)) {
          this.sfx.enemyDie();
        }
      }

      if (
        !enemy.isDead &&
        this.checkAABB(this.player.getBounds(), enemy.getBounds())
      ) {
        if (this.player.takeDamage(1)) {
          this.sfx.hit();
        }
      }

      if (enemy.isDead) {
        this.score += 100;
        this.enemies.splice(i, 1);
      }
    }

    // Actualizar Boss (Drácula)
    if (this.boss && !this.boss.isDead) {
      this.boss.update(this.player.x);

      if (this.boss.isTeleporting) {
        const spawnPositions = [
          { x: 40, y: 80 },
          { x: 140, y: 50 },
          { x: 230, y: 80 },
        ];
        const nextPos =
          spawnPositions[Math.floor(Math.random() * spawnPositions.length)];
        this.boss.teleportTo(nextPos.x, nextPos.y);
      }

      if (this.boss.shouldShoot) {
        this.boss.shouldShoot = false;
        this.fireballs.push(
          new Fireball(
            this.boss.x,
            this.boss.y + 8,
            this.player.x,
            this.player.y,
          ),
        );
      }

      if (
        whipBox &&
        !this.boss.isTeleporting &&
        this.checkAABB(whipBox, this.boss.getBounds())
      ) {
        if (this.boss.takeDamage(1)) {
          this.sfx.hit();
        }
      }

      if (
        !this.boss.isTeleporting &&
        this.checkAABB(this.player.getBounds(), this.boss.getBounds())
      ) {
        if (this.player.takeDamage(2)) {
          this.sfx.hit();
        }
      }

      if (this.boss.isDead) {
        this.score += 1000;
        this.nextStage();
      }
    }

    // Actualizar Bolas de Fuego
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const fb = this.fireballs[i];
      fb.update();

      if (whipBox && this.checkAABB(whipBox, fb.getBounds())) {
        this.fireballs.splice(i, 1);
        continue;
      }

      if (this.checkAABB(this.player.getBounds(), fb.getBounds())) {
        if (this.player.takeDamage(1)) {
          this.sfx.hit();
        }
        this.fireballs.splice(i, 1);
        continue;
      }

      if (
        fb.x < 0 ||
        fb.x > CONFIG.CANVAS_WIDTH ||
        fb.y < 0 ||
        fb.y > CONFIG.CANVAS_HEIGHT
      ) {
        this.fireballs.splice(i, 1);
      }
    }

    this.input.update();
  }

  updateCamera() {
    if (!this.level || !this.player) return;

    const worldWidth = this.level.width * this.level.tileSize;
    const maxX = Math.max(0, worldWidth - CONFIG.CANVAS_WIDTH);
    const desiredX =
      this.player.x + this.player.width / 2 - CONFIG.CANVAS_WIDTH / 2;

    this.camera.targetX = Math.max(0, Math.min(maxX, desiredX));
    this.camera.x += (this.camera.targetX - this.camera.x) * 0.12;

    if (Math.abs(this.camera.targetX - this.camera.x) < 0.05) {
      this.camera.x = this.camera.targetX;
    }
  }

  checkAABB(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  draw() {
    this.ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.gameState === "START") {
      this.drawStartScreen();
      return;
    }

    if (this.gameState === "GAME_OVER") {
      this.drawGameOverScreen();
      return;
    }

    if (this.gameState === "VICTORY") {
      this.drawVictoryScreen();
      return;
    }

    this.drawBackdrop();

    this.ctx.save();
    this.ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));

    this.level.draw(this.ctx);

    this.enemies.forEach((e) => {
      if (e instanceof Skeleton) SpriteRenderer.drawSkeleton(this.ctx, e);
      if (e instanceof Bat) SpriteRenderer.drawBat(this.ctx, e);
    });

    if (this.boss && !this.boss.isDead) {
      SpriteRenderer.drawDracula(this.ctx, this.boss);
    }

    this.fireballs.forEach((fb) => SpriteRenderer.drawFireball(this.ctx, fb));
    SpriteRenderer.drawPlayer(this.ctx, this.player);

    this.ctx.restore();

    this.drawHUD();
  }

  drawBackdrop() {
    const c = CONFIG.COLORS;
    const cam = Math.round(this.camera.x);
    this.ctx.fillStyle = c.VOID;
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    this.ctx.fillStyle = c.NIGHT_PURPLE;
    this.ctx.fillRect(0, 18, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT - 18);
    this.ctx.fillStyle = c.DEEP_PURPLE;
    this.ctx.fillRect(0, 54, CONFIG.CANVAS_WIDTH, 48);
    this.ctx.fillStyle = c.BLOOD_DARK;
    this.ctx.fillRect(0, 102, CONFIG.CANVAS_WIDTH, 42);

    const parallax = Math.floor(cam * 0.35) % 64;
    for (let x = -parallax - 16; x < CONFIG.CANVAS_WIDTH + 64; x += 64) {
      this.ctx.fillStyle = "#0b0610";
      this.ctx.fillRect(x, 34, 16, 74);
      this.ctx.fillRect(x - 5, 28, 26, 6);
      this.ctx.fillRect(x + 3, 20, 10, 8);
      this.ctx.fillStyle = c.MIST_PURPLE;
      this.ctx.fillRect(x + 4, 45, 3, 20);
      this.ctx.fillRect(x + 10, 45, 3, 20);
    }

    this.ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    for (let x = 0; x < CONFIG.CANVAS_WIDTH; x += 32) {
      this.ctx.fillRect(x + ((this.frameCount >> 3) % 8), 26, 10, 1);
    }
  }

  drawHUD() {
    const c = CONFIG.COLORS;
    this.drawPanel(2, 2, CONFIG.CANVAS_WIDTH - 4, 20);

    this.ctx.font = "7px monospace";
    this.drawTextShadow("HP", 8, 12, c.HUD_GOLD);
    this.drawHealthBlocks(25, 6, CONFIG.PLAYER.MAX_HP, this.player.hp, 4, 7);

    this.drawTextShadow(`STAGE ${this.currentStage + 1}`, 101, 12, c.HUD_GOLD);
    this.drawTextShadow(
      `SCORE ${String(this.score).padStart(5, "0")}`,
      158,
      12,
      c.HUD_GOLD,
    );

    this.ctx.fillStyle = c.HUD_FRAME;
    this.ctx.fillRect(88, 5, 1, 14);
    this.ctx.fillRect(148, 5, 1, 14);

    if (this.boss && !this.boss.isDead) {
      this.drawPanel(42, 24, 172, 14);
      this.ctx.font = "7px monospace";
      this.drawTextShadow("DRACULA", 49, 34, c.HUD_RED);
      this.drawHealthBlocks(91, 28, CONFIG.BOSS.MAX_HP, this.boss.hp, 4, 6);
    }
  }

  drawStartScreen() {
    this.drawTitleBackdrop();
    this.drawScreenFrame(24, 18, 208, 104);

    this.ctx.textAlign = "center";
    this.ctx.font = "18px monospace";
    this.drawTextShadow(
      "VAMPIRE",
      CONFIG.CANVAS_WIDTH / 2,
      52,
      CONFIG.COLORS.HUD_RED,
    );
    this.ctx.font = "17px monospace";
    this.drawTextShadow(
      "HUNT",
      CONFIG.CANVAS_WIDTH / 2,
      70,
      CONFIG.COLORS.HUD_GOLD,
    );

    if (Math.floor(this.frameCount / 24) % 2 === 0) {
      this.ctx.font = "8px monospace";
      this.drawTextShadow(
        "PRESS X / SPACE",
        CONFIG.CANVAS_WIDTH / 2,
        94,
        CONFIG.COLORS.NEON_YELLOW,
      );
    }

    this.ctx.font = "7px monospace";
    this.drawTextShadow(
      "ARROWS/WASD MOVE  Z WHIP",
      CONFIG.CANVAS_WIDTH / 2,
      111,
      "#b9afc5",
    );
    this.ctx.textAlign = "left";
  }

  drawGameOverScreen() {
    this.drawTitleBackdrop();
    this.drawScreenFrame(35, 28, 186, 82);
    this.ctx.textAlign = "center";
    this.ctx.font = "17px monospace";
    this.drawTextShadow(
      "GAME OVER",
      CONFIG.CANVAS_WIDTH / 2,
      61,
      CONFIG.COLORS.HUD_RED,
    );
    if (Math.floor(this.frameCount / 24) % 2 === 0) {
      this.ctx.font = "8px monospace";
      this.drawTextShadow(
        "PRESS X TO RETRY",
        CONFIG.CANVAS_WIDTH / 2,
        88,
        CONFIG.COLORS.HUD_GOLD,
      );
    }
    this.ctx.textAlign = "left";
  }

  drawVictoryScreen() {
    this.drawTitleBackdrop();
    this.drawScreenFrame(26, 24, 204, 92);
    this.ctx.textAlign = "center";
    this.ctx.font = "13px monospace";
    this.drawTextShadow(
      "CASTLE CONQUERED",
      CONFIG.CANVAS_WIDTH / 2,
      53,
      CONFIG.COLORS.HUD_GOLD,
    );
    this.ctx.font = "8px monospace";
    this.drawTextShadow(
      `FINAL SCORE ${this.score}`,
      CONFIG.CANVAS_WIDTH / 2,
      78,
      "#ffffff",
    );
    if (Math.floor(this.frameCount / 24) % 2 === 0) {
      this.drawTextShadow(
        "PRESS X TO PLAY AGAIN",
        CONFIG.CANVAS_WIDTH / 2,
        99,
        CONFIG.COLORS.NEON_YELLOW,
      );
    }
    this.ctx.textAlign = "left";
  }

  drawHealthBlocks(x, y, max, current, blockW, blockH) {
    for (let i = 0; i < max; i++) {
      const bx = x + i * (blockW + 1);
      this.ctx.fillStyle = CONFIG.COLORS.STONE_SHADOW;
      this.ctx.fillRect(bx, y, blockW, blockH);
      this.ctx.fillStyle =
        i < current ? CONFIG.COLORS.HUD_RED : CONFIG.COLORS.DEEP_PURPLE;
      this.ctx.fillRect(bx + 1, y + 1, blockW - 2, blockH - 2);
      if (i < current) {
        this.ctx.fillStyle = CONFIG.COLORS.NEON_YELLOW;
        this.ctx.fillRect(bx + 1, y + 1, blockW - 2, 1);
      }
    }
  }

  drawPanel(x, y, width, height) {
    const c = CONFIG.COLORS;
    this.ctx.fillStyle = c.HUD_FRAME;
    this.ctx.fillRect(x, y, width, height);
    this.ctx.fillStyle = c.HUD_DARK;
    this.ctx.fillRect(x + 1, y + 1, width - 2, height - 2);
    this.ctx.fillStyle = c.GOLD_DARK;
    this.ctx.fillRect(x + 2, y + 2, width - 4, 1);
    this.ctx.fillStyle = c.BLOOD_DARK;
    this.ctx.fillRect(x + 2, y + height - 3, width - 4, 1);
  }

  drawScreenFrame(x, y, width, height) {
    this.drawPanel(x, y, width, height);
    this.ctx.fillStyle = CONFIG.COLORS.HUD_GOLD;
    this.ctx.fillRect(x + 5, y + 5, 14, 2);
    this.ctx.fillRect(x + width - 19, y + 5, 14, 2);
    this.ctx.fillRect(x + 5, y + height - 7, 14, 2);
    this.ctx.fillRect(x + width - 19, y + height - 7, 14, 2);
    this.ctx.fillStyle = CONFIG.COLORS.CRIMSON;
    this.ctx.fillRect(x + 10, y + 8, width - 20, 1);
    this.ctx.fillRect(x + 10, y + height - 10, width - 20, 1);
  }

  drawTitleBackdrop() {
    const c = CONFIG.COLORS;
    this.ctx.fillStyle = c.BACKGROUND;
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    this.ctx.fillStyle = c.NIGHT_PURPLE;
    this.ctx.fillRect(0, 34, CONFIG.CANVAS_WIDTH, 110);
    this.ctx.fillStyle = c.BLOOD_DARK;
    this.ctx.fillRect(0, 112, CONFIG.CANVAS_WIDTH, 32);
    for (let x = 12; x < CONFIG.CANVAS_WIDTH; x += 38) {
      this.ctx.fillStyle = "#09050d";
      this.ctx.fillRect(x, 28, 13, 84);
      this.ctx.fillRect(x - 4, 23, 21, 5);
      this.ctx.fillStyle = c.MIST_PURPLE;
      this.ctx.fillRect(x + 4, 45, 2, 24);
      this.ctx.fillRect(x + 8, 45, 2, 24);
    }
  }

  drawTextShadow(text, x, y, color) {
    this.ctx.fillStyle = "#000000";
    this.ctx.fillText(text, x + 2, y + 2);
    this.ctx.fillStyle = color;
    this.ctx.fillText(text, x, y);
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(this.loop);
  }
}

// Iniciar juego
window.addEventListener("load", () => {
  window.game = new Game();
});
