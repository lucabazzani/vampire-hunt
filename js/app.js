window.VH = window.VH || {};

VH.Game = class {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    // Tamaño lógico pixel-art (256x144)
    this.canvas.width = VH.CONFIG.CANVAS_WIDTH;
    this.canvas.height = VH.CONFIG.CANVAS_HEIGHT;

    // Módulos Core
    this.renderer = new VH.Renderer(this.ctx);
    this.input = new VH.InputHandler();
    this.screenManager = new VH.ScreenManager(this);
    this.camera = new VH.Camera();
    this.hud = new VH.HUD(this);

    // Estado del Juego
    this.state = VH.GAME_STATE.START;
    this.currentStage = 0;
    this.score = 0;

    // Entidades, Mundo y Temporizadores
    this.level = null;
    this.player = null;
    this.enemies = [];
    this.frameCount = 0;
    this.stageBannerTimer = 0; // Temporizador para el banner de anuncio de sala

    // Loop principal
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  startNewGame() {
    this.score = 0;
    this.currentStage = 0;
    this.loadStage(this.currentStage);
    this.state = VH.GAME_STATE.PLAYING;
  }

  loadStage(stageId) {
    this.currentStage = stageId;
    const stageCfg = VH.CONFIG.STAGES[stageId];

    if (!stageCfg) return;

    this.level = new VH.Level(stageCfg);
    this.player = new VH.Player(stageCfg.spawnX, stageCfg.spawnY);
    this.camera.reset();

    // Activar anuncio temporal de entrada a la sala (3 segundos = 180 frames)
    this.stageBannerTimer = 180;

    // Instanciación de Enemigos desde la Factoría
    this.enemies = [];
    if (stageCfg.enemies) {
      stageCfg.enemies.forEach((e) => {
        if (VH.EntityFactory && VH.EntityFactory.create) {
          const enemy = VH.EntityFactory.create(e.type, e);
          if (enemy) this.enemies.push(enemy);
        }
      });
    }
  }

  nextStage() {
    const nextId = (this.currentStage + 1) % VH.CONFIG.MAX_STAGES;
    this.loadStage(nextId);
  }

  update() {
    this.frameCount++;

    if (this.state === VH.GAME_STATE.START) {
      this.screenManager.update(this.input);
    } else if (this.state === VH.GAME_STATE.PLAYING) {
      if (
        this.input.isJustPressed("Escape") ||
        this.input.isJustPressed("KeyP")
      ) {
        this.state = VH.GAME_STATE.PAUSED;
        this.screenManager.pauseOption = 0;
        this.input.update();
        return;
      }

      if (!this.level || !this.player) {
        this.startNewGame();
        return;
      }

      if (this.stageBannerTimer > 0) {
        this.stageBannerTimer--;
      }

      // 1. Actualizar Nivel (Verifica si la puerta se desbloquea al quedar 0 enemigos)
      this.level.update(this.enemies.length);

      // 2. Actualizar Jugador y Física
      this.player.update(this.input, this.level);

      // 3. OBTENER HITBOX DEL LÁTIGO DE ALARIC
      const whipBox = this.player.getWhipBounds();

      // 4. BUCLE DE ENEMIGOS: IA CON ACCESO A JUGADOR + COMBATE + PROYECTILES
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const enemy = this.enemies[i];

        // Pasamos this.level y this.player para activar la IA del enemigo!
        enemy.update(this.level, this.player);

        // A) MANEJO DE PROYECTILES DE CULTISTAS Y MALAKOR
        if (enemy.shouldShoot) {
          enemy.shouldShoot = false;
          if (enemy.type === "cultist") {
            const orbX = enemy.facing === "right" ? enemy.x + 12 : enemy.x - 6;
            this.enemies.push(
              new VH.BloodOrb(orbX, enemy.y + 8, this.player.x, this.player.y),
            );
          } else if (enemy.type === "malakor") {
            // Ráfaga doble de Malakor
            this.enemies.push(
              new VH.BloodOrb(
                enemy.x,
                enemy.y + 8,
                this.player.x,
                this.player.y,
              ),
            );
            this.enemies.push(
              new VH.BloodOrb(
                enemy.x,
                enemy.y + 12,
                this.player.x,
                this.player.y - 15,
              ),
            );
          }
        }

        // B) TELETRANSPORTE DE LORD MALAKOR
        if (enemy.type === "malakor" && enemy.isTeleporting) {
          const spots = [
            { x: 40, y: 88 },
            { x: 120, y: 56 },
            { x: 210, y: 88 },
          ];
          const nextPos = spots[Math.floor(Math.random() * spots.length)];
          enemy.teleportTo(nextPos.x, nextPos.y);
        }

        // C) COLISIÓN LÁTIGO VS ENEMIGO/ORBE
        if (whipBox && VH.Physics.checkAABB(whipBox, enemy.getBounds())) {
          enemy.takeDamage(1);
        }

        // D) daño POR CONTACTO AL JUGADOR
        if (
          !enemy.isDead &&
          VH.Physics.checkAABB(this.player.getBounds(), enemy.getBounds())
        ) {
          this.player.takeDamage(1);
          if (enemy.type === "orb") enemy.isDead = true; // El orbe se destruye al golpear
        }

        // E) LIMPIEZA DE MUERTOS
        if (enemy.isDead) {
          if (enemy.type !== "orb") this.score += 100;
          this.enemies.splice(i, 1);
        }
      }

      // 5. Actualizar Cámara
      this.camera.update(this.player, this.level.width * this.level.tileSize);

      // 6. Transición de Sala (Puerta Desbloqueada)
      if (!this.level.isDoorLocked) {
        const doorPos = this.level.doorPos;
        if (
          this.player.x + this.player.width >= doorPos.x &&
          this.player.y + this.player.height >= doorPos.y
        ) {
          this.nextStage();
        }
      }

      // 7. Derrota / Muerte del Jugador
      if (this.player.isDead || this.player.y > VH.CONFIG.CANVAS_HEIGHT + 16) {
        this.screenManager.triggerGameOver(this.score);
        this.state = VH.GAME_STATE.GAME_OVER;
      }
    } else if (this.state === VH.GAME_STATE.PAUSED) {
      if (
        this.input.isJustPressed("Escape") ||
        this.input.isJustPressed("KeyP")
      ) {
        this.state = VH.GAME_STATE.PLAYING;
        this.input.update();
        return;
      }
      this.screenManager.updatePauseMenu(this.input);
    } else if (this.state === VH.GAME_STATE.GAME_OVER) {
      this.screenManager.updateGameOver(this.input);
    }

    this.input.update();
  }

  draw() {
    this.renderer.clear();

    if (this.state === VH.GAME_STATE.START) {
      this.screenManager.draw(this.renderer);
    } else if (
      this.state === VH.GAME_STATE.PLAYING ||
      this.state === VH.GAME_STATE.PAUSED ||
      this.state === VH.GAME_STATE.GAME_OVER
    ) {
      // 1. Fondo Parallax del Escenario Activo
      if (this.currentStage === 0 && this.renderer.drawCourtyardBackdrop) {
        this.renderer.drawCourtyardBackdrop(this.camera.x, this.frameCount);
      } else if (this.currentStage === 1 && this.renderer.drawOssuaryBackdrop) {
        this.renderer.drawOssuaryBackdrop(this.camera.x, this.frameCount);
      } else if (this.currentStage === 2 && this.renderer.drawSpireBackdrop) {
        this.renderer.drawSpireBackdrop(this.camera.x, this.frameCount);
      }

      // 2. Aplicar transformación de Cámara
      this.renderer.applyCamera(this.camera.x, this.camera.y);

      // 3. Dibujar Escenario y Plataformas
      if (this.level) {
        this.level.draw(this.renderer);
      }

      // 4. Dibujar Enemigos
      this.enemies.forEach((enemy) => {
        if (enemy.type === "thrall" && this.renderer.drawThrall) {
          this.renderer.drawThrall(enemy);
        } else if (enemy.type === "wing" && this.renderer.drawNightWing) {
          this.renderer.drawNightWing(enemy);
        } else if (enemy.type === "cultist" && this.renderer.drawBloodCultist) {
          this.renderer.drawBloodCultist(enemy);
        } else if (
          enemy.type === "stalker" &&
          this.renderer.drawShadowStalker
        ) {
          this.renderer.drawShadowStalker(enemy);
        } else if (
          enemy.type === "squire" &&
          this.renderer.drawGuardianSquire
        ) {
          this.renderer.drawGuardianSquire(enemy);
        } else if (enemy.type === "malakor" && this.renderer.drawLordMalakor) {
          this.renderer.drawLordMalakor(enemy);
        } else if (this.renderer.drawEnemy) {
          this.renderer.drawEnemy(enemy);
        }
      });

      // 5. Dibujar a Alaric
      if (this.player) {
        this.renderer.drawPlayer(this.player);
      }

      // 6. Restaurar transformación de cámara
      this.renderer.restore();

      // 7. Dibujar HUD (Solo si estamos en PLAYING o PAUSED)
      if (this.hud && this.state !== VH.GAME_STATE.GAME_OVER) {
        this.hud.draw(this.renderer);
      }

      // 8. Overlays según estado
      if (this.state === VH.GAME_STATE.PAUSED) {
        this.screenManager.drawPauseMenu(this.renderer);
      } else if (this.state === VH.GAME_STATE.GAME_OVER) {
        this.screenManager.drawGameOver(this.renderer);
      }
    }
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(this.loop);
  }
};
