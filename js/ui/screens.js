window.VH = window.VH || {};

VH.ScreenManager = class {
  constructor(game) {
    this.game = game;
    this.screenState = "MAIN"; // MAIN, NAME_ENTRY, SCORES, BESTIARIO
    this.selectedOption = 0;
    this.pauseOption = 0;
    this.pauseOptions = ["REANUDAR", "REINICIAR", "MENU INICIAL"];

    // Slug/Nombre del jugador (máx 10 chars)
    this.playerSlug = "";
    this.maxSlugLength = 10;

    // Opciones del menú principal
    this.options = ["INICIAR", "TOP SCORES", "BESTIARIO"];

    // Tarjetas del Bestiario (Lore y Stats limpios de tildes)
    this.bestiaryIndex = 0;
    this.bestiaryCards = [
      {
        title: "ALARIC",
        stats: [
          { label: "HP", value: "12" },
          { label: "ARMA", value: "LATIGO" },
          { label: "TIPO", value: "CAZADOR" },
        ],
        lore: "ULTIMO DE LA ORDEN DEL CRISOL.",
      },
      {
        title: "THRALL",
        stats: [
          { label: "HP", value: "5" },
          { label: "daño", value: "1" },
          { label: "TIPO", value: "NO-MUERTO" },
        ],
        lore: "SOLDADO ESQUELETO SIN ALMA.",
      },
      {
        title: "NIGHT-WING",
        stats: [
          { label: "HP", value: "1" },
          { label: "daño", value: "1" },
          { label: "TIPO", value: "VOLADOR" },
        ],
        lore: "MURCIELAGO VAMPIRICO DE OAKHAVEN.",
      },
      {
        title: "BLOOD-CULTIST",
        stats: [
          { label: "HP", value: "8" },
          { label: "daño", value: "2" },
          { label: "TIPO", value: "DISTANCIA" },
        ],
        lore: "LANZA MÁGICOS ORBES DE SANGRE.",
      },
      {
        title: "SHADOW-STALKER",
        stats: [
          { label: "HP", value: "10" },
          { label: "daño", value: "2" },
          { label: "TIPO", value: "AGIL" },
        ],
        lore: "ACECHADOR SOMBRIO AGAZAPADO.",
      },
      {
        title: "GUARDIAN SQUIRE",
        stats: [
          { label: "HP", value: "50" },
          { label: "ROL", value: "MINI-BOSS" },
          { label: "TIPO", value: "PESADO" },
        ],
        lore: "CABALLERO DECAPITADO CON MANDOBLE.",
      },
      {
        title: "LORD MALAKOR",
        stats: [
          { label: "HP", value: "150" },
          { label: "ROL", value: "BOSS FINAL" },
          { label: "TIPO", value: "VAMPIRO" },
        ],
        lore: "SENOR ANCESTRAL DE LA AGUJA.",
      },
    ];

    // Top Scores almacenados o por defecto
    this.topScores = JSON.parse(localStorage.getItem("vh_scores")) || [];

    this.initKeyListeners();
  }

  // --- LÓGICA Y GUARDADO DE TOP SCORES ---

  // --- LÓGICA Y GUARDADO DEFENSIVO DE TOP SCORES ---

  triggerGameOver(finalScore) {
    this.lastScore = finalScore || 0;
    const name =
      this.playerSlug &&
      typeof this.playerSlug === "string" &&
      this.playerSlug.trim().length > 0
        ? this.playerSlug.trim()
        : "HUNTER";

    this.isNewTopScore = this.checkAndSaveScore(name, this.lastScore);
  }

  checkAndSaveScore(name, score) {
    // 1. Cargar puntuaciones de forma segura con bloque Try/Catch
    let raw = localStorage.getItem("vh_scores");
    let scores = null;

    try {
      if (raw) scores = JSON.parse(raw);
    } catch (e) {
      scores = null;
    }

    // 2. Si scores no es un Array, asigna los valores por defecto
    if (!Array.isArray(scores)) {
      scores = [
        { name: "MALAKOR", score: 5000 },
        { name: "ALUCARD", score: 3500 },
        { name: "SIMON", score: 2000 },
      ];
    }

    // 3. Comprobar si califica para el Top 5
    const makesTop5 =
      scores.length < 5 || score > scores[scores.length - 1].score;

    if (makesTop5) {
      scores.push({ name: name, score: score });
      scores.sort((a, b) => b.score - a.score); // Ordenar de mayor a menor
      scores = scores.slice(0, 5); // Conservar solo los 5 mejores

      // Guardar en localStorage
      try {
        localStorage.setItem("vh_scores", JSON.stringify(scores));
      } catch (e) {
        console.warn("No se pudo guardar en localStorage:", e);
      }

      this.topScores = scores; // Actualizar vista en memoria
    }

    return makesTop5;
  }

  updateGameOver(input) {
    if (
      input.isJustPressed("Enter") ||
      input.isJustPressed("Space") ||
      input.isJustPressed("KeyX") ||
      input.isJustPressed("KeyZ") ||
      input.isJustPressed("Escape")
    ) {
      this.screenState = "MAIN";
      this.game.state = VH.GAME_STATE.START;
    }
  }

  // --- DIBUJO DE PANTALLA GAME OVER ---

  drawGameOver(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    // 1. Overlay Oscuro Translúcido
    ctx.fillStyle = "rgba(5, 2, 8, 0.85)";
    ctx.fillRect(0, 0, VH.CONFIG.CANVAS_WIDTH, VH.CONFIG.CANVAS_HEIGHT);

    // 2. Panel Central de Game Over
    renderer.drawPanel(24, 20, 208, 104, c.HUD_FRAME, c.HUD_DARK);

    // Adornos de esquina
    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(28, 24, 6, 2);
    ctx.fillRect(28, 24, 2, 6);
    ctx.fillRect(224, 24, 6, 2);
    ctx.fillRect(228, 24, 2, 6);

    // Título GAME OVER (Escala 2)
    renderer.drawText("JUEGO TERMINADO", 128, 36, c.CRIMSON, 8, "center");

    // Divisor sangriento
    ctx.fillStyle = c.BLOOD_DARK;
    ctx.fillRect(48, 50, 160, 1);

    // Nombre del Jugador y Puntaje Final
    const name = this.playerSlug || "HUNTER";
    const formattedScore = String(this.lastScore || 0).padStart(5, "0");

    renderer.drawText(`JUGADOR: ${name}`, 128, 62, c.STONE_LIGHT, 5, "center");
    renderer.drawText(
      `PUNTAJE: ${formattedScore}`,
      128,
      74,
      c.NEON_YELLOW,
      6,
      "center",
    );

    // Mensaje de Celebración de Top 5
    if (this.isNewTopScore) {
      renderer.drawText(
        "NUEVO TOP SCORE!",
        128,
        88,
        c.NEON_ORANGE,
        5,
        "center",
      );
    }

    // Pie
    renderer.drawText(
      "ENTER / Z: MENU PRINCIPAL",
      128,
      110,
      c.STONE,
      5,
      "center",
    );
  }

  initKeyListeners() {
    window.addEventListener("keydown", (e) => {
      if (this.game.state !== VH.GAME_STATE.START) return;

      if (this.screenState === "NAME_ENTRY") {
        if (e.key === "Escape") {
          this.screenState = "MAIN";
        } else if (e.key === "Backspace") {
          if (this.playerSlug.length > 0) {
            this.playerSlug = this.playerSlug.slice(0, -1);
          } else {
            this.screenState = "MAIN";
          }
        } else if (e.key === "Enter" && this.playerSlug.trim().length > 0) {
          this.screenState = "MAIN";
          this.game.state = VH.GAME_STATE.PLAYING;
        } else if (
          e.key.length === 1 &&
          this.playerSlug.length < this.maxSlugLength
        ) {
          if (/[a-zA-Z0-9]/.test(e.key)) {
            this.playerSlug += e.key.toUpperCase();
          }
        }
      }
    });
  }

  update(input) {
    if (this.screenState === "MAIN") {
      if (input.isJustPressed("ArrowDown") || input.isJustPressed("KeyS")) {
        this.selectedOption = (this.selectedOption + 1) % this.options.length;
      }
      if (input.isJustPressed("ArrowUp") || input.isJustPressed("KeyW")) {
        this.selectedOption =
          (this.selectedOption - 1 + this.options.length) % this.options.length;
      }
      if (
        input.isJustPressed("Enter") ||
        input.isJustPressed("Space") ||
        input.isJustPressed("KeyX")
      ) {
        this.selectOption();
      }
    } else if (this.screenState === "NAME_ENTRY") {
      if (input.isJustPressed("Escape")) {
        this.screenState = "MAIN";
      }
    } else if (this.screenState === "BESTIARIO") {
      if (input.isJustPressed("ArrowRight") || input.isJustPressed("KeyD")) {
        this.bestiaryIndex =
          (this.bestiaryIndex + 1) % this.bestiaryCards.length;
      }
      if (input.isJustPressed("ArrowLeft") || input.isJustPressed("KeyA")) {
        this.bestiaryIndex =
          (this.bestiaryIndex - 1 + this.bestiaryCards.length) %
          this.bestiaryCards.length;
      }
      if (
        input.isJustPressed("Escape") ||
        input.isJustPressed("Backspace") ||
        input.isJustPressed("KeyZ")
      ) {
        this.screenState = "MAIN";
      }
    } else if (this.screenState === "SCORES") {
      if (
        input.isJustPressed("Escape") ||
        input.isJustPressed("Backspace") ||
        input.isJustPressed("KeyZ") ||
        input.isJustPressed("Enter")
      ) {
        this.screenState = "MAIN";
      }
    }
  }

  selectOption() {
    if (this.selectedOption === 0) this.screenState = "NAME_ENTRY";
    if (this.selectedOption === 1) this.screenState = "SCORES";
    if (this.selectedOption === 2) this.screenState = "BESTIARIO";
  }

  draw(renderer) {
    if (this.screenState === "MAIN") this.drawMainMenu(renderer);
    else if (this.screenState === "NAME_ENTRY") this.drawNameEntry(renderer);
    else if (this.screenState === "SCORES") this.drawScores(renderer);
    else if (this.screenState === "BESTIARIO") this.drawBestiary(renderer);
  }

  drawMainMenu(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    renderer.drawPanel(16, 12, 224, 120, c.HUD_FRAME, c.HUD_DARK);

    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(20, 16, 6, 1);
    ctx.fillRect(20, 16, 1, 6);
    ctx.fillRect(230, 16, 6, 1);
    ctx.fillRect(235, 16, 1, 6);
    ctx.fillRect(20, 127, 6, 1);
    ctx.fillRect(20, 122, 1, 6);
    ctx.fillRect(230, 127, 6, 1);
    ctx.fillRect(235, 122, 1, 6);

    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(22, 18, 2, 2);
    ctx.fillRect(232, 18, 2, 2);
    ctx.fillRect(22, 124, 2, 2);
    ctx.fillRect(232, 124, 2, 2);

    renderer.drawText("VAMPIRE HUNT", 128, 24, c.CRIMSON, 8, "center");
    renderer.drawText("LA AGUJA MALDITA", 128, 41, c.NEON_YELLOW, 5, "center");

    ctx.fillStyle = c.BLOOD_DARK;
    ctx.fillRect(64, 51, 128, 1);
    ctx.fillStyle = c.GOLD_DARK;
    ctx.fillRect(120, 50, 16, 3);
    ctx.fillStyle = c.NEON_YELLOW;
    ctx.fillRect(126, 49, 4, 5);

    this.options.forEach((opt, idx) => {
      const isSelected = idx === this.selectedOption;
      const color = isSelected ? c.NEON_YELLOW : c.STONE_LIGHT;
      const prefix = isSelected ? "> " : "  ";
      const yPos = 65 + idx * 14;

      if (isSelected) {
        ctx.fillStyle = c.DEEP_PURPLE;
        ctx.fillRect(68, yPos - 3, 120, 11);
        ctx.fillStyle = c.GOLD_DARK;
        ctx.fillRect(68, yPos - 3, 2, 11);
        ctx.fillRect(186, yPos - 3, 2, 11);
      }

      renderer.drawText(prefix + opt, 128, yPos, color, 5, "center");
    });

    renderer.drawText(
      "FLECHAS: MOVER  |  ENTER: OK",
      128,
      116,
      c.STONE,
      5,
      "center",
    );
  }

  drawNameEntry(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    renderer.drawPanel(24, 18, 208, 108, c.HUD_FRAME, c.HUD_DARK);

    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(30, 22, 196, 1);
    ctx.fillRect(30, 122, 196, 1);

    renderer.drawText("INGRESA TU SLUG", 128, 29, c.NEON_YELLOW, 9, "center");
    renderer.drawText(
      "MAXIMO 10 CARACTERES",
      128,
      46,
      c.STONE_LIGHT,
      6,
      "center",
    );

    renderer.drawPanel(48, 60, 160, 22, c.CRIMSON, c.STONE_SHADOW);

    const blink = Math.floor(Date.now() / 300) % 2 === 0;
    const cursor = blink ? "_" : " ";
    const displayText = (this.playerSlug || "") + cursor;

    renderer.drawText(displayText, 128, 66, c.NEON_BLUE, 9, "center");

    const remaining =
      this.maxSlugLength - (this.playerSlug ? this.playerSlug.length : 0);
    renderer.drawText(
      `${remaining} CARACTERES RESTANTES`,
      128,
      90,
      c.MIST_PURPLE,
      5,
      "center",
    );

    renderer.drawText(
      "ENTER: COMENZAR | ESC: VOLVER",
      128,
      110,
      c.NEON_YELLOW,
      6,
      "center",
    );
  }

  updatePauseMenu(input) {
    if (input.isJustPressed("ArrowDown") || input.isJustPressed("KeyS")) {
      this.pauseOption = (this.pauseOption + 1) % this.pauseOptions.length;
    }
    if (input.isJustPressed("ArrowUp") || input.isJustPressed("KeyW")) {
      this.pauseOption =
        (this.pauseOption - 1 + this.pauseOptions.length) %
        this.pauseOptions.length;
    }

    if (
      input.isJustPressed("Enter") ||
      input.isJustPressed("Space") ||
      input.isJustPressed("KeyX")
    ) {
      if (this.pauseOption === 0) {
        // REANUDAR
        this.game.state = VH.GAME_STATE.PLAYING;
      } else if (this.pauseOption === 1) {
        // REINICIAR PARTIDA
        this.game.startNewGame();
      } else if (this.pauseOption === 2) {
        // VOLVER AL MENÚ INICIAL
        this.screenState = "MAIN";
        this.game.state = VH.GAME_STATE.START;
      }
    }
  }

  drawPauseMenu(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    // 1. Overlay Oscuro Translúcido sobre la pantalla congelada
    ctx.fillStyle = "rgba(5, 2, 8, 0.75)";
    ctx.fillRect(0, 0, VH.CONFIG.CANVAS_WIDTH, VH.CONFIG.CANVAS_HEIGHT);

    // 2. Panel Centrado de Pausa (Ancho 160px, Alto 92px)
    const pW = 160,
      pH = 92;
    const pX = (VH.CONFIG.CANVAS_WIDTH - pW) / 2;
    const pY = (VH.CONFIG.CANVAS_HEIGHT - pH) / 2;

    renderer.drawPanel(pX, pY, pW, pH, c.HUD_FRAME, c.HUD_DARK);

    // Adornos dorados en las esquinas
    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(pX + 4, pY + 4, 6, 1);
    ctx.fillRect(pX + 4, pY + 4, 1, 6);
    ctx.fillRect(pX + pW - 10, pY + 4, 6, 1);
    ctx.fillRect(pX + pW - 5, pY + 4, 1, 6);
    ctx.fillRect(pX + 4, pY + pH - 5, 6, 1);
    ctx.fillRect(pX + 4, pY + pH - 10, 1, 6);
    ctx.fillRect(pX + pW - 10, pY + pH - 5, 6, 1);
    ctx.fillRect(pX + pW - 5, pY + pH - 10, 1, 6);

    // 3. Título de Pausa (Escala 2 = 12px de alto)
    renderer.drawText("PAUSA", 128, pY + 14, c.NEON_YELLOW, 8, "center");

    // Divisor carmesí situado DEBAJO del texto de Pausa
    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(pX + 24, pY + 30, pW - 48, 1);
    ctx.fillStyle = c.GOLD_DARK;
    ctx.fillRect(120, pY + 29, 16, 3);

    // 4. Opciones (Escala 1 = 6px alto con espaciado de 13px)
    this.pauseOptions.forEach((opt, idx) => {
      const isSelected = idx === this.pauseOption;
      const color = isSelected ? c.NEON_YELLOW : c.STONE_LIGHT;
      const prefix = isSelected ? "> " : "  ";
      const yPos = pY + 40 + idx * 13;

      // Resaltado morado con bordes dorados
      if (isSelected) {
        ctx.fillStyle = c.DEEP_PURPLE;
        ctx.fillRect(pX + 20, yPos - 3, pW - 40, 11);
        ctx.fillStyle = c.GOLD_DARK;
        ctx.fillRect(pX + 20, yPos - 3, 2, 11);
        ctx.fillRect(pX + pW - 22, yPos - 3, 2, 11);
      }

      renderer.drawText(prefix + opt, 128, yPos, color, 5, "center");
    });

    // 5. Pie de página
    renderer.drawText(
      "ESC / P: REANUDAR",
      128,
      pY + pH - 10,
      c.STONE,
      5,
      "center",
    );
  }

  drawScores(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    // 1. Panel Principal de Top Scores
    renderer.drawPanel(20, 15, 216, 114, c.HUD_FRAME, c.HUD_DARK);

    // Adornos de esquina dorados
    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(24, 19, 6, 1);
    ctx.fillRect(24, 19, 1, 6);
    ctx.fillRect(232, 19, 6, 1);
    ctx.fillRect(237, 19, 1, 6);
    ctx.fillRect(24, 121, 6, 1);
    ctx.fillRect(24, 116, 1, 6);
    ctx.fillRect(232, 121, 6, 1);
    ctx.fillRect(237, 116, 1, 6);

    // 2. Título "TOP SCORES" (Escala 2)
    renderer.drawText("TOP SCORES", 128, 21, c.NEON_YELLOW, 8, "center");

    // Divisor sangriento
    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(40, 39, 176, 1);
    ctx.fillStyle = c.GOLD_DARK;
    ctx.fillRect(120, 38, 16, 3);

    // 3. Encabezados de Tabla (Escala 1)
    renderer.drawText("POS", 42, 45, c.STONE_LIGHT, 5, "left");
    renderer.drawText("JUGADOR", 72, 45, c.STONE_LIGHT, 5, "left");
    renderer.drawText("PUNTOS", 214, 45, c.STONE_LIGHT, 5, "right");

    ctx.fillStyle = c.BLOOD_DARK;
    ctx.fillRect(40, 53, 176, 1);

    // 4. Lista de Puntuaciones (Escala 1 -> 6px alto con 11px de espaciado)
    this.topScores.slice(0, 5).forEach((item, idx) => {
      const y = 58 + idx * 11;
      const rankColor =
        idx === 0 ? c.NEON_YELLOW : idx === 1 ? c.HERO_HAIR : c.STONE_LIGHT;

      // Resaltado de fondo para el #1 (Líder)
      if (idx === 0) {
        ctx.fillStyle = c.DEEP_PURPLE;
        ctx.fillRect(38, y - 2, 180, 10);
      }

      // Posición / Rank
      renderer.drawText(`${idx + 1}.`, 42, y, rankColor, 5, "left");

      // Nombre / Slug del Jugador
      renderer.drawText(`${item.name}`, 72, y, "#ffffff", 5, "left");

      // Puntuación formateada a 5 dígitos
      const formattedScore = String(item.score).padStart(5, "0");
      renderer.drawText(`${formattedScore}`, 214, y, c.NEON_ORANGE, 5, "right");
    });

    // 5. Pie de página
    renderer.drawText("Z  /  ESC: VOLVER", 128, 120, c.STONE, 5, "center");
  }

  drawBestiary(renderer) {
    const card = this.bestiaryCards[this.bestiaryIndex];

    // 1. Dibujar tarjeta de información (Izquierda)
    renderer.drawCard(15, 15, 140, 105, card.title, card.stats, card.lore);

    // 2. Cuadro de Vista Previa (Derecha)
    const boxX = 162,
      boxY = 15,
      boxW = 78,
      boxH = 105;
    renderer.drawPanel(boxX, boxY, boxW, boxH, "#ffe766", "#3e3349");

    // 3. Renderizado Escalado de Entidades
    if (card.title.includes("ALARIC")) {
      if (!this.previewPlayer) {
        this.previewPlayer = new VH.Player(0, 0);
      }
      this.previewPlayer.animFrame++;

      if (this.previewPlayer.animFrame % 90 === 0) {
        this.previewPlayer.isAttacking = true;
        this.previewPlayer.attackTimer =
          (VH.CONFIG.PLAYER && VH.CONFIG.PLAYER.ATTACK_DURATION) || 18;
      } else if (this.previewPlayer.isAttacking) {
        this.previewPlayer.attackTimer--;
        if (this.previewPlayer.attackTimer <= 0)
          this.previewPlayer.isAttacking = false;
      }

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 25, boxY + 30);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawPlayer(this.previewPlayer, 0, 0);
      renderer.ctx.restore();
    }

    if (card.title.includes("THRALL")) {
      if (!this.previewThrall) {
        this.previewThrall = {
          x: 0,
          y: 0,
          width: 12,
          height: 24,
          facing: "left",
        };
      }

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 25, boxY + 30);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawThrall(this.previewThrall, 0, 0);
      renderer.ctx.restore();
    }

    if (card.title.includes("NIGHT-WING")) {
      if (!this.previewWing) {
        this.previewWing = { x: 0, y: 0, width: 16, height: 12, animFrame: 0 };
      }
      this.previewWing.animFrame++;

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 20, boxY + 40);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawNightWing(this.previewWing, 0, 0);
      renderer.ctx.restore();
    }

    if (card.title.includes("BLOOD-CULTIST")) {
      if (!this.previewCultist) {
        this.previewCultist = {
          x: 0,
          y: 0,
          width: 12,
          height: 24,
          facing: "left",
          animFrame: 0,
        };
      }
      this.previewCultist.animFrame++;

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 25, boxY + 30);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawBloodCultist(this.previewCultist, 0, 0);
      renderer.ctx.restore();
    }

    if (card.title.includes("SHADOW-STALKER")) {
      if (!this.previewStalker) {
        this.previewStalker = {
          x: 0,
          y: 0,
          width: 14,
          height: 18,
          facing: "left",
          animFrame: 0,
        };
      }
      this.previewStalker.animFrame++;

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 22, boxY + 35);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawShadowStalker(this.previewStalker, 0, 0);
      renderer.ctx.restore();
    }

    if (card.title.includes("GUARDIAN SQUIRE")) {
      if (!this.previewSquire) {
        this.previewSquire = {
          x: 0,
          y: 0,
          width: 18,
          height: 28,
          facing: "left",
          animFrame: 0,
        };
      }
      this.previewSquire.animFrame++;

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 18, boxY + 20);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawGuardianSquire(this.previewSquire, 0, 0);
      renderer.ctx.restore();
    }

    if (card.title.includes("LORD MALAKOR")) {
      if (!this.previewMalakor) {
        this.previewMalakor = {
          x: 0,
          y: 0,
          width: 18,
          height: 32,
          facing: "left",
          animFrame: 0,
        };
      }
      this.previewMalakor.animFrame++;

      renderer.ctx.save();
      renderer.ctx.beginPath();
      renderer.ctx.rect(boxX + 2, boxY + 18, boxW - 4, boxH - 20);
      renderer.ctx.clip();

      renderer.ctx.translate(boxX + 21, boxY + 17);
      renderer.ctx.scale(2.3, 2.3);

      renderer.drawLordMalakor(this.previewMalakor, 0, 0);
      renderer.ctx.restore();
    }

    // 4. Navegación
    renderer.drawText(
      `< ${this.bestiaryIndex + 1}/${this.bestiaryCards.length} >`,
      128,
      125,
      "#ffe766",
      2,
      "center",
    );
    renderer.drawText(
      "FLECHAS: MOVER | ESC: SALIR",
      128,
      135,
      "#80778d",
      2,
      "center",
    );
  }
};
