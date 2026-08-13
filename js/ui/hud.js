window.VH = window.VH || {};

VH.HUD = class {
  constructor(game) {
    this.game = game;
  }

  draw(renderer) {
    if (!this.game || !this.game.player) return;

    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;
    const player = this.game.player;

    // 1. MARCO PRINCIPAL DEL HUD (Alto 18px: Y=2 a Y=20)
    renderer.drawPanel(
      2,
      2,
      VH.CONFIG.CANVAS_WIDTH - 4,
      18,
      c.HUD_FRAME,
      c.HUD_DARK,
    );

    // Herrajes de Oro y Gemas
    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(4, 4, 3, 2);
    ctx.fillRect(4, 4, 2, 3);
    ctx.fillRect(250, 4, 3, 2);
    ctx.fillRect(251, 4, 2, 3);
    ctx.fillRect(4, 16, 3, 2);
    ctx.fillRect(4, 15, 2, 3);
    ctx.fillRect(250, 16, 3, 2);
    ctx.fillRect(251, 15, 2, 3);

    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(7, 4, 1, 1);
    ctx.fillRect(248, 4, 1, 1);

    // Separadores Góticos (X: 82 y X: 168)
    this.drawGothicDivider(ctx, 82, 4);
    this.drawGothicDivider(ctx, 168, 4);

    // 2. SECCIÓN IZQUIERDA: VIDA DEL JUGADOR (HP)
    this.drawBloodVialIcon(ctx, 7, 7);
    renderer.drawText("HP", 14, 7, c.HUD_GOLD, 5, "left");
    this.drawHealthBlocks(renderer, 28, 7, player.maxHp, player.hp, 3, 7);

    // 3. SECCIÓN CENTRAL: NOMBRE DEL JUGADOR (SLUG CENTRADO LIMPIO)
    const slug =
      (this.game.screenManager && this.game.screenManager.playerSlug) ||
      "HUNTER";

    // Placa central carmesí
    ctx.fillStyle = c.BLOOD_DARK;
    ctx.fillRect(85, 4, 81, 14);
    ctx.fillStyle = c.GOLD_DARK;
    ctx.fillRect(85, 4, 81, 1);
    ctx.fillRect(85, 17, 81, 1);

    // Solo el Nombre/Slug centrado perfectamente a Y=13
    renderer.drawText(slug, 125, 8, "#ffffff", 5, "center");

    // 4. SECCIÓN DERECHA: CÁLIZ Y PUNTUACIÓN (SCORE)
    this.drawChaliceIcon(ctx, 174, 7);
    const formattedScore = String(this.game.score || 0).padStart(5, "0");
    renderer.drawText(`${formattedScore}`, 246, 7, c.NEON_YELLOW, 5, "right");

    // 5. BARRA DE VIDA DE JEFE (Si hay un Boss/Mini-boss activo)
    if (this.game.enemies) {
      const boss = this.game.enemies.find(
        (e) =>
          e.type === "squire" ||
          e.type === "malakor" ||
          (e.maxHp && e.maxHp >= 50),
      );
      if (boss && !boss.isDead) {
        this.drawBossBar(renderer, boss);
      }
    }

    // 6. ANUNCIO TEMPORAL DE ENTRADA A SALA / ESCENARIO
    if (this.game.stageBannerTimer > 0) {
      this.drawStageBanner(renderer);
    }
  }

  // --- DIBUJO DEL CARTEL ANUNCIADOR DE ENTRADA DE MAPA ---
  drawStageBanner(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;
    const stageCfg = VH.CONFIG.STAGES[this.game.currentStage];
    if (!stageCfg) return;

    const timer = this.game.stageBannerTimer;
    // Desvanecimiento progresivo en los últimos 30 frames (0.5 segundos)
    const alpha = Math.min(1, timer / 30);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Cartel gótico centrado en pantalla (Ancho 180px, Alto 32px)
    const bW = 180,
      bH = 32;
    const bX = (VH.CONFIG.CANVAS_WIDTH - bW) / 2;
    const bY = 54;

    renderer.drawPanel(bX, bY, bW, bH, c.HUD_FRAME, c.HUD_DARK);

    // Adornos dorados de las esquinas del cartel
    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(bX + 3, bY + 3, 6, 1);
    ctx.fillRect(bX + 3, bY + 3, 1, 6);
    ctx.fillRect(bX + bW - 9, bY + 3, 6, 1);
    ctx.fillRect(bX + bW - 4, bY + 3, 1, 6);
    ctx.fillRect(bX + 3, bY + bH - 4, 6, 1);
    ctx.fillRect(bX + 3, bY + bH - 9, 1, 6);
    ctx.fillRect(bX + bW - 9, bY + bH - 4, 6, 1);
    ctx.fillRect(bX + bW - 4, bY + bH - 9, 1, 6);

    // Título de Stage
    const stageTitle = `STAGE ${stageCfg.id + 1}`;
    renderer.drawText(stageTitle, 128, bY + 6, c.NEON_YELLOW, 7, "center");

    // Nombre de la sala sin el prefijo numérico (ej: "EL PATIO EXTERIOR")
    const stageName = stageCfg.name
      ? stageCfg.name.replace(/^\d+\.\s*/, "").toUpperCase()
      : "";
    renderer.drawText(stageName, 128, bY + 22, c.CRIMSON, 5, "center");

    ctx.restore();
  }

  // --- MÉTODOS DE DIBUJO DE ICONOS Y BLOQUES ---

  drawHealthBlocks(renderer, x, y, max, current, blockW, blockH) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    for (let i = 0; i < max; i++) {
      const bx = x + i * (blockW + 1);

      ctx.fillStyle = "#120b08";
      ctx.fillRect(bx, y, blockW, blockH);

      if (i < current) {
        ctx.fillStyle = c.BLOOD_DARK;
        ctx.fillRect(bx + 1, y + 1, blockW - 2, blockH - 2);
        ctx.fillStyle = c.HUD_RED;
        ctx.fillRect(bx + 1, y + 2, blockW - 2, blockH - 3);
        ctx.fillStyle = c.NEON_YELLOW;
        ctx.fillRect(bx + 1, y + 1, blockW - 2, 1);
      } else {
        ctx.fillStyle = c.STONE_SHADOW;
        ctx.fillRect(bx + 1, y + 1, blockW - 2, blockH - 2);
        ctx.fillStyle = c.BRICK_BORDER;
        ctx.fillRect(bx + 1, y + 1, 1, blockH - 2);
      }
    }
  }

  drawBossBar(renderer, boss) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    const bW = 180,
      bH = 14;
    const bX = (VH.CONFIG.CANVAS_WIDTH - bW) / 2;
    const bY = 22;

    renderer.drawPanel(bX, bY, bW, bH, c.CRIMSON, c.HUD_DARK);

    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(bX + 2, bY + 2, 4, 1);
    ctx.fillRect(bX + bW - 6, bY + 2, 4, 1);

    const bossName = boss.type === "malakor" ? "MALAKOR" : "GUARDIAN";
    renderer.drawText(bossName, bX + 6, bY + 4, c.HUD_RED, 5, "left");

    const barX = bX + 70;
    const barW = 104;
    const barH = 6;
    const barY = bY + 4;

    ctx.fillStyle = "#120b08";
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = c.STONE_SHADOW;
    ctx.fillRect(barX, barY, barW, barH);

    const hpRatio = Math.max(0, boss.hp / boss.maxHp);
    const fillW = Math.round(barW * hpRatio);

    if (fillW > 0) {
      ctx.fillStyle = c.BLOOD_DARK;
      ctx.fillRect(barX, barY, fillW, barH);
      ctx.fillStyle = c.HUD_RED;
      ctx.fillRect(barX, barY + 1, fillW, barH - 2);

      ctx.fillStyle = c.NEON_YELLOW;
      ctx.fillRect(barX, barY, fillW, 1);
      ctx.fillStyle = c.NEON_ORANGE;
      ctx.fillRect(barX + Math.max(0, fillW - 4), barY, 3, 2);
    }
  }

  drawBloodVialIcon(ctx, x, y) {
    const c = VH.CONFIG.COLORS;
    ctx.fillStyle = c.STONE_LIGHT;
    ctx.fillRect(x, y, 4, 8);
    ctx.fillStyle = c.GOLD_DARK;
    ctx.fillRect(x, y, 4, 1);
    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(x + 1, y + 2, 2, 5);
    ctx.fillStyle = c.NEON_YELLOW;
    ctx.fillRect(x + 1, y + 2, 2, 1);
  }

  drawChaliceIcon(ctx, x, y) {
    const c = VH.CONFIG.COLORS;
    ctx.fillStyle = c.HUD_GOLD;
    ctx.fillRect(x, y, 4, 2);
    ctx.fillRect(x + 1, y + 2, 2, 2);
    ctx.fillRect(x, y + 4, 4, 1);
    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(x + 1, y + 1, 2, 1);
  }

  drawGothicDivider(ctx, x, y) {
    const c = VH.CONFIG.COLORS;
    ctx.fillStyle = c.HUD_FRAME;
    ctx.fillRect(x, y, 1, 14);
    ctx.fillStyle = c.BLOOD_DARK;
    ctx.fillRect(x + 1, y + 2, 1, 10);
    ctx.fillStyle = c.GOLD_DARK;
    ctx.fillRect(x, y + 6, 2, 2);
  }
};
