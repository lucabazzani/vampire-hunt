/* ==========================================================================
   Vampire Hunt - Procedural Pixel Art Sprite Renderer
   No ES6 modules - Exposed globally
   ========================================================================== */

class SpriteRenderer {
  static drawPixelShadow(ctx, x, y, width, height) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(x + 1, y + height - 2, width - 2, 2);
  }

  // --- TILE RENDERING ---
  static drawTile(ctx, type, x, y, size, stageId = 0) {
    if (type === 0) return;

    if (type === 1) {
      let base = CONFIG.COLORS.BRICK_DARK;
      let light = CONFIG.COLORS.BRICK_LIGHT;
      let accent = CONFIG.COLORS.STONE;

      if (stageId === 1) {
        base = CONFIG.COLORS.CLOCK_BRICK;
        light = CONFIG.COLORS.CLOCK_BRICK_LIGHT;
        accent = CONFIG.COLORS.GOLD_DARK;
      } else if (stageId === 2) {
        base = CONFIG.COLORS.THRONE_BRICK;
        light = CONFIG.COLORS.THRONE_BRICK_GOLD;
        accent = CONFIG.COLORS.CRIMSON;
      }

      ctx.fillStyle = CONFIG.COLORS.BRICK_BORDER;
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = base;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      ctx.fillStyle = CONFIG.COLORS.STONE_SHADOW;
      ctx.fillRect(x + 1, y + size - 3, size - 2, 2);
      ctx.fillRect(x + size - 3, y + 1, 2, size - 2);
      ctx.fillStyle = light;
      ctx.fillRect(x + 2, y + 2, 5, 2);
      ctx.fillRect(x + 9, y + 7, 4, 2);
      ctx.fillStyle = accent;
      ctx.fillRect(x + 3, y + 10, 2, 1);
      ctx.fillRect(x + 11, y + 3, 2, 1);
      ctx.fillStyle = CONFIG.COLORS.BRICK_BORDER;
      ctx.fillRect(x, y + 7, size, 1);
      ctx.fillRect(x + 8, y, 1, 7);
      ctx.fillRect(x + 4, y + 8, 1, 8);
    } else if (type === 2) {
      ctx.fillStyle = "#201008";
      ctx.fillRect(x, y + 4, size, 3);
      ctx.fillStyle = CONFIG.COLORS.PLATFORM_WOOD;
      ctx.fillRect(x, y, size, 5);
      ctx.fillStyle = "#8a5b31";
      ctx.fillRect(x + 1, y + 1, size - 2, 1);
      ctx.fillStyle = "#2a170c";
      ctx.fillRect(x + 3, y + 2, 7, 1);
      ctx.fillRect(x + 9, y + 4, 5, 1);
      ctx.fillStyle = CONFIG.COLORS.HUD_GOLD;
      ctx.fillRect(x, y, 1, 5);
      ctx.fillRect(x + size - 2, y, 1, 5);
    } else if (type === 3) {
      ctx.fillStyle = "#12080b";
      ctx.fillRect(x - 2, y - 21, 20, 37);
      ctx.fillStyle = CONFIG.COLORS.HUD_FRAME;
      ctx.fillRect(x, y - 19, 16, 3);
      ctx.fillRect(x - 1, y - 16, 3, 32);
      ctx.fillRect(x + 14, y - 16, 3, 32);
      ctx.fillStyle = "#2c1510";
      ctx.fillRect(x + 2, y - 15, 12, 31);
      ctx.fillStyle = "#472216";
      ctx.fillRect(x + 4, y - 12, 3, 26);
      ctx.fillRect(x + 9, y - 12, 3, 26);
      ctx.fillStyle = CONFIG.COLORS.HUD_GOLD;
      ctx.fillRect(x + 3, y - 8, 10, 1);
      ctx.fillRect(x + 10, y, 2, 3);
      ctx.fillStyle = CONFIG.COLORS.BLOOD_DARK;
      ctx.fillRect(x + 6, y - 18, 4, 2);
    }
  }

  // --- MOVING PLATFORM RENDERING ---
  static drawMovingPlatform(ctx, platform) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(
      platform.x + 2,
      platform.y + platform.height,
      platform.width - 4,
      2,
    );
    ctx.fillStyle = "#271509";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = CONFIG.COLORS.PLATFORM_WOOD;
    ctx.fillRect(
      platform.x + 1,
      platform.y + 1,
      platform.width - 2,
      platform.height - 2,
    );
    ctx.fillStyle = "#9a6838";
    ctx.fillRect(platform.x + 2, platform.y + 2, platform.width - 4, 1);
    ctx.fillStyle = CONFIG.COLORS.HUD_GOLD;
    ctx.fillRect(platform.x, platform.y, 2, platform.height);
    ctx.fillRect(
      platform.x + platform.width - 2,
      platform.y,
      2,
      platform.height,
    );
  }

  // --- PLAYER RENDERING ---
  static drawPlayer(ctx, player) {
    const isFacingLeft = player.facing === "left";
    const flash = player.hitFlashTimer > 0;
    const step = Math.floor((player.x + player.y) / 5) % 2;
    const attackPose = player.isAttacking;

    this.drawPixelShadow(ctx, player.x, player.y, player.width, player.height);

    if (attackPose) this.drawWhip(ctx, player);

    ctx.save();
    ctx.translate(player.x, player.y);
    if (isFacingLeft) {
      ctx.translate(player.width, 0);
      ctx.scale(-1, 1);
    }

    if (flash) {
      ctx.fillStyle = CONFIG.COLORS.HIT_WHITE;
      ctx.fillRect(0, 0, player.width, player.height);
      ctx.restore();
      return;
    }

    ctx.fillStyle = "#10141f";
    ctx.fillRect(1, 7, 10, 12);
    ctx.fillStyle = CONFIG.COLORS.HERO_COAT;
    ctx.fillRect(2, 6, 7, 13);
    ctx.fillRect(1, 11, 10, 5);
    ctx.fillStyle = "#596184";
    ctx.fillRect(3, 7, 2, 9);
    ctx.fillStyle = CONFIG.COLORS.CRIMSON;
    ctx.fillRect(7, 8, 2, 10);
    ctx.fillStyle = CONFIG.COLORS.HUD_GOLD;
    ctx.fillRect(5, 10, 2, 1);
    ctx.fillRect(5, 14, 2, 1);

    ctx.fillStyle = CONFIG.COLORS.HERO_SKIN;
    ctx.fillRect(3, 2, 6, 5);
    ctx.fillStyle = "#b5795d";
    ctx.fillRect(7, 5, 2, 2);
    ctx.fillStyle = CONFIG.COLORS.HERO_HAIR;
    ctx.fillRect(2, 0, 8, 3);
    ctx.fillRect(1, 2, 3, 6);
    ctx.fillStyle = "#aeb7cf";
    ctx.fillRect(1, 5, 2, 4);

    ctx.fillStyle = CONFIG.COLORS.HERO_SKIN;
    if (attackPose) {
      ctx.fillRect(8, 8, 6, 2);
      ctx.fillRect(12, 7, 2, 2);
    } else {
      ctx.fillRect(0, 9, 2, 5);
      ctx.fillRect(9, 9, 2, 5);
    }

    ctx.fillStyle = "#1b2034";
    ctx.fillRect(3, 18, 3, 4 + step);
    ctx.fillRect(7, 18 + step, 3, 4 - step);
    ctx.fillStyle = CONFIG.COLORS.HERO_BOOTS;
    ctx.fillRect(2, 22, 4, 2);
    ctx.fillRect(7, 22, 4, 2);
    ctx.restore();
  }

  // --- WHIP RENDERING ---
  static drawWhip(ctx, player) {
    const isFacingLeft = player.facing === "left";
    const dir = isFacingLeft ? -1 : 1;
    const startX = isFacingLeft ? player.x - 2 : player.x + player.width;
    const startY = player.y + 9;

    const maxReach = CONFIG.PLAYER.WHIP_REACH;
    const progress = player.attackTimer / CONFIG.PLAYER.ATTACK_DURATION;

    // 1. ANIMACIÓN DE EXTENSIÓN: El látigo se estira dinámicamente según el progreso del ataque
    // Alcanza su máxima extensión rápido (multiplicado por 1.5) y se limita al tope máximo.
    const currentReach = Math.min(maxReach, maxReach * (progress * 1.5));

    // 2. LÍNEAS BASE DEL LÁTIGO (Estructura interna)
    ctx.fillStyle = CONFIG.COLORS.WHIP_FLASH;
    ctx.fillRect(startX, startY, dir * currentReach, 1);
    ctx.fillRect(
      startX + dir * 5,
      startY + 2,
      dir * Math.max(0, currentReach - 8),
      1,
    );

    // 3. ESLABONES DE LA CADENA CON ONDULACIÓN
    ctx.fillStyle = "#b8b0a8";
    for (let i = 2; i < currentReach; i += 4) {
      // Usamos Math.sin junto con i y progress para generar un sutil vaivén ondulatorio de arriba a abajo
      const wave = Math.sin(i * 0.2 + progress * 10) * 1.5;
      const pixelWave = Math.round(wave); // Redondeamos para mantener la estética Pixel Art limpia

      ctx.fillRect(
        startX + dir * i,
        startY + (i % 8 === 0 ? -1 : 1) + pixelWave,
        2 * dir,
        2,
      );
    }

    // 4. PUNTA DORADA DEL LÁTIGO (Siempre al final de la extensión actual)
    const tipX = startX + dir * (currentReach - 3);
    ctx.fillStyle = CONFIG.COLORS.NEON_YELLOW;
    ctx.fillRect(tipX, startY - 4, 4 * dir, 8);

    // 5. BORDE AZUL CORRECTAMENTE POSICIONADO AL EXTREMO FINAL
    if (progress > 0.35) {
      ctx.fillStyle = CONFIG.COLORS.NEON_BLUE;
      // Sumamos en la dirección del movimiento (+ dir * 2) para empujarlo justo al borde exterior del bloque amarillo
      ctx.fillRect(tipX + dir * 2, startY - 6, 2 * dir, 12);
    }
  }

  // --- SKELETON ENEMY RENDERING ---
  static drawSkeleton(ctx, enemy) {
    this.drawPixelShadow(ctx, enemy.x, enemy.y, enemy.width, enemy.height);
    if (enemy.hitFlashTimer > 0) {
      ctx.fillStyle = CONFIG.COLORS.HIT_WHITE;
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      return;
    }

    const step = Math.floor(enemy.x / 8) % 2;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    if (enemy.facing === "left") {
      ctx.translate(enemy.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.fillStyle = "#443d35";
    ctx.fillRect(3, 1, 8, 7);
    ctx.fillStyle = CONFIG.COLORS.SKELETON_BONE;
    ctx.fillRect(2, 0, 8, 7);
    ctx.fillStyle = "#7a6f60";
    ctx.fillRect(4, 5, 4, 1);
    ctx.fillStyle = CONFIG.COLORS.SKELETON_EYES;
    ctx.fillRect(7, 2, 2, 2);

    ctx.fillStyle = CONFIG.COLORS.SKELETON_BONE;
    ctx.fillRect(5, 7, 2, 9);
    ctx.fillRect(2, 8, 8, 2);
    ctx.fillRect(3, 11, 6, 1);
    ctx.fillRect(2, 14, 8, 1);
    ctx.fillStyle = "#8d8473";
    ctx.fillRect(6, 8, 1, 8);

    ctx.fillStyle = CONFIG.COLORS.SKELETON_BONE;
    ctx.fillRect(1, 8, 2, 7);
    ctx.fillRect(9, 8, 2, 6);
    ctx.fillRect(2, 16, 2, 8 - step);
    ctx.fillRect(8, 16 + step, 2, 8 - step);
    ctx.fillRect(1, 22, 4, 2);
    ctx.fillRect(7, 22, 4, 2);
    ctx.restore();
  }

  // --- BAT ENEMY RENDERING ---
  static drawBat(ctx, enemy) {
    if (enemy.hitFlashTimer > 0) {
      ctx.fillStyle = CONFIG.COLORS.HIT_WHITE;
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      return;
    }

    const wingUp = Math.floor(enemy.animFrame / 8) % 2 === 0;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    ctx.fillStyle = "rgba(100, 232, 255, 0.18)";
    ctx.fillRect(3, 2, 10, 8);
    ctx.fillStyle = CONFIG.COLORS.BAT_WING;
    if (wingUp) {
      ctx.fillRect(0, 1, 5, 3);
      ctx.fillRect(1, 4, 4, 3);
      ctx.fillRect(11, 1, 5, 3);
      ctx.fillRect(11, 4, 4, 3);
    } else {
      ctx.fillRect(0, 6, 5, 4);
      ctx.fillRect(2, 3, 3, 3);
      ctx.fillRect(11, 6, 5, 4);
      ctx.fillRect(11, 3, 3, 3);
    }
    ctx.fillStyle = "#5b2465";
    ctx.fillRect(2, wingUp ? 3 : 7, 3, 1);
    ctx.fillRect(11, wingUp ? 3 : 7, 3, 1);
    ctx.fillStyle = CONFIG.COLORS.BAT_BODY;
    ctx.fillRect(5, 3, 6, 7);
    ctx.fillStyle = "#140719";
    ctx.fillRect(6, 8, 4, 2);
    ctx.fillStyle = CONFIG.COLORS.SKELETON_EYES;
    ctx.fillRect(6, 5, 1, 1);
    ctx.fillRect(9, 5, 1, 1);
    ctx.restore();
  }

  // --- BOSS: DRACULA RENDERING ---
  static drawDracula(ctx, boss) {
    if (boss.isTeleporting) {
      ctx.fillStyle = "rgba(100, 232, 255, 0.45)";
      ctx.fillRect(boss.x - 5, boss.y - 4, boss.width + 10, boss.height + 8);
      ctx.fillStyle = CONFIG.COLORS.NEON_BLUE;
      ctx.fillRect(boss.x - 2, boss.y + 4, boss.width + 4, 2);
      ctx.fillRect(boss.x + 2, boss.y + 20, boss.width - 4, 2);
      return;
    }

    this.drawPixelShadow(ctx, boss.x, boss.y, boss.width, boss.height);
    if (boss.hitFlashTimer > 0) {
      ctx.fillStyle = CONFIG.COLORS.HIT_WHITE;
      ctx.fillRect(boss.x, boss.y, boss.width, boss.height);
      return;
    }

    ctx.save();
    ctx.translate(boss.x, boss.y);
    if (boss.facing === "left") {
      ctx.translate(boss.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.fillStyle =
      boss.shootTimer > 18
        ? "rgba(100, 232, 255, 0.38)"
        : "rgba(158, 16, 37, 0.35)";
    ctx.fillRect(-3, 2, 22, 31);
    if (boss.shootTimer > 18) {
      ctx.fillStyle = CONFIG.COLORS.NEON_BLUE;
      ctx.fillRect(-5, 8, 2, 16);
      ctx.fillRect(19, 8, 2, 16);
    }
    ctx.fillStyle = CONFIG.COLORS.DRACULA_CAPE;
    ctx.fillRect(0, 4, 16, 28);
    ctx.fillStyle = CONFIG.COLORS.DRACULA_INSIDE;
    ctx.fillRect(2, 8, 12, 24);
    ctx.fillStyle = "#260813";
    ctx.fillRect(2, 22, 4, 10);
    ctx.fillRect(10, 22, 4, 10);
    ctx.fillStyle = CONFIG.COLORS.DRACULA_SUIT;
    ctx.fillRect(5, 10, 6, 22);
    ctx.fillStyle = CONFIG.COLORS.HUD_GOLD;
    ctx.fillRect(6, 11, 4, 1);
    ctx.fillRect(7, 15, 2, 8);

    ctx.fillStyle = CONFIG.COLORS.DRACULA_SKIN;
    ctx.fillRect(4, 2, 8, 7);
    ctx.fillStyle = "#050208";
    ctx.fillRect(3, 0, 10, 3);
    ctx.fillRect(2, 3, 2, 2);
    ctx.fillStyle = CONFIG.COLORS.SKELETON_EYES;
    ctx.fillRect(8, 4, 2, 1);
    ctx.restore();
  }

  // --- PROJECTILE RENDERING ---
  static drawFireball(ctx, fireball) {
    ctx.fillStyle = "rgba(255, 122, 24, 0.35)";
    ctx.fillRect(
      fireball.x - 3,
      fireball.y - 3,
      fireball.width + 6,
      fireball.height + 6,
    );
    ctx.fillStyle = CONFIG.COLORS.FIREBALL;
    ctx.fillRect(
      fireball.x - 1,
      fireball.y + 1,
      fireball.width + 2,
      fireball.height - 2,
    );
    ctx.fillRect(
      fireball.x + 1,
      fireball.y - 1,
      fireball.width - 2,
      fireball.height + 2,
    );
    ctx.fillStyle = CONFIG.COLORS.NEON_YELLOW;
    ctx.fillRect(
      fireball.x + 2,
      fireball.y + 2,
      fireball.width - 4,
      fireball.height - 4,
    );
    ctx.fillStyle = CONFIG.COLORS.HIT_WHITE;
    ctx.fillRect(fireball.x + 3, fireball.y + 2, 2, 2);
  }
}
