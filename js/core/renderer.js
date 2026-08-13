window.VH = window.VH || {};

VH.Renderer = class {
  constructor(ctx) {
    this.ctx = ctx;
  }

  // Limpia toda la pantalla
  clear() {
    this.ctx.fillStyle = VH.CONFIG.COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, VH.CONFIG.CANVAS_WIDTH, VH.CONFIG.CANVAS_HEIGHT);
  }

  // Configura la cámara para aplicar el desplazamiento
  applyCamera(x, y) {
    this.ctx.save();
    this.ctx.translate(-Math.round(x), -Math.round(y));
  }

  // Restaura el sistema de coordenadas (para dibujar el HUD después)
  restore() {
    this.ctx.restore();
  }

  // RENDERIZADO DE TILES Y PLATAFORMAS DETALLADAS
  drawTile(type, x, y, size = 16, stageId = 0) {
    const c = VH.CONFIG.COLORS;
    const ctx = this.ctx;

    // --------------------------------------------------------------------------
    // HELPERS
    // --------------------------------------------------------------------------

    const rect = (px, py, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(px),
        Math.round(py),
        Math.round(width),
        Math.round(height),
      );
    };

    const polygon = (points, color) => {
      if (points.length < 3) {
        return;
      }

      ctx.fillStyle = color;
      ctx.beginPath();

      ctx.moveTo(Math.round(points[0][0]), Math.round(points[0][1]));

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(Math.round(points[i][0]), Math.round(points[i][1]));
      }

      ctx.closePath();
      ctx.fill();
    };

    // --------------------------------------------------------------------------
    // VARIACIÓN DETERMINISTA
    // --------------------------------------------------------------------------

    const seed = Math.abs(
      (x * 374761393 + y * 668265263 + stageId * 1442695041) | 0,
    );

    const variant = seed % 5;

    // ==========================================================================
    // TYPE 1 — PIEDRA / LADRILLO SÓLIDO
    // ==========================================================================

    if (type === 1) {
      // ------------------------------------------------------------------------
      // PALETA BASE SEGÚN EL STAGE
      // ------------------------------------------------------------------------

      let stoneBase;
      let stoneDeep;
      let stoneMid;
      let stoneLight;
      let mortar;
      let accent;

      if (stageId === 1) {
        // Osario: piedra fría, húmeda, verdosa.
        stoneBase =
          variant === 0
            ? "#16101d"
            : variant === 1
              ? "#1c1422"
              : variant === 2
                ? "#21172a"
                : variant === 3
                  ? "#18121f"
                  : "#241a2d";

        stoneDeep = "#0b0710";
        stoneMid = "#2a1e31";
        stoneLight = "#403248";
        mortar = "#0d0812";
        accent = "#313b2a";
      } else if (stageId === 2) {
        // Aguja: piedra mucho más oscura, monumental y rojiza.
        stoneBase =
          variant === 0
            ? "#110a16"
            : variant === 1
              ? "#160d1b"
              : variant === 2
                ? "#1b1020"
                : variant === 3
                  ? "#130b18"
                  : "#201224";

        stoneDeep = "#07040a";
        stoneMid = "#25162c";
        stoneLight = "#3a233f";
        mortar = "#09050d";
        accent = "#4a191f";
      } else {
        // Patio / stage genérico.
        stoneBase =
          variant === 0
            ? "#1a1324"
            : variant === 1
              ? c.BRICK_DARK
              : variant === 2
                ? "#251b33"
                : variant === 3
                  ? "#1d1628"
                  : "#281e35";

        stoneDeep = "#0d0714";
        stoneMid = "#2a2036";
        stoneLight = c.BRICK_LIGHT || "#493956";
        mortar = "#0d0714";
        accent = "#2a3d24";
      }

      // ------------------------------------------------------------------------
      // CUERPO PRINCIPAL
      // ------------------------------------------------------------------------

      rect(x, y, size, size, stoneBase);

      // Volumen interior.
      rect(x + 1, y + 1, size - 2, size - 2, stoneMid);

      // Cara central irregular.
      rect(
        x + 2,
        y + 2,
        Math.max(1, size - 5),
        Math.max(1, size - 5),
        stoneBase,
      );

      // ------------------------------------------------------------------------
      // BORDES / VOLUMEN
      // ------------------------------------------------------------------------

      // Cara superior iluminada.
      rect(x, y, size, 1, stoneLight);

      // Lateral izquierdo.
      rect(x, y, 1, size, "#211529");

      // Lateral derecho profundo.
      rect(x + size - 1, y, 1, size, stoneDeep);

      // Parte inferior.
      rect(x, y + size - 1, size, 1, stoneDeep);

      // Esquina superior izquierda.
      rect(x + 1, y + 1, 3, 1, stoneLight);

      // Esquina inferior derecha.
      rect(x + size - 3, y + size - 2, 2, 1, "#09050d");

      // ------------------------------------------------------------------------
      // MORTERO / LÍNEAS DE LADRILLO
      // ------------------------------------------------------------------------

      const rowPattern = Math.floor(y / Math.max(1, size));

      // No todos los tiles tienen exactamente el mismo patrón.
      const horizontalA = 5 + (variant % 2);

      const horizontalB = 10 + ((variant + rowPattern) % 2);

      rect(x, y + horizontalA, size, 1, mortar);

      rect(x, y + horizontalB, size, 1, mortar);

      // División vertical superior.
      const shiftTop =
        rowPattern % 2 === 0 ? 4 + (variant % 2) : 10 - (variant % 2);

      rect(x + shiftTop, y, 1, horizontalA, mortar);

      // División vertical central.
      const shiftMiddle =
        rowPattern % 2 === 0 ? 10 - (variant % 2) : 4 + (variant % 2);

      rect(
        x + shiftMiddle,
        y + horizontalA,
        1,
        horizontalB - horizontalA,
        mortar,
      );

      // División inferior.
      rect(
        x + 5 + (variant % 3),
        y + horizontalB,
        1,
        size - horizontalB,
        mortar,
      );

      // ------------------------------------------------------------------------
      // DESGASTE DE PIEDRA
      // ------------------------------------------------------------------------

      if (variant !== 4) {
        rect(x + 2, y + 3, 3, 1, stoneLight);
      }

      if (variant === 1 || variant === 3) {
        rect(x + 8, y + 7, 2, 1, "#33263c");
      }

      if (variant === 2) {
        rect(x + 11, y + 2, 2, 1, "#37293f");

        rect(x + 3, y + 12, 4, 1, "#120b18");
      }

      if (variant === 4) {
        rect(x + 2, y + 2, 2, 1, "#0e0912");

        rect(x + 8, y + 11, 5, 1, "#34253a");
      }

      // ------------------------------------------------------------------------
      // GRIETAS FINAS
      // ------------------------------------------------------------------------

      const crackType = seed % 7;

      if (crackType === 0) {
        rect(x + 6, y + 2, 1, 4, stoneDeep);

        rect(x + 5, y + 5, 2, 1, stoneDeep);
      }

      if (crackType === 1) {
        rect(x + 11, y + 7, 1, 5, stoneDeep);

        rect(x + 9, y + 11, 3, 1, stoneDeep);
      }

      if (crackType === 2) {
        rect(x + 3, y + 9, 4, 1, stoneDeep);

        rect(x + 3, y + 9, 1, 3, stoneDeep);
      }

      // ------------------------------------------------------------------------
      // DETALLE DE PIEDRA / PEQUEÑAS MOTAS
      // ------------------------------------------------------------------------

      if (seed % 3 === 0) {
        rect(x + 2, y + 14, 1, 1, "#4a3b50");
      }

      if (seed % 5 === 0) {
        rect(x + 13, y + 4, 1, 1, "#55445b");
      }

      // ------------------------------------------------------------------------
      // MUSGO / HUMEDAD / PODREDUMBRE
      // ------------------------------------------------------------------------

      // Stage 0 / patio: musgo más visible.
      if (stageId === 0) {
        const mossChance = seed % 3;

        if (mossChance !== 2) {
          rect(x, y, size, 2, "#26351f");

          rect(x + 1, y, 4, 1, "#435b31");

          rect(x + 7, y, 3, 1, "#516c38");

          if (variant === 2) {
            rect(x + 12, y + 1, 3, 1, "#314526");
          }
        }
      }

      // Stage 1: humedad oscura en la parte superior.
      if (stageId === 1 && seed % 2 === 0) {
        rect(x + 1, y, size - 2, 1, "#26362c");

        if (seed % 4 === 0) {
          rect(x + 4, y + 1, 1, 2, "#33463a");
        }
      }

      // Stage 2: residuos carmesí / grietas infernales.
      if (stageId === 2 && seed % 5 === 0) {
        rect(x + 2, y + size - 3, 4, 1, "rgba(158, 16, 37, 0.30)");

        rect(x + 5, y + size - 2, 1, 2, "rgba(158, 16, 37, 0.25)");
      }

      // ------------------------------------------------------------------------
      // SOMBRA DE CONTACTO / PROFUNDIDAD
      // ------------------------------------------------------------------------

      if (stageId !== 2) {
        rect(x, y + size - 2, size - 1, 1, "rgba(5, 3, 8, 0.28)");
      }

      // ------------------------------------------------------------------------
      // SUPERFICIE SUPERIOR DESTACADA
      // ------------------------------------------------------------------------

      // Evitamos iluminar demasiado los escenarios más oscuros.
      if (stageId === 2) {
        rect(x + 2, y, size - 4, 1, "rgba(87, 43, 54, 0.35)");
      } else {
        rect(x + 2, y, size - 4, 1, "rgba(106, 89, 116, 0.16)");
      }

      return;
    }

    // ==========================================================================
    // TYPE 2 — PLATAFORMA DE MADERA
    // ==========================================================================

    if (type === 2) {
      const woodBase = c.PLATFORM_WOOD || "#56351e";

      const woodDark = "#2b170d";

      const woodDeep = "#1c0f08";

      const woodMid = "#704729";

      const metal = c.ARMOR_STEEL || "#606278";

      const gold = c.GOLD_DARK || "#8c6823";

      // ------------------------------------------------------------------------
      // SOMBRA BAJO LA PLATAFORMA
      // ------------------------------------------------------------------------

      rect(x + 1, y + 8, size - 2, 3, "rgba(5, 3, 6, 0.45)");

      // ------------------------------------------------------------------------
      // CUERPO PRINCIPAL
      // ------------------------------------------------------------------------

      rect(x, y + 3, size, 6, woodDark);

      rect(x + 1, y + 3, size - 2, 4, woodBase);

      // Cara superior.
      rect(x, y + 3, size, 1, gold);

      // Cara central.
      rect(x + 2, y + 4, size - 4, 2, woodMid);

      // Cara inferior.
      rect(x + 1, y + 7, size - 2, 2, woodDark);

      // ------------------------------------------------------------------------
      // VETAS DE MADERA
      // ------------------------------------------------------------------------

      const woodVariant = seed % 6;

      if (woodVariant !== 1) {
        rect(x + 2, y + 5, 5, 1, "#3c2414");
      }

      if (woodVariant === 0 || woodVariant === 3) {
        rect(x + 8, y + 6, 5, 1, "#3b2213");
      }

      if (woodVariant === 2) {
        rect(x + 3, y + 7, 3, 1, "#472915");
      }

      if (woodVariant === 4) {
        rect(x + 10, y + 4, 4, 1, "#814f2d");
      }

      if (woodVariant === 5) {
        rect(x + 2, y + 6, 2, 1, "#75482a");
      }

      // ------------------------------------------------------------------------
      // NUDOS DE LA MADERA
      // ------------------------------------------------------------------------

      if (seed % 4 === 0) {
        rect(x + 6, y + 5, 2, 2, "#3a2112");

        rect(x + 7, y + 5, 1, 1, "#7b4e2c");
      }

      // ------------------------------------------------------------------------
      // HERROJES LATERALES
      // ------------------------------------------------------------------------

      rect(x, y + 3, 2, 6, metal);

      rect(x + size - 2, y + 3, 2, 6, "#333642");

      // Reflejo del hierro.
      rect(x, y + 3, 1, 4, "#85899b");

      // ------------------------------------------------------------------------
      // REMACHES
      // ------------------------------------------------------------------------

      rect(x, y + 4, 1, 1, c.NEON_YELLOW);

      rect(x + size - 1, y + 4, 1, 1, c.NEON_YELLOW);

      // Remaches secundarios.
      if (size >= 12) {
        rect(x + 4, y + 4, 1, 1, gold);

        rect(x + size - 5, y + 4, 1, 1, gold);
      }

      // ------------------------------------------------------------------------
      // PUNTA / BORDE INFERIOR
      // ------------------------------------------------------------------------

      rect(x, y + 9, size, 1, woodDeep);

      // Pequeños recortes de madera.
      if (seed % 3 === 0) {
        rect(x + 3, y + 9, 3, 1, "#392114");
      }

      if (seed % 5 === 0) {
        rect(x + 11, y + 8, 2, 1, "#1f1009");
      }

      return;
    }
  }

  // Dibuja el jugador
  drawPlayer(player) {
    const c = VH.CONFIG.COLORS;
    this.ctx.fillStyle = c.HERO_COAT;
    this.ctx.fillRect(player.x, player.y, player.width, player.height);

    // Flash de daño
    if (player.hitFlashTimer > 0) {
      this.ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      this.ctx.fillRect(player.x, player.y, player.width, player.height);
    }
  }

  // --- RENDERIZADO DEL THRALL (ESQUELETO NO-MUERTO) ---
  drawThrall(thrall, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(thrall.x);
    const y = overrideY !== null ? overrideY : Math.round(thrall.y);
    const isRight = (thrall.facing || "right") === "right";
    const c = VH.CONFIG.COLORS;

    this.ctx.save();

    // Parpadeo de daño
    if (
      thrall.hitFlashTimer > 0 &&
      Math.floor(thrall.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, thrall.width || 12, thrall.height || 24);
      this.ctx.restore();
      return;
    }

    // 1. Sombra en el suelo
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    this.ctx.fillRect(x + 1, y + 23, 10, 2);

    // 2. Cráneo
    this.ctx.fillStyle = c.SKELETON_BONE || "#d8d0ba";
    this.ctx.fillRect(x + 3, y, 6, 5); // Cabeza

    // Cuenca del ojo oscura
    this.ctx.fillStyle = "#0c0711";
    this.ctx.fillRect(isRight ? x + 6 : x + 3, y + 2, 3, 2);

    // Ojo rojo brillante
    this.ctx.fillStyle = c.SKELETON_EYES || "#ff2438";
    this.ctx.fillRect(isRight ? x + 7 : x + 4, y + 2, 1, 1);

    // Mandíbula / Dientes
    this.ctx.fillStyle = c.SKELETON_BONE || "#d8d0ba";
    this.ctx.fillRect(x + 4, y + 5, 4, 1);

    // 3. Columna y Costillas
    this.ctx.fillStyle = "#0c0711"; // Fosa torácica
    this.ctx.fillRect(x + 3, y + 7, 6, 5);

    this.ctx.fillStyle = c.SKELETON_BONE || "#d8d0ba";
    this.ctx.fillRect(x + 5, y + 6, 2, 8); // Columna
    this.ctx.fillRect(x + 3, y + 7, 6, 1); // Costilla sup
    this.ctx.fillRect(x + 3, y + 9, 6, 1); // Costilla inf

    // 4. Hombrera oxidada y Harapos
    this.ctx.fillStyle = "#21122f"; // Harapos morados
    this.ctx.fillRect(x + 2, y + 12, 8, 4);
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320"; // Hombrera de hierro oxidado
    this.ctx.fillRect(isRight ? x + 2 : x + 8, y + 7, 2, 2);

    // 5. Pelvis y Piernas Óseas
    this.ctx.fillStyle = c.SKELETON_BONE || "#d8d0ba";
    this.ctx.fillRect(x + 4, y + 15, 4, 1); // Pelvis
    this.ctx.fillRect(x + 3, y + 16, 2, 7); // Pierna izq
    this.ctx.fillRect(x + 7, y + 16, 2, 7); // Pierna der

    // Pies
    if (isRight) {
      this.ctx.fillRect(x + 4, y + 22, 2, 1);
      this.ctx.fillRect(x + 8, y + 22, 2, 1);
    } else {
      this.ctx.fillRect(x + 2, y + 22, 2, 1);
      this.ctx.fillRect(x + 6, y + 22, 2, 1);
    }

    // 6. Brazo y Espada Corta Oxidada
    this.ctx.fillStyle = c.SKELETON_BONE || "#d8d0ba";
    const armX = isRight ? x + 8 : x + 2;
    this.ctx.fillRect(armX, y + 8, 2, 5);

    // Espada mellada
    const weaponX = isRight ? x + 9 : x + 1;
    this.ctx.fillStyle = c.GOLD_DARK; // Guarda
    this.ctx.fillRect(weaponX - 1, y + 11, 3, 1);
    this.ctx.fillStyle = "#80778d"; // Hoja de hierro
    this.ctx.fillRect(weaponX, y + 4, 1, 7);
    this.ctx.fillStyle = "#ff7a18"; // Mancha de óxido
    this.ctx.fillRect(weaponX, y + 7, 1, 2);

    this.ctx.restore();
  }

  // --- RENDERIZADO DEL NIGHT-WING (MURCIÉLAGO CORROMPIDO) ---
  drawNightWing(wing, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(wing.x);
    const y = overrideY !== null ? overrideY : Math.round(wing.y);
    const c = VH.CONFIG.COLORS;
    const animFrame = wing.animFrame || 0;

    this.ctx.save();

    // Parpadeo de daño
    if (
      wing.hitFlashTimer > 0 &&
      Math.floor(wing.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, wing.width || 16, wing.height || 12);
      this.ctx.restore();
      return;
    }

    // 1. Sombra suave en suspensión
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    this.ctx.fillRect(x + 3, y + 13, 10, 1);

    // Cálculo matemático de aleteo (Subida y bajada de alas)
    const flap = Math.sin(animFrame * 0.25);
    const wingOffsetY = Math.round(flap * 2);

    // 2. Alas Membranosas
    this.ctx.fillStyle = c.BAT_WING || "#271134";

    // Ala Izquierda
    this.ctx.fillRect(x, y + 3 + wingOffsetY, 6, 5);
    this.ctx.fillRect(x + 1, y + 2 + wingOffsetY, 4, 1);
    this.ctx.fillRect(x + 2, y + 8 + wingOffsetY, 3, 2);

    // Ala Derecha
    this.ctx.fillRect(x + 10, y + 3 + wingOffsetY, 6, 5);
    this.ctx.fillRect(x + 11, y + 2 + wingOffsetY, 4, 1);
    this.ctx.fillRect(x + 11, y + 8 + wingOffsetY, 3, 2);

    // Nervaduras Carmesí del ala
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 1, y + 2 + wingOffsetY, 5, 1);
    this.ctx.fillRect(x + 10, y + 2 + wingOffsetY, 5, 1);
    this.ctx.fillRect(x + 3, y + 3 + wingOffsetY, 1, 5);
    this.ctx.fillRect(x + 12, y + 3 + wingOffsetY, 1, 5);

    // Garras doradas en las coyunturas superiores de las alas
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(x + 5, y + 1 + wingOffsetY, 1, 2);
    this.ctx.fillRect(x + 10, y + 1 + wingOffsetY, 1, 2);

    // 3. Cuerpo Central Felpudo
    this.ctx.fillStyle = c.BAT_BODY || "#7e1c79";
    this.ctx.fillRect(x + 6, y + 3, 4, 6);
    this.ctx.fillStyle = "#13091d";
    this.ctx.fillRect(x + 7, y + 4, 2, 5);

    // Patitas colgando
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320";
    this.ctx.fillRect(x + 6, y + 9, 1, 2);
    this.ctx.fillRect(x + 9, y + 9, 1, 2);

    // 4. Cabeza, Orejas puntiagudas y Colmillos
    this.ctx.fillStyle = c.BAT_WING || "#271134";
    this.ctx.fillRect(x + 5, y, 2, 3); // Oreja izq
    this.ctx.fillRect(x + 9, y, 2, 3); // Oreja der
    this.ctx.fillStyle = "#b9afc5"; // Interior oreja
    this.ctx.fillRect(x + 6, y + 1, 1, 2);
    this.ctx.fillRect(x + 9, y + 1, 1, 2);

    // Ojos rojos incandescentes
    this.ctx.fillStyle = c.SKELETON_EYES || "#ff2438";
    this.ctx.fillRect(x + 6, y + 3, 1, 1);
    this.ctx.fillRect(x + 9, y + 3, 1, 1);

    // Hocico y Colmillos blancos
    this.ctx.fillStyle = c.HERO_SKIN || "#f0c7a2";
    this.ctx.fillRect(x + 7, y + 4, 2, 2);
    this.ctx.fillStyle = "#ffffff"; // Colmillos
    this.ctx.fillRect(x + 7, y + 6, 1, 1);
    this.ctx.fillRect(x + 8, y + 6, 1, 1);

    this.ctx.restore();
  }

  // --- RENDERIZADO DEL BLOOD-CULTIST (CULTISTA DE SANGRE) ---
  drawBloodCultist(cultist, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(cultist.x);
    const y = overrideY !== null ? overrideY : Math.round(cultist.y);
    const isRight = (cultist.facing || "left") === "right"; // Por defecto miran a la izq
    const c = VH.CONFIG.COLORS;
    const animFrame = cultist.animFrame || 0;

    this.ctx.save();

    // Parpadeo de daño
    if (
      cultist.hitFlashTimer > 0 &&
      Math.floor(cultist.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, cultist.width || 12, cultist.height || 24);
      this.ctx.restore();
      return;
    }

    // 1. Sombra en el suelo
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    this.ctx.fillRect(x + 1, y + 23, 10, 2);

    // 2. Capa y Manto Posterior (Sangre Oscura)
    this.ctx.fillStyle = c.BLOOD_DARK || "#4b0712";
    this.ctx.fillRect(x + 2, y + 2, 8, 18);
    this.ctx.fillRect(x + 1, y + 8, 10, 14);

    // 3. Túnica Carmesí Principal
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 3, y + 8, 6, 14);
    this.ctx.fillRect(x + 2, y + 12, 8, 10);

    // Ribete / Bordado Dorado de la Túnica
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320";
    this.ctx.fillRect(x + 2, y + 21, 8, 1);
    this.ctx.fillRect(x + 5, y + 8, 2, 13); // Franja central

    // Amuleto ritual en el pecho
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(x + 5, y + 10, 2, 2);

    // 4. Capucha y Rostro en Sombra
    this.ctx.fillStyle = c.BLOOD_DARK || "#4b0712";
    this.ctx.fillRect(x + 3, y, 6, 7); // Capucha exterior
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 4, y + 1, 4, 6);

    // Sombra interna del rostro
    this.ctx.fillStyle = "#0c0711";
    this.ctx.fillRect(isRight ? x + 5 : x + 3, y + 2, 4, 4);

    // Ojos brillantes de cultista
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(isRight ? x + 7 : x + 4, y + 3, 1, 1);

    // 5. Pies pequeños oscuros bajo la túnica
    this.ctx.fillStyle = "#120b08";
    this.ctx.fillRect(x + 3, y + 22, 2, 2);
    this.ctx.fillRect(x + 7, y + 22, 2, 2);

    // 6. Brazo y Orbe Mágico de Sangre Flotante (Pulsante)
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    const armX = isRight ? x + 7 : x + 1;
    this.ctx.fillRect(armX, y + 9, 4, 3);
    this.ctx.fillStyle = c.BLOOD_DARK;
    this.ctx.fillRect(armX, y + 11, 4, 2);

    // Mano
    this.ctx.fillStyle = c.HERO_SKIN || "#f0c7a2";
    const handX = isRight ? armX + 4 : armX - 1;
    this.ctx.fillRect(handX, y + 10, 2, 2);

    // ORBE FLOTANTE DE SANGRE (Efecto Mágico)
    const pulse = Math.sin(animFrame * 0.15);
    const orbX = isRight ? handX + 4 : handX - 4;
    const orbY = y + 10 + Math.round(pulse * 1.5);

    // Núcleo hirviente brillante
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(orbX, orbY, 2, 2);
    // Capa de sangre del orbe
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(orbX - 1, orbY, 4, 2);
    this.ctx.fillRect(orbX, orbY - 1, 2, 4);
    // Chispas de energía sangrienta flotando
    this.ctx.fillStyle = c.NEON_ORANGE || "#ff7a18";
    this.ctx.fillRect(orbX + Math.round(pulse), orbY - 2, 1, 1);
    this.ctx.fillRect(orbX - Math.round(pulse), orbY + 3, 1, 1);

    this.ctx.restore();
  }

  // --- RENDERIZADO DEL SHADOW-STALKER (ACECHADOR SOMBRÍO) ---
  drawShadowStalker(stalker, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(stalker.x);
    const y = overrideY !== null ? overrideY : Math.round(stalker.y);
    const isRight = (stalker.facing || "left") === "right"; // Por defecto miran a la izq
    const c = VH.CONFIG.COLORS;
    const animFrame = stalker.animFrame || 0;

    this.ctx.save();

    // Parpadeo de daño
    if (
      stalker.hitFlashTimer > 0 &&
      Math.floor(stalker.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, stalker.width || 14, stalker.height || 18);
      this.ctx.restore();
      return;
    }

    // 1. Sombra en el suelo
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    this.ctx.fillRect(x, y + 17, 14, 2);

    // 2. Cola de Humo Sombrío (Ondulante)
    const tailWiggle = Math.sin(animFrame * 0.2) * 2;
    this.ctx.fillStyle = c.VOID || "#050208";
    const tailX = isRight ? x - 3 : x + 13;
    this.ctx.fillRect(tailX, y + 10 + Math.round(tailWiggle), 4, 3);
    this.ctx.fillStyle = c.NIGHT_PURPLE || "#13091d";
    this.ctx.fillRect(
      tailX + (isRight ? 1 : -1),
      y + 11 + Math.round(tailWiggle),
      3,
      2,
    );

    // 3. Patas Traseras en Postura de Salto (Agazapado)
    this.ctx.fillStyle = c.VOID || "#050208";
    const backLegX = isRight ? x + 1 : x + 9;
    this.ctx.fillRect(backLegX, y + 11, 4, 4);
    this.ctx.fillRect(backLegX + (isRight ? 1 : -1), y + 14, 3, 4);

    // 4. Torso y Espina Sombría
    this.ctx.fillStyle = c.DEEP_PURPLE || "#21122f";
    this.ctx.fillRect(x + 3, y + 6, 8, 8);
    this.ctx.fillStyle = c.VOID || "#050208";
    this.ctx.fillRect(x + 4, y + 7, 6, 6);

    // Espinas de humo etéreo azul neón brotando del lomo
    this.ctx.fillStyle = c.NEON_BLUE || "#64e8ff";
    const spineSparks = Math.floor(animFrame / 6) % 3;
    this.ctx.fillRect(x + 4, y + 4 - spineSparks, 1, 2);
    this.ctx.fillRect(x + 7, y + 3 - spineSparks, 1, 2);
    this.ctx.fillRect(x + 9, y + 5 - spineSparks, 1, 2);

    // 5. Patas Delanteras y Garras Afiladas
    this.ctx.fillStyle = c.NIGHT_PURPLE || "#13091d";
    const frontLegX = isRight ? x + 8 : x + 2;
    this.ctx.fillRect(frontLegX, y + 10, 3, 6);

    // Garras Plateadas
    this.ctx.fillStyle = "#ffffff";
    const clawX = isRight ? frontLegX + 2 : frontLegX - 1;
    this.ctx.fillRect(clawX, y + 15, 2, 2);

    // 6. Cabeza de Bestia Sombría y Orejas/Cuernos
    const headX = isRight ? x + 7 : x + 1;
    this.ctx.fillStyle = c.VOID || "#050208";
    this.ctx.fillRect(headX, y + 3, 6, 6);
    this.ctx.fillRect(isRight ? headX - 1 : headX + 5, y + 1, 2, 3); // Oreja post
    this.ctx.fillRect(isRight ? headX + 3 : headX + 1, y + 1, 2, 3); // Oreja ant

    // Ojos Etéreos Azul Neón
    this.ctx.fillStyle = c.NEON_BLUE || "#64e8ff";
    const eyeX = isRight ? headX + 4 : headX + 1;
    this.ctx.fillRect(eyeX, y + 5, 2, 1);
    this.ctx.fillRect(eyeX + (isRight ? -1 : 2), y + 4, 1, 1);

    // Colmillos Afilados
    this.ctx.fillStyle = "#ffffff";
    const fangX = isRight ? headX + 5 : headX;
    this.ctx.fillRect(fangX, y + 8, 1, 2);

    this.ctx.restore();
  }

  // --- RENDERIZADO DEL GUARDIAN SQUIRE (MINI-BOSS DECAPITADO) ---
  drawGuardianSquire(squire, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(squire.x);
    const y = overrideY !== null ? overrideY : Math.round(squire.y);
    const isRight = (squire.facing || "left") === "right";
    const c = VH.CONFIG.COLORS;
    const animFrame = squire.animFrame || 0;

    this.ctx.save();

    // Parpadeo de daño
    if (
      squire.hitFlashTimer > 0 &&
      Math.floor(squire.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, squire.width || 18, squire.height || 28);
      this.ctx.restore();
      return;
    }

    // 1. Sombra Imponente en el Suelo
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    this.ctx.fillRect(x + 1, y + 26, 16, 3);

    // 2. Llama Espectral Flotante (Fuego Verde/Cyan animado sobre el cuello)
    const flameFlicker = Math.floor((animFrame / 4) % 3);
    const flameY = y + flameFlicker;

    this.ctx.fillStyle = c.SPECTRAL_FLAME || "#3bf0ac";
    this.ctx.fillRect(x + 7, flameY, 4, 5);
    this.ctx.fillRect(x + 6, flameY + 1, 6, 3);

    // Núcleo brillante de la llama
    this.ctx.fillStyle = c.NEON_BLUE || "#64e8ff";
    this.ctx.fillRect(x + 8, flameY + 1, 2, 3);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillRect(x + 8, flameY + 2, 2, 1);

    // Chispas flotando
    this.ctx.fillStyle = c.SPECTRAL_FLAME || "#3bf0ac";
    this.ctx.fillRect(x + 5 + (flameFlicker % 3), flameY - 2, 1, 2);
    this.ctx.fillRect(x + 11 - (flameFlicker % 2), flameY - 1, 1, 2);

    // 3. Cuello Decapitado / Górgora
    this.ctx.fillStyle = c.ARMOR_DARK || "#2d2f3d";
    this.ctx.fillRect(x + 6, y + 6, 6, 2);
    this.ctx.fillStyle = c.CRIMSON || "#9e1025"; // Tocón con sangre seca
    this.ctx.fillRect(x + 7, y + 6, 4, 1);

    // 4. Hombreras de Placas Gigantescas (Pauldrons con picos)
    this.ctx.fillStyle = c.ARMOR_STEEL || "#606278";
    this.ctx.fillRect(x + 1, y + 7, 6, 6);
    this.ctx.fillRect(x + 11, y + 7, 6, 6);

    // Brillos metálicos
    this.ctx.fillStyle = c.ARMOR_LIGHT || "#9396ac";
    this.ctx.fillRect(x + 2, y + 7, 4, 2);
    this.ctx.fillRect(x + 12, y + 7, 4, 2);

    // Picos de bronce/oro
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320";
    this.ctx.fillRect(x + 1, y + 6, 2, 2);
    this.ctx.fillRect(x + 15, y + 6, 2, 2);

    // 5. Peto de Acero y Tabardo Sangriento Tatuado
    this.ctx.fillStyle = c.ARMOR_STEEL || "#606278";
    this.ctx.fillRect(x + 4, y + 8, 10, 11);

    // Tabardo frontal de raso carmesí
    this.ctx.fillStyle = c.BLOOD_DARK || "#4b0712";
    this.ctx.fillRect(x + 6, y + 9, 6, 11);
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 7, y + 10, 4, 9);

    // Blasón bordado en oro
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(x + 8, y + 12, 2, 3);
    this.ctx.fillRect(x + 7, y + 13, 4, 1);

    // Cinturón con hebilla de hierro
    this.ctx.fillStyle = c.ARMOR_DARK || "#2d2f3d";
    this.ctx.fillRect(x + 4, y + 19, 10, 2);
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320";
    this.ctx.fillRect(x + 8, y + 19, 2, 2);

    // 6. Piernas y Escarpines de Acero
    this.ctx.fillStyle = c.ARMOR_DARK || "#2d2f3d";
    this.ctx.fillRect(x + 4, y + 21, 4, 3);
    this.ctx.fillRect(x + 10, y + 21, 4, 3);

    // Rodilleras blindadas
    this.ctx.fillStyle = c.ARMOR_LIGHT || "#9396ac";
    this.ctx.fillRect(x + 3, y + 23, 4, 2);
    this.ctx.fillRect(x + 11, y + 23, 4, 2);

    // Grebas
    this.ctx.fillStyle = c.ARMOR_STEEL || "#606278";
    this.ctx.fillRect(x + 3, y + 25, 4, 3);
    this.ctx.fillRect(x + 11, y + 25, 4, 3);

    // Punteras de botas blindadas
    this.ctx.fillStyle = c.ARMOR_DARK || "#2d2f3d";
    if (isRight) {
      this.ctx.fillRect(x + 5, y + 27, 3, 1);
      this.ctx.fillRect(x + 13, y + 27, 3, 1);
    } else {
      this.ctx.fillRect(x + 2, y + 27, 3, 1);
      this.ctx.fillRect(x + 10, y + 27, 3, 1);
    }

    // 7. Gran Mandoble de Acero
    const swordX = isRight ? x + 13 : x + 2;

    // Brazo/Guantelete
    this.ctx.fillStyle = c.ARMOR_STEEL || "#606278";
    this.ctx.fillRect(isRight ? x + 11 : x + 3, y + 12, 4, 5);

    // Empuñadura y Guarda
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320";
    this.ctx.fillRect(swordX - 2, y + 13, 5, 2);
    this.ctx.fillStyle = "#120b08";
    this.ctx.fillRect(swordX, y + 15, 1, 4);

    // Hoja Gigante del Mandoble
    this.ctx.fillStyle = c.ARMOR_LIGHT || "#9396ac";
    this.ctx.fillRect(swordX - 1, y + 1, 3, 12);
    this.ctx.fillStyle = c.ARMOR_STEEL || "#606278";
    this.ctx.fillRect(isRight ? swordX + 1 : swordX - 1, y + 1, 1, 12);

    // Runa Espectral brillante grabada en el centro del filo
    this.ctx.fillStyle = c.SPECTRAL_FLAME || "#3bf0ac";
    this.ctx.fillRect(swordX, y + 3, 1, 8);

    this.ctx.restore();
  }

  // --- RENDERIZADO DE LORD MALAKOR (MEGA BOSS FINAL) ---
  drawLordMalakor(malakor, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(malakor.x);
    const y = overrideY !== null ? overrideY : Math.round(malakor.y);
    const isRight = (malakor.facing || "left") === "right";
    const c = VH.CONFIG.COLORS;
    const animFrame = malakor.animFrame || 0;

    this.ctx.save();

    // Parpadeo de daño
    if (
      malakor.hitFlashTimer > 0 &&
      Math.floor(malakor.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, malakor.width || 18, malakor.height || 32);
      this.ctx.restore();
      return;
    }

    // 1. SOMBRA Y MIASMA SANGRIENTO EN EL SUELO
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    this.ctx.fillRect(x - 2, y + 30, 22, 4);

    const auraPulse = Math.sin(animFrame * 0.15) * 2;
    this.ctx.fillStyle = c.BLOOD_DARK || "#4b0712";
    this.ctx.fillRect(x - 1, y + 28 + Math.round(auraPulse), 20, 2);

    // 2. CAPA VAMPÍRICA GIGANTE (Exterior Abisal, Interior Carmesí)
    this.ctx.fillStyle = c.DRACULA_CAPE || "#09070f";
    this.ctx.fillRect(x - 2, y + 6, 22, 25);

    // Puntas dentadas de ala de murciélago
    this.ctx.fillRect(x - 3, y + 29, 3, 4);
    this.ctx.fillRect(x + 2, y + 30, 3, 3);
    this.ctx.fillRect(x + 7, y + 31, 4, 3);
    this.ctx.fillRect(x + 13, y + 30, 3, 3);
    this.ctx.fillRect(x + 18, y + 29, 3, 4);

    // Interior Seda Carmesí
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 1, y + 8, 16, 21);

    // Cuello Alto Rígido
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 1, y + 2, 4, 8); // Cuello izq
    this.ctx.fillRect(x + 13, y + 2, 4, 8); // Cuello der
    this.ctx.fillStyle = c.BLOOD_DARK || "#4b0712";
    this.ctx.fillRect(x + 2, y + 3, 2, 6);
    this.ctx.fillRect(x + 14, y + 3, 2, 6);

    // 3. TRAJE REAL ARISTOCRÁTICO
    this.ctx.fillStyle = c.DRACULA_SUIT || "#17131f";
    this.ctx.fillRect(x + 4, y + 10, 10, 19);

    // Pechera y Chorrera de encaje blanco
    this.ctx.fillStyle = "#21122f";
    this.ctx.fillRect(x + 6, y + 10, 6, 12);
    this.ctx.fillStyle = "#f2f4ff";
    this.ctx.fillRect(x + 7, y + 11, 4, 4);

    // Amuleto y Gran Rubí Vampírico
    this.ctx.fillStyle = c.GOLD_DARK || "#7f6320";
    this.ctx.fillRect(x + 7, y + 12, 4, 3);
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 8, y + 13, 2, 2); // Rubí
    this.ctx.fillStyle = c.NEON_ORANGE || "#ff7a18";
    this.ctx.fillRect(x + 8, y + 13, 1, 1); // Destello

    // Bordados Dorados
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(x + 5, y + 16, 1, 10);
    this.ctx.fillRect(x + 12, y + 16, 1, 10);

    // Cinturón real
    this.ctx.fillStyle = "#0c0711";
    this.ctx.fillRect(x + 4, y + 22, 10, 2);
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(x + 8, y + 22, 2, 2);

    // Botas Góticas
    this.ctx.fillStyle = "#09070f";
    this.ctx.fillRect(x + 5, y + 28, 3, 5);
    this.ctx.fillRect(x + 10, y + 28, 3, 5);

    // 4. ROSTRO DEMONÍACO, CABELLO Y COLMILLOS
    this.ctx.fillStyle = c.DRACULA_SKIN || "#d8d2cb"; // Piel cadavérica pálida
    this.ctx.fillRect(x + 5, y + 3, 8, 7);

    // Sombra de pómulos
    this.ctx.fillStyle = "#80778d";
    this.ctx.fillRect(x + 5, y + 8, 8, 2);

    // Cabello Azabache con mechones plateados (Widow's Peak)
    this.ctx.fillStyle = "#09070f";
    this.ctx.fillRect(x + 4, y + 1, 10, 4);
    this.ctx.fillRect(x + 8, y + 3, 2, 2);
    this.ctx.fillStyle = c.HERO_HAIR || "#f2f4ff"; // Canas sienes
    this.ctx.fillRect(x + 4, y + 2, 2, 3);
    this.ctx.fillRect(x + 12, y + 2, 2, 3);

    // OJOS INQUIETANTES FULGURANTES
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(x + 6, y + 5, 2, 2);
    this.ctx.fillRect(x + 10, y + 5, 2, 2);
    this.ctx.fillStyle = c.NEON_YELLOW || "#c3a707"; // Iris
    this.ctx.fillRect(isRight ? x + 7 : x + 6, y + 5, 1, 1);
    this.ctx.fillRect(isRight ? x + 11 : x + 10, y + 5, 1, 1);

    // Boca abierta con COLMILLOS Y GOTA DE SANGRE
    this.ctx.fillStyle = "#4b0712";
    this.ctx.fillRect(x + 7, y + 8, 4, 2);
    this.ctx.fillStyle = "#ffffff"; // Colmillos
    this.ctx.fillRect(x + 7, y + 8, 1, 2);
    this.ctx.fillRect(x + 10, y + 8, 1, 2);
    this.ctx.fillStyle = c.CRIMSON || "#9e1025"; // Sangre chorreando
    this.ctx.fillRect(x + 8, y + 9, 1, 2);

    // 5. GARRA ALZADA Y ORBE MÁGICO CON RELÁMPAGOS AZULES
    const armX = isRight ? x + 13 : x + 1;
    this.ctx.fillStyle = c.DRACULA_SUIT || "#17131f";
    this.ctx.fillRect(armX, y + 11, 4, 7);

    // Mano pálida y uñas negras
    this.ctx.fillStyle = c.DRACULA_SKIN || "#d8d2cb";
    const handX = isRight ? armX + 3 : armX - 1;
    this.ctx.fillRect(handX, y + 13, 3, 3);
    this.ctx.fillStyle = "#09070f";
    this.ctx.fillRect(isRight ? handX + 3 : handX - 1, y + 12, 1, 4);

    // ORBE DE ENERGÍA SANGRIENTA ANIMADA
    const energyPulse = Math.floor((animFrame / 3) % 4);
    const orbX = isRight ? handX + 5 : handX - 5;
    const orbY = y + 11 + Math.round(Math.sin(animFrame * 0.2) * 2);

    // Núcleo
    this.ctx.fillStyle = c.BLOOD_DARK || "#4b0712";
    this.ctx.fillRect(orbX - 2, orbY - 2, 7, 7);
    this.ctx.fillStyle = c.CRIMSON || "#9e1025";
    this.ctx.fillRect(orbX - 1, orbY - 1, 5, 5);
    this.ctx.fillStyle = c.NEON_ORANGE || "#ff7a18";
    this.ctx.fillRect(orbX, orbY, 3, 3);
    this.ctx.fillStyle = c.NEON_YELLOW || "#ffe766";
    this.ctx.fillRect(orbX + 1, orbY + 1, 1, 1);

    // Arcos de relámpagos azul neón girando alrededor del orbe
    this.ctx.fillStyle = c.NEON_BLUE || "#64e8ff";
    if (energyPulse === 0) this.ctx.fillRect(orbX - 3, orbY - 1, 2, 1);
    if (energyPulse === 1) this.ctx.fillRect(orbX + 4, orbY + 3, 2, 1);
    if (energyPulse === 2) this.ctx.fillRect(orbX + 1, orbY - 3, 1, 2);
    if (energyPulse === 3) this.ctx.fillRect(orbX + 1, orbY + 4, 1, 2);

    this.ctx.restore();
  }

  // Dibuja enemigos genéricos (puedes expandir esto por tipo)
  drawEnemy(enemy) {
    const c = VH.CONFIG.COLORS;
    this.ctx.fillStyle =
      enemy.constructor.name === "Skeleton" ? c.SKELETON_BONE : c.BAT_BODY;
    this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

    if (enemy.hitFlashTimer > 0) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    }
  }

  // --- RENDERIZADO DE ALARIC (PROTAGONISTA DETALLADO) ---
  drawPlayer(player, overrideX = null, overrideY = null) {
    const x = overrideX !== null ? overrideX : Math.round(player.x);
    const y = overrideY !== null ? overrideY : Math.round(player.y);
    const isRight = (player.facing || "right") === "right";
    const c = VH.CONFIG.COLORS;

    this.ctx.save();

    // Flash de daño (parpadeo blanco)
    if (
      player.hitFlashTimer > 0 &&
      Math.floor(player.hitFlashTimer / 3) % 2 === 0
    ) {
      this.ctx.fillStyle = c.HIT_WHITE;
      this.ctx.fillRect(x, y, player.width, player.height);
      this.ctx.restore();
      return;
    }

    // 1. SOMBRA EN EL SUELO
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    this.ctx.fillRect(x + 1, y + player.height - 1, player.width - 2, 2);

    // 2. CAPA / COLAS DEL ABRIGO (Fluyendo por detrás)
    this.ctx.fillStyle = c.DRACULA_CAPE || "#09070f";
    const capeOffset = isRight ? -2 : 3;
    this.ctx.fillRect(x + 3 + capeOffset, y + 11, 5, 8);
    this.ctx.fillStyle = c.HERO_COAT;
    this.ctx.fillRect(x + 3 + capeOffset, y + 12, 4, 6);

    // 3. PIERNAS Y BOTAS
    this.ctx.fillStyle = "#18121f";
    this.ctx.fillRect(x + 3, y + 16, 2, 3); // Pierna izq
    this.ctx.fillRect(x + 7, y + 16, 2, 3); // Pierna der

    // Botas de cuero
    this.ctx.fillStyle = c.HERO_BOOTS;
    this.ctx.fillRect(x + 2, y + 18, 3, 6); // Bota izq
    this.ctx.fillRect(x + 7, y + 18, 3, 6); // Bota der

    // Suelas según orientación
    if (isRight) {
      this.ctx.fillRect(x + 4, y + 22, 2, 2);
      this.ctx.fillRect(x + 9, y + 22, 2, 2);
    } else {
      this.ctx.fillRect(x + 1, y + 22, 2, 2);
      this.ctx.fillRect(x + 6, y + 22, 2, 2);
    }
    // Hebillas doradas en botas
    this.ctx.fillStyle = c.GOLD_DARK;
    this.ctx.fillRect(x + 3, y + 19, 2, 1);
    this.ctx.fillRect(x + 7, y + 19, 2, 1);

    // 4. TORSO Y ABRIGO GÓTICO
    this.ctx.fillStyle = c.HERO_COAT;
    this.ctx.fillRect(x + 2, y + 8, 8, 9);

    // Chaleco interior
    this.ctx.fillStyle = "#13091d";
    this.ctx.fillRect(x + 4, y + 9, 4, 6);

    // Solapa Carmesí / Bufanda
    this.ctx.fillStyle = c.CRIMSON;
    this.ctx.fillRect(x + 4, y + 7, 4, 3);
    this.ctx.fillStyle = c.BLOOD_DARK;
    this.ctx.fillRect(isRight ? x + 6 : x + 4, y + 8, 2, 3);

    // Botones de oro en abrigo
    this.ctx.fillStyle = c.NEON_YELLOW;
    this.ctx.fillRect(isRight ? x + 4 : x + 7, y + 10, 1, 1);
    this.ctx.fillRect(isRight ? x + 4 : x + 7, y + 12, 1, 1);

    // Cinturón con hebilla de oro
    this.ctx.fillStyle = "#120b08";
    this.ctx.fillRect(x + 2, y + 15, 8, 2);
    this.ctx.fillStyle = c.NEON_YELLOW;
    this.ctx.fillRect(x + 5, y + 15, 2, 2);

    // Hombreras
    this.ctx.fillStyle = c.GOLD_DARK;
    this.ctx.fillRect(x + 1, y + 8, 2, 2);
    this.ctx.fillRect(x + 9, y + 8, 2, 2);

    // 5. CABEZA Y ROSTRO
    this.ctx.fillStyle = c.HERO_SKIN;
    this.ctx.fillRect(x + 3, y + 3, 6, 5);

    // Sombra de mandíbula
    this.ctx.fillStyle = "#d8a080";
    this.ctx.fillRect(x + 4, y + 7, 4, 1);

    // Ojo gótico carmesí
    this.ctx.fillStyle = c.CRIMSON;
    const eyeX = isRight ? x + 7 : x + 4;
    this.ctx.fillRect(eyeX, y + 5, 1, 1);

    // Cabello Plateado (Múltiples capas con volumen)
    this.ctx.fillStyle = c.STONE_LIGHT || "#80778d"; // Sombra base
    this.ctx.fillRect(x + 2, y + 1, 8, 4);
    this.ctx.fillRect(isRight ? x + 1 : x + 3, y + 2, 8, 3);

    this.ctx.fillStyle = c.HERO_HAIR; // Capa clara
    this.ctx.fillRect(x + 3, y, 6, 3);
    this.ctx.fillRect(x + 2, y + 1, 8, 2);
    this.ctx.fillRect(isRight ? x + 5 : x + 3, y + 3, 3, 2); // Flequillo
    const hairBackX = isRight ? x + 1 : x + 8;
    this.ctx.fillRect(hairBackX, y + 3, 3, 4); // Caída posterior

    // Brillo en cabello
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillRect(x + 4, y, 3, 1);

    // 6. BRAZOS Y POSTURA
    this.ctx.fillStyle = c.HERO_COAT;
    if (player.isAttacking) {
      const armX = isRight ? x + 8 : x - 2;
      this.ctx.fillRect(armX, y + 8, 6, 3);
      this.ctx.fillStyle = c.HERO_SKIN;
      this.ctx.fillRect(isRight ? armX + 5 : armX, y + 8, 2, 3);
    } else {
      this.ctx.fillRect(isRight ? x + 2 : x + 8, y + 9, 2, 5);
      this.ctx.fillStyle = c.HERO_SKIN;
      this.ctx.fillRect(isRight ? x + 2 : x + 8, y + 13, 2, 2);
    }

    // 7. LÁTIGO CARMESÍ
    if (player.isAttacking) {
      this.drawWhip(x, y, isRight, player.attackTimer || 10);
    }

    this.ctx.restore();
  }

  // --- LÁTIGO DINÁMICO ONDULADO CON ENERGÍA ---
  drawWhip(px, py, isRight, attackTimer) {
    const c = VH.CONFIG.COLORS;
    const reach = (VH.CONFIG.PLAYER && VH.CONFIG.PLAYER.WHIP_REACH) || 28;
    const totalDuration =
      (VH.CONFIG.PLAYER && VH.CONFIG.PLAYER.ATTACK_DURATION) || 18;

    const progress = 1 - Math.max(0, attackTimer) / totalDuration;
    const extension = Math.sin(progress * Math.PI) * reach;
    const startX = isRight ? px + 12 : px;
    const startY = py + 9;
    const endX = isRight ? startX + extension : startX - extension;

    // Empuñadura de oro
    this.ctx.fillStyle = c.GOLD_DARK;
    this.ctx.fillRect(isRight ? startX - 2 : startX, startY - 1, 3, 4);

    // Eslabones curva en S de la cadena
    const segments = 8;
    const dx = (endX - startX) / segments;

    for (let i = 0; i < segments; i++) {
      const segX = startX + dx * i;
      const waveY =
        startY + Math.sin((i / segments) * Math.PI * 2 + progress * 4) * 2;

      this.ctx.fillStyle = i % 2 === 0 ? c.CRIMSON : c.BLOOD_DARK;
      this.ctx.fillRect(segX, waveY, Math.max(2, Math.abs(dx) + 1), 2);

      if (i % 3 === 0) {
        this.ctx.fillStyle = c.NEON_YELLOW;
        this.ctx.fillRect(segX + 1, waveY, 1, 1);
      }
    }

    // Punta del látigo con estallido brillante
    this.ctx.fillStyle = c.NEON_YELLOW;
    this.ctx.fillRect(isRight ? endX - 2 : endX, startY - 2, 4, 5);
    this.ctx.fillStyle = c.NEON_ORANGE || "#ff7a18";
    this.ctx.fillRect(isRight ? endX - 1 : endX + 1, startY - 1, 2, 3);
  }

  // --- MOTOR DE FUENTE BITMAP ARCADE MATRIZ 5x6 PÍXELES CON SANITIZADO ---
  drawText(
    text,
    startX,
    startY,
    color = "#ffffff",
    sizeOrScale = 1,
    align = "left",
  ) {
    const font = {
      A: ["01110", "10001", "10001", "11111", "10001", "10001"],
      B: ["11110", "10001", "11110", "10001", "10001", "11110"],
      C: ["01111", "10000", "10000", "10000", "10000", "01111"],
      D: ["11110", "10001", "10001", "10001", "10001", "11110"],
      E: ["11111", "10000", "11110", "10000", "10000", "11111"],
      F: ["11111", "10000", "11110", "10000", "10000", "10000"],
      G: ["01111", "10000", "10000", "10011", "10001", "01111"],
      H: ["10001", "10001", "11111", "10001", "10001", "10001"],
      I: ["11111", "00100", "00100", "00100", "00100", "11111"],
      J: ["00111", "00010", "00010", "00010", "10010", "01100"],
      K: ["10001", "10010", "11100", "10100", "10010", "10001"],
      L: ["10000", "10000", "10000", "10000", "10000", "11111"],
      M: ["10001", "11011", "10101", "10001", "10001", "10001"],
      N: ["10001", "11001", "10101", "10011", "10001", "10001"],
      Ñ: ["01110", "10001", "11001", "10101", "10011", "10001"],
      O: ["01110", "10001", "10001", "10001", "10001", "01110"],
      P: ["11110", "10001", "10001", "11110", "10000", "10000"],
      Q: ["01110", "10001", "10001", "10101", "10010", "01101"],
      R: ["11110", "10001", "10001", "11110", "10010", "10001"],
      S: ["01111", "10000", "10000", "01110", "00001", "11110"],
      T: ["11111", "00100", "00100", "00100", "00100", "00100"],
      U: ["10001", "10001", "10001", "10001", "10001", "01110"],
      V: ["10001", "10001", "10001", "10001", "01010", "00100"],
      W: ["10001", "10001", "10001", "10101", "11011", "10001"],
      X: ["10001", "01010", "00100", "00100", "01010", "10001"],
      Y: ["10001", "10001", "01010", "00100", "00100", "00100"],
      Z: ["11111", "00001", "00010", "00100", "01000", "11111"],
      0: ["01110", "10001", "10101", "10001", "10001", "01110"],
      1: ["00100", "01100", "00100", "00100", "00100", "01110"],
      2: ["01110", "10001", "00010", "00100", "01000", "11111"],
      3: ["11110", "00001", "00110", "00001", "00001", "11110"],
      4: ["10001", "10001", "10001", "11111", "00001", "00001"],
      5: ["11111", "10000", "11110", "00001", "00001", "11110"],
      6: ["01110", "10000", "11110", "10001", "10001", "01110"],
      7: ["11111", "00001", "00010", "00100", "00100", "00100"],
      8: ["01110", "10001", "01110", "10001", "10001", "01110"],
      9: ["01110", "10001", "10001", "01111", "00001", "01110"],
      " ": ["00000", "00000", "00000", "00000", "00000", "00000"],
      "-": ["00000", "00000", "11111", "00000", "00000", "00000"],
      ":": ["00000", "01100", "00000", "01100", "00000", "00000"],
      "|": ["00100", "00100", "00100", "00100", "00100", "00100"],
      ">": ["10000", "01000", "00100", "01000", "10000", "00000"],
      "<": ["00100", "01000", "10000", "01000", "00100", "00000"],
      "/": ["00001", "00010", "00100", "01000", "10000", "00000"],
      "+": ["00000", "00100", "01110", "00100", "00000", "00000"],
      _: ["00000", "00000", "00000", "00000", "00000", "11111"],
      ".": ["00000", "00000", "00000", "00000", "01100", "01100"],
      "!": ["00100", "00100", "00100", "00000", "00100", "00000"],
      "?": ["01110", "10001", "00110", "00000", "00100", "00000"],
      ",": ["00000", "00000", "00000", "00100", "00100", "01000"],
    };

    let scale = sizeOrScale;
    if (sizeOrScale >= 12) scale = 3;
    else if (sizeOrScale >= 7) scale = 2;
    else scale = 1;

    const str = String(text)
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const charWidth = 5 * scale;
    const charHeight = 6 * scale;
    const spacing = 1 * scale;
    const totalWidth = str.length * (charWidth + spacing);

    let renderX = Math.round(startX);
    if (align === "center") renderX = Math.round(startX - totalWidth / 2);
    else if (align === "right") renderX = Math.round(startX - totalWidth);

    const renderY = Math.round(startY);

    this.ctx.save();

    // 1. PASO 1: Dibujar TODAS las sombras de negro de golpe
    this.ctx.fillStyle = "#000000";
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      const glyph = font[char] || font["?"] || font[" "];
      const curCharX = renderX + i * (charWidth + spacing);

      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === "1") {
            this.ctx.fillRect(
              curCharX + col * scale + 1,
              renderY + row * scale + 1,
              scale,
              scale,
            );
          }
        }
      }
    }

    // 2. PASO 2: Dibujar TODOS los píxeles reales con el color principal de golpe
    this.ctx.fillStyle = color;
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      const glyph = font[char] || font["?"] || font[" "];
      const curCharX = renderX + i * (charWidth + spacing);

      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === "1") {
            this.ctx.fillRect(
              curCharX + col * scale,
              renderY + row * scale,
              scale,
              scale,
            );
          }
        }
      }
    }

    this.ctx.restore();
  }

  // --- TARJETA DEL BESTIARIO REFORMATEADA ---
  drawCard(x, y, width, height, title, stats, loreText) {
    const c = VH.CONFIG.COLORS;
    const ctx = this.ctx;

    // Panel de fondo
    this.drawPanel(x, y, width, height, c.CRIMSON, c.HUD_DARK);

    // Título de la Tarjeta (Escala 1 -> 6px alto para evitar desbordamientos)
    this.drawText(title, x + width / 2, y + 10, c.NEON_YELLOW, 5, "center");

    // Divisor decorativo
    ctx.fillStyle = c.CRIMSON;
    ctx.fillRect(x + 8, y + 18, width - 16, 1);

    // Renderizado de Stats
    let startY = y + 26;
    if (stats && Array.isArray(stats)) {
      stats.forEach((stat) => {
        this.drawText(
          `${stat.label}:`,
          x + 10,
          startY,
          c.STONE_LIGHT,
          5,
          "left",
        );
        this.drawText(`${stat.value}`, x + 58, startY, c.NEON_BLUE, 5, "left");
        startY += 10;
      });
    }

    // Lore / Descripción con soporte multi-línea inteligente
    if (loreText) {
      ctx.fillStyle = c.BLOOD_DARK;
      ctx.fillRect(x + 8, y + height - 26, width - 16, 1);

      // Dividir lore en 2 líneas si sobrepasa el ancho de la tarjeta
      const words = loreText.split(" ");
      let line1 = "";
      let line2 = "";

      for (let word of words) {
        if ((line1 + word).length * 6 < width - 20) {
          line1 += (line1 ? " " : "") + word;
        } else {
          line2 += (line2 ? " " : "") + word;
        }
      }

      this.drawText(line1, x + 10, y + height - 22, c.MIST_PURPLE, 5, "left");
      if (line2) {
        this.drawText(line2, x + 10, y + height - 12, c.MIST_PURPLE, 5, "left");
      }
    }
  }

  drawPanel(x, y, width, height, borderColor = "#6f5520", bgColor = "#6b5382") {
    this.ctx.fillStyle = borderColor;
    this.ctx.fillRect(x, y, width, height);
    this.ctx.fillStyle = bgColor;
    this.ctx.fillRect(x + 1, y + 1, width - 2, height - 2);
  }

  // FONDO ATMOSFÉRICO AVANZADO: EL PATIO EXTERIOR
  drawCourtyardBackdrop(cameraX, frameCount) {
    const c = VH.CONFIG.COLORS;
    const ctx = this.ctx;

    const cam = Math.round(cameraX);
    const w = VH.CONFIG.CANVAS_WIDTH;
    const h = VH.CONFIG.CANVAS_HEIGHT;

    // --------------------------------------------------------------------------
    // Helpers locales
    // --------------------------------------------------------------------------

    const rect = (x, y, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x),
        Math.round(y),
        Math.round(width),
        Math.round(height),
      );
    };

    const polygon = (points, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();

      ctx.moveTo(Math.round(points[0][0]), Math.round(points[0][1]));

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(Math.round(points[i][0]), Math.round(points[i][1]));
      }

      ctx.closePath();
      ctx.fill();
    };

    const circle = (x, y, radius, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    // --------------------------------------------------------------------------
    // 1. CIELO NOCTURNO PROFUNDO
    // --------------------------------------------------------------------------

    // Base absoluta
    rect(0, 0, w, h, c.VOID);

    // Gradiente manual por bandas para mantener compatibilidad retro/pixel art.
    rect(0, 8, w, 16, "#12091e");
    rect(0, 24, w, 16, "#1a0c29");
    rect(0, 40, w, 16, c.NIGHT_PURPLE);
    rect(0, 56, w, 18, "#291039");
    rect(0, 74, w, h - 74, c.DEEP_PURPLE);

    // Bandas atmosféricas extremadamente sutiles.
    rect(0, 90, w, 16, "rgba(65, 35, 78, 0.18)");
    rect(0, 106, w, 20, "rgba(35, 19, 47, 0.20)");

    // --------------------------------------------------------------------------
    // 2. ESTRELLAS / PARTÍCULAS LEJANAS
    // --------------------------------------------------------------------------

    // Patrón determinista para que no aparezcan/desaparezcan aleatoriamente.
    const stars = [
      [9, 13],
      [26, 28],
      [42, 11],
      [58, 19],
      [77, 9],
      [93, 31],
      [108, 16],
      [126, 24],
      [144, 11],
      [163, 20],
      [184, 9],
      [219, 16],
      [239, 28],
      [263, 12],
      [287, 20],
      [308, 8],
      [327, 30],
      [349, 14],
      [371, 22],
      [395, 10],
    ];

    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];

      // Algunas estrellas titilan mínimamente.
      const pulse = (Math.sin(frameCount * 0.025 + i * 1.73) + 1) * 0.5;

      if (pulse > 0.72) {
        rect(star[0], star[1], 1, 1, "#8f7da3");
      }
    }

    // --------------------------------------------------------------------------
    // 3. GRAN LUNA INQUIETA DE OAKHAVEN
    // --------------------------------------------------------------------------

    const moonX = 195;
    const moonY = 30;

    // Halo exterior carmesí.
    circle(moonX, moonY, 25, "rgba(116, 12, 31, 0.10)");

    // Segundo halo.
    circle(moonX, moonY, 21, "rgba(158, 16, 37, 0.16)");

    // Halo cálido interno.
    circle(moonX, moonY, 17, "rgba(255, 231, 102, 0.10)");

    // Luna principal.
    circle(moonX, moonY, 11, "#f2f4ff");

    // Borde frío de la luna.
    rect(moonX - 7, moonY - 10, 14, 1, "#d9dced");

    rect(moonX - 10, moonY - 5, 1, 10, "#d9dced");

    rect(moonX + 9, moonY - 4, 1, 8, "#d9dced");

    // Cráteres principales.
    circle(moonX - 4, moonY - 3, 2, "#aaa5b5");

    circle(moonX + 4, moonY + 3, 2, "#9993a5");

    rect(moonX - 1, moonY + 5, 3, 2, "#b2acbb");

    rect(moonX + 1, moonY - 6, 2, 2, "#c3bfcb");

    rect(moonX - 6, moonY + 2, 2, 2, "#9c97a7");

    // --------------------------------------------------------------------------
    // 4. NUBES QUE ATRAVIESAN LA LUNA
    // --------------------------------------------------------------------------

    const cloudX = ((frameCount * 0.2) % (w + 90)) - 45;

    const cloudY = 23;

    const cloudColor = "rgba(18, 8, 27, 0.78)";

    rect(cloudX, cloudY + 5, 54, 6, cloudColor);
    rect(cloudX + 9, cloudY + 2, 36, 8, cloudColor);
    rect(cloudX + 17, cloudY - 1, 22, 9, cloudColor);
    rect(cloudX + 30, cloudY + 3, 18, 7, cloudColor);

    // Una franja de nube adicional, más transparente.
    rect(cloudX - 18, cloudY + 11, 38, 3, "rgba(24, 12, 34, 0.45)");

    // --------------------------------------------------------------------------
    // 5. PARALLAX 1
    //    CASTILLO / AGUJAS LEJANAS
    // --------------------------------------------------------------------------

    const para1 = Math.floor(cam * 0.15) % 128;

    for (let px = -para1 - 32; px < w + 64; px += 128) {
      const silhouette = "#09050d";
      const silhouette2 = "#0d0712";
      const deepShadow = "#050308";

      // Torre principal.
      rect(px + 10, 38, 19, 89, silhouette);

      // Torre secundaria.
      rect(px + 4, 57, 7, 70, deepShadow);

      // Cuerpo escalonado.
      rect(px + 7, 50, 25, 5, silhouette);

      rect(px + 9, 44, 21, 7, silhouette);

      // Cornisa superior.
      rect(px + 8, 34, 22, 4, silhouette2);

      rect(px + 11, 30, 16, 4, silhouette2);

      // Base de la aguja.
      rect(px + 14, 22, 10, 8, silhouette);

      // Aguja.
      polygon(
        [
          [px + 17, 22],
          [px + 21, 14],
          [px + 25, 22],
        ],
        silhouette,
      );

      // Mini remate de aguja.
      rect(px + 20, 10, 2, 5, deepShadow);

      // Ventanas verticales.
      rect(px + 16, 47, 3, 8, "#180814");

      rect(px + 23, 50, 3, 7, "#180814");

      // Ventanal rojo encendido.
      rect(px + 17, 43, 3, 7, c.CRIMSON);

      rect(px + 18, 43, 1, 7, "#ff334d");

      // Pequeñas ventanas adicionales.
      rect(px + 13, 62, 2, 5, "#25111e");

      rect(px + 23, 70, 2, 5, "#25111e");

      // Contrafuertes.
      polygon(
        [
          [px + 7, 60],
          [px + 10, 57],
          [px + 13, 127],
          [px + 8, 127],
        ],
        silhouette2,
      );

      polygon(
        [
          [px + 29, 60],
          [px + 26, 57],
          [px + 24, 127],
          [px + 29, 127],
        ],
        silhouette2,
      );
    }

    // --------------------------------------------------------------------------
    // 6. PARALLAX 2
    //    PILARES + FAROLES + VERJAS + ÁRBOLES MUERTOS
    // --------------------------------------------------------------------------

    const para2 = Math.floor(cam * 0.4) % 80;

    for (let px = -para2 - 20; px < w + 40; px += 80) {
      // ------------------------------------------------------------------------
      // PILAR GÓTICO
      // ------------------------------------------------------------------------

      const stoneDark = "#11091a";
      const stoneMid = "#1c1025";
      const stoneLight = "#291530";

      // Sombra lateral.
      rect(px + 4, 53, 12, 78, "#0c0611");

      // Cuerpo.
      rect(px + 6, 52, 9, 77, stoneDark);

      // Cara iluminada.
      rect(px + 7, 54, 4, 72, stoneMid);

      // Detalle vertical.
      rect(px + 11, 56, 2, 67, stoneLight);

      // Base.
      rect(px + 3, 126, 15, 5, "#0d0712");

      rect(px + 1, 130, 19, 3, "#09050d");

      // Capitel.
      rect(px + 3, 49, 14, 3, stoneDark);

      rect(px + 1, 47, 18, 2, "#0d0712");

      // Pequeño remate ornamental.
      polygon(
        [
          [px + 2, 47],
          [px + 6, 43],
          [px + 15, 43],
          [px + 18, 47],
        ],
        "#0c0611",
      );

      // ------------------------------------------------------------------------
      // FAROL
      // ------------------------------------------------------------------------

      // Soporte.
      rect(px + 7, 54, 7, 2, "#0b0610");

      rect(px + 8, 55, 5, 2, "#0b0610");

      // Halo.
      circle(px + 10, 62, 7, "rgba(255, 120, 30, 0.05)");

      circle(px + 10, 62, 5, "rgba(255, 174, 43, 0.07)");

      // Cuerpo metálico.
      rect(px + 7, 58, 6, 7, "#0a050d");

      rect(px + 8, 59, 4, 5, "#392019");

      // Vidrio.
      rect(px + 9, 60, 2, 3, c.NEON_ORANGE);

      rect(px + 10, 60, 1, 3, c.NEON_YELLOW);

      // Techo del farol.
      polygon(
        [
          [px + 6, 58],
          [px + 10, 56],
          [px + 14, 58],
        ],
        "#08040b",
      );

      // Pequeña punta.
      rect(px + 9, 55, 2, 2, "#08040b");

      // ------------------------------------------------------------------------
      // VERJA DE HIERRO FORJADO
      // ------------------------------------------------------------------------

      const fenceStart = px + 18;
      const fenceEnd = px + 76;

      // Sombra trasera.
      rect(fenceStart, 66, fenceEnd - fenceStart, 63, "rgba(3, 2, 5, 0.35)");

      for (let ix = fenceStart; ix < fenceEnd; ix += 6) {
        // Barrote principal.
        rect(ix, 66, 2, 63, "#09050d");

        // Highlight lateral apenas visible.
        rect(ix + 1, 67, 1, 60, "#17101b");

        // Punta de lanza.
        polygon(
          [
            [ix - 1, 66],
            [ix + 1, 61],
            [ix + 3, 66],
          ],
          "#08040b",
        );

        // Pequeño anillo decorativo.
        rect(ix - 1, 83, 4, 2, "#100a15");
      }

      // Travesaños.
      rect(fenceStart - 2, 72, 60, 2, "#07040b");

      rect(fenceStart - 2, 92, 60, 2, "#08050c");

      rect(fenceStart - 2, 112, 60, 2, "#08050c");

      // Unión central de hierro.
      for (let ix = fenceStart + 2; ix < fenceEnd - 4; ix += 12) {
        rect(ix, 70, 2, 7, "#110a15");
        rect(ix, 90, 2, 5, "#110a15");
      }

      // ------------------------------------------------------------------------
      // ÁRBOL MUERTO RETORCIDO
      // ------------------------------------------------------------------------

      const treeBaseX = px + 66;

      // Tronco principal irregular.
      polygon(
        [
          [treeBaseX, 126],
          [treeBaseX + 1, 99],
          [treeBaseX - 1, 81],
          [treeBaseX + 2, 65],
          [treeBaseX + 5, 55],
          [treeBaseX + 9, 55],
          [treeBaseX + 8, 71],
          [treeBaseX + 6, 89],
          [treeBaseX + 9, 104],
          [treeBaseX + 8, 126],
        ],
        "#0b0610",
      );

      // Lado iluminado del tronco.
      rect(treeBaseX + 4, 72, 2, 49, "#160b19");

      // Rama izquierda.
      polygon(
        [
          [treeBaseX + 2, 82],
          [treeBaseX - 5, 76],
          [treeBaseX - 13, 72],
          [treeBaseX - 16, 67],
          [treeBaseX - 13, 67],
          [treeBaseX - 7, 70],
          [treeBaseX + 4, 76],
        ],
        "#0b0610",
      );

      // Rama secundaria izquierda.
      polygon(
        [
          [treeBaseX - 5, 77],
          [treeBaseX - 4, 70],
          [treeBaseX - 8, 64],
          [treeBaseX - 6, 64],
          [treeBaseX - 1, 69],
          [treeBaseX + 1, 77],
        ],
        "#0b0610",
      );

      // Rama derecha superior.
      polygon(
        [
          [treeBaseX + 6, 71],
          [treeBaseX + 12, 64],
          [treeBaseX + 17, 60],
          [treeBaseX + 19, 55],
          [treeBaseX + 21, 56],
          [treeBaseX + 20, 62],
          [treeBaseX + 15, 67],
          [treeBaseX + 8, 76],
        ],
        "#0b0610",
      );

      // Rama fina derecha.
      polygon(
        [
          [treeBaseX + 6, 88],
          [treeBaseX + 13, 82],
          [treeBaseX + 20, 79],
          [treeBaseX + 22, 75],
          [treeBaseX + 24, 76],
          [treeBaseX + 22, 82],
          [treeBaseX + 15, 85],
          [treeBaseX + 8, 92],
        ],
        "#0b0610",
      );

      // ------------------------------------------------------------------------
      // PEQUEÑAS ENREDADERAS / RAMAS MUERTAS
      // ------------------------------------------------------------------------

      rect(px + 54, 109, 1, 18, "#130917");

      rect(px + 51, 114, 4, 1, "#130917");

      rect(px + 57, 102, 1, 21, "#130917");
    }

    // --------------------------------------------------------------------------
    // 7. SILUETA DEL SUELO / PATIO
    // --------------------------------------------------------------------------

    // Masa oscura tras la niebla.
    polygon(
      [
        [0, h - 34],
        [18, h - 38],
        [34, h - 35],
        [48, h - 39],
        [66, h - 35],
        [83, h - 40],
        [102, h - 36],
        [121, h - 39],
        [140, h - 35],
        [158, h - 38],
        [177, h - 34],
        [198, h - 37],
        [216, h - 35],
        [238, h - 39],
        [258, h - 35],
        [278, h - 38],
        [298, h - 34],
        [318, h - 37],
        [340, h - 35],
        [360, h - 39],
        [w, h - 34],
        [w, h],
        [0, h],
      ],
      "#100916",
    );

    // Baldosas / piedra del patio.
    const groundY = h - 27;

    for (let gx = -((cam * 0.4) % 24); gx < w + 24; gx += 24) {
      rect(gx, groundY, 22, 1, "#24162b");

      // Juntas verticales irregulares.
      rect(gx + 20, groundY + 1, 1, 5, "#160b1c");
    }

    // Algunas piedras rotas.
    for (let gx = -((cam * 0.65) % 38); gx < w + 38; gx += 38) {
      rect(gx + 4, h - 16, 7, 1, "#21132a");

      rect(gx + 11, h - 11, 4, 1, "#1b101f");
    }

    // --------------------------------------------------------------------------
    // 8. NIEBLA BAJA EN EL SUELO
    // --------------------------------------------------------------------------

    const fogOffset = Math.round(Math.sin(frameCount * 0.05) * 2);

    const fogY = h - 26 + fogOffset;

    // Capa principal.
    rect(0, fogY, w, 18, "rgba(54, 32, 74, 0.22)");

    // Ondas de niebla.
    for (let fx = -20; fx < w + 40; fx += 32) {
      const wave = Math.sin(frameCount * 0.035 + fx * 0.08) * 2;

      rect(fx, fogY + 3 + wave, 24, 4, "rgba(83, 58, 104, 0.12)");

      rect(fx + 8, fogY + 8 + wave * 0.5, 18, 3, "rgba(74, 50, 95, 0.10)");
    }

    // --------------------------------------------------------------------------
    // 9. LLUVIA INCLINADA
    // --------------------------------------------------------------------------

    for (let rx = 0; rx < w; rx += 18) {
      const dropY = (frameCount * 4 + rx * 7) % h;

      const dropX = rx + ((frameCount >> 1) % 3) - Math.floor(dropY * 0.08);

      // Gota principal.
      rect(dropX, dropY, 1, 5, "rgba(100, 232, 255, 0.20)");

      // Pequeño trailing para dar sensación de inclinación.
      if ((rx / 18) % 3 === 0) {
        rect(dropX - 1, dropY + 4, 1, 2, "rgba(100, 232, 255, 0.10)");
      }
    }

    // --------------------------------------------------------------------------
    // 10. DESTELLOS AMBIENTALES MUY SUTILES
    // --------------------------------------------------------------------------

    // Esto no altera la composición original: solamente añade profundidad
    // cromática en la zona inferior del patio.
    const atmosphericPulse = (Math.sin(frameCount * 0.018) + 1) * 0.5;

    if (atmosphericPulse > 0.65) {
      rect(0, h - 30, w, 3, "rgba(92, 65, 112, 0.025)");
    }
  }

  // FONDO ATMOSFÉRICO AVANZADO: EL OSARIO
  drawOssuaryBackdrop(cameraX, frameCount) {
    const c = VH.CONFIG.COLORS;
    const ctx = this.ctx;

    const cam = Math.round(cameraX);
    const w = VH.CONFIG.CANVAS_WIDTH;
    const h = VH.CONFIG.CANVAS_HEIGHT;

    // --------------------------------------------------------------------------
    // HELPERS
    // --------------------------------------------------------------------------

    const rect = (x, y, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x),
        Math.round(y),
        Math.round(width),
        Math.round(height),
      );
    };

    const circle = (x, y, radius, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const polygon = (points, color) => {
      ctx.fillStyle = color;

      ctx.beginPath();

      ctx.moveTo(Math.round(points[0][0]), Math.round(points[0][1]));

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(Math.round(points[i][0]), Math.round(points[i][1]));
      }

      ctx.closePath();
      ctx.fill();
    };

    // --------------------------------------------------------------------------
    // 1. ABISMO DE LA CRIPTA
    // --------------------------------------------------------------------------

    rect(0, 0, w, h, c.VOID);

    // Degradado manual por capas.
    rect(0, 0, w, 14, "#08050c");
    rect(0, 14, w, 14, "#0d0712");
    rect(0, 28, w, 18, "#12091a");
    rect(0, 46, w, 22, "#160b20");
    rect(0, 68, w, h - 68, "#100815");

    // Profundidad vertical de las paredes.
    rect(0, 70, w, h - 70, "rgba(6, 4, 9, 0.28)");

    // --------------------------------------------------------------------------
    // 2. BÓVEDA GÓTICA DEL TECHO
    // --------------------------------------------------------------------------

    // Masa principal del techo.
    rect(0, 0, w, 31, "#130a1b");

    // Segunda capa arqueada.
    rect(0, 18, w, 15, "#0f0816");

    // Nervaduras principales.
    const vaultSpacing = 48;
    const vaultOffset = -((cam * 0.1) % vaultSpacing);

    for (
      let vx = vaultOffset - vaultSpacing;
      vx < w + vaultSpacing;
      vx += vaultSpacing
    ) {
      // Nervadura vertical.
      rect(vx + 9, 0, 4, 19, "#24142c");

      // Highlight de piedra.
      rect(vx + 10, 0, 2, 17, "#301b38");

      // Curva escalonada de la bóveda.
      rect(vx + 3, 16, 17, 4, "#24142c");

      rect(vx, 20, 23, 4, "#1e1128");

      // Piedra central del arco.
      polygon(
        [
          [vx + 6, 15],
          [vx + 11, 10],
          [vx + 17, 15],
          [vx + 17, 19],
          [vx + 6, 19],
        ],
        "#1b0f25",
      );

      // Grieta decorativa.
      rect(vx + 13, 5, 1, 8, "#0a050d");
    }

    // --------------------------------------------------------------------------
    // 3. PIEDRAS INDIVIDUALES DE LA BÓVEDA
    // --------------------------------------------------------------------------

    for (let bx = -8 - ((cam * 0.08) % 32); bx < w + 32; bx += 32) {
      rect(bx, 27, 27, 2, "#1e1127");

      rect(bx + 26, 28, 2, 7, "#0b0610");
    }

    // --------------------------------------------------------------------------
    // 4. ESTALACTITAS
    // --------------------------------------------------------------------------

    for (let st = -10; st < w + 20; st += 28) {
      const height = ((st * 7) % 8) + 8;

      // Base.
      rect(st, 29, 4, 4, "#18101f");

      // Cuerpo.
      polygon(
        [
          [st + 0, 31],
          [st + 4, 31],
          [st + 3, 31 + height],
          [st + 2, 35 + height],
          [st + 1, 31 + height],
        ],
        "#0b0710",
      );

      // Pequeño brillo húmedo.
      if (st % 3 === 0) {
        rect(st + 1, 33, 1, Math.max(2, height - 2), "#21152a");
      }
    }

    // --------------------------------------------------------------------------
    // 5. CAPA PARALLAX 1
    //    GALERÍA FUNERARIA LEJANA
    // --------------------------------------------------------------------------

    const para1 = Math.floor(cam * 0.15) % 112;

    for (let px = -para1 - 40; px < w + 80; px += 112) {
      // ------------------------------------------------------------------------
      // GRAN ARCO LEJANO
      // ------------------------------------------------------------------------

      const deepStone = "#0a050d";
      const farStone = "#100815";

      // Columna izquierda.
      rect(px + 4, 34, 9, 91, deepStone);

      // Columna derecha.
      rect(px + 32, 34, 9, 91, deepStone);

      // Capitel.
      rect(px + 1, 31, 15, 4, deepStone);

      rect(px + 29, 31, 15, 4, deepStone);

      // Arco superior.
      rect(px + 8, 28, 29, 7, deepStone);

      rect(px + 12, 24, 21, 5, farStone);

      polygon(
        [
          [px + 12, 28],
          [px + 16, 20],
          [px + 24, 16],
          [px + 32, 20],
          [px + 36, 28],
        ],
        deepStone,
      );

      // Interior del arco.
      polygon(
        [
          [px + 14, 32],
          [px + 17, 24],
          [px + 24, 21],
          [px + 31, 24],
          [px + 35, 32],
        ],
        "#07040a",
      );

      // Pequeñas criptas laterales.
      rect(px + 43, 57, 9, 54, "#0b0610");

      rect(px + 48, 60, 7, 51, "#0a050d");

      // ------------------------------------------------------------------------
      // CADENA COLGANTE
      // ------------------------------------------------------------------------

      const chainX = px + 63;

      // Cada eslabón está representado como pequeños segmentos alternados.
      for (let cy = 5; cy < 52; cy += 6) {
        const offset = (cy / 6) % 2 === 0 ? 0 : 1;

        rect(chainX + offset, cy, 2, 4, "#272936");

        rect(chainX + offset + 1, cy + 1, 1, 2, "#454757");
      }

      // Peso de cadena.
      rect(chainX, 49, 4, 5, "#191a24");

      rect(chainX + 1, 54, 2, 3, "#0d0e15");

      // ------------------------------------------------------------------------
      // FAROL DISTANTE
      // ------------------------------------------------------------------------

      const lanternX = px + 61;
      const lanternY = 59;

      // Halo muy tenue.
      circle(lanternX + 2, lanternY, 10, "rgba(158, 16, 37, 0.06)");

      // Soporte.
      rect(lanternX, lanternY - 5, 5, 2, "#1d1d28");

      rect(lanternX + 1, lanternY - 3, 3, 8, "#242533");

      // Caja.
      rect(lanternX - 1, lanternY + 4, 7, 7, "#120810");

      rect(lanternX, lanternY + 5, 5, 5, c.BLOOD_DARK);

      rect(lanternX + 1, lanternY + 6, 3, 3, c.CRIMSON);

      // Base.
      rect(lanternX - 2, lanternY + 11, 9, 2, "#0a050d");
    }

    // --------------------------------------------------------------------------
    // 6. CAPA PARALLAX 2
    //    MUROS + NICHOS + HUESOS
    // --------------------------------------------------------------------------

    const para2 = Math.floor(cam * 0.35) % 64;

    for (let px = -para2 - 20; px < w + 60; px += 64) {
      // ------------------------------------------------------------------------
      // NICHO FUNERARIO
      // ------------------------------------------------------------------------

      const nicheX = px + 6;
      const nicheY = 37;
      const nicheW = 24;
      const nicheH = 68;

      // Marco exterior.
      rect(nicheX - 2, nicheY - 2, nicheW + 4, nicheH + 5, "#0b0610");

      // Piedra alrededor.
      rect(nicheX, nicheY, nicheW, nicheH, "#1a0e22");

      // Interior profundo.
      rect(nicheX + 3, nicheY + 4, nicheW - 6, nicheH - 8, "#08050b");

      // Parte superior arqueada.
      polygon(
        [
          [nicheX + 3, nicheY + 9],
          [nicheX + 6, nicheY + 3],
          [nicheX + 12, nicheY],
          [nicheX + 18, nicheY + 3],
          [nicheX + 21, nicheY + 9],
        ],
        "#0b0610",
      );

      // Ladrillos del marco.
      rect(nicheX - 1, nicheY + 14, 2, 9, "#2a1830");

      rect(nicheX + nicheW - 1, nicheY + 27, 2, 10, "#24142c");

      rect(nicheX - 1, nicheY + 46, 2, 8, "#28172f");

      // ------------------------------------------------------------------------
      // PARED ALREDEDOR DEL NICHO
      // ------------------------------------------------------------------------

      rect(px, 104, 59, 20, "#12091a");

      // Grietas de piedra.
      rect(px + 28, 108, 1, 9, "#08050c");

      rect(px + 29, 114, 5, 1, "#08050c");

      rect(px + 47, 111, 1, 7, "#09050d");

      // ------------------------------------------------------------------------
      // CALAVERAS EN EL NICHO
      // ------------------------------------------------------------------------

      const bone = c.SKELETON_BONE || "#d8d0ba";

      const boneShadow = "#8d877c";

      const eye = "#09050d";

      for (let sy = 42; sy < 96; sy += 11) {
        // Tres calaveras por fila.

        const skulls = [nicheX + 4, nicheX + 10, nicheX + 16];

        for (let i = 0; i < skulls.length; i++) {
          const sx = skulls[i];

          // Sombra detrás del cráneo.
          rect(sx, sy + 1, 6, 5, "#1e1620");

          // Cráneo.
          rect(sx + 1, sy, 4, 4, bone);

          rect(sx, sy + 1, 6, 3, bone);

          // Mandíbula.
          rect(sx + 1, sy + 4, 4, 2, boneShadow);

          // Cuencas.
          rect(sx + 1, sy + 1, 1, 1, eye);

          rect(sx + 4, sy + 1, 1, 1, eye);

          // Nariz.
          rect(sx + 2, sy + 3, 2, 1, "#6f6b65");
        }
      }

      // ------------------------------------------------------------------------
      // HUESOS CRUZADOS EN LA PARTE INFERIOR
      // ------------------------------------------------------------------------

      polygon(
        [
          [nicheX + 2, 96],
          [nicheX + 18, 101],
          [nicheX + 20, 99],
          [nicheX + 4, 94],
        ],
        boneShadow,
      );

      polygon(
        [
          [nicheX + 4, 99],
          [nicheX + 19, 94],
          [nicheX + 20, 97],
          [nicheX + 6, 102],
        ],
        bone,
      );

      // ------------------------------------------------------------------------
      // ANTORCHA
      // ------------------------------------------------------------------------

      const torchX = px + 42;
      const torchY = 53;

      const flick = Math.sin(frameCount * 0.22 + px * 0.17) * 2;

      const flick2 = Math.sin(frameCount * 0.41 + px * 0.07);

      // Halo exterior.
      circle(torchX + 2, torchY + 1, 17 + flick, "rgba(255, 100, 20, 0.035)");

      circle(
        torchX + 2,
        torchY + 1,
        11 + flick * 0.5,
        "rgba(255, 148, 30, 0.055)",
      );

      // Soporte metálico.
      rect(torchX - 1, torchY + 6, 7, 3, "#4b4e5b");

      rect(torchX + 1, torchY + 9, 3, 6, "#2b2d38");

      rect(torchX, torchY + 14, 5, 2, "#1b1c25");

      // Recipiente del fuego.
      rect(torchX - 1, torchY + 3, 7, 5, "#17131a");

      rect(torchX, torchY + 4, 5, 3, "#4f2117");

      // Llama exterior.
      polygon(
        [
          [torchX, torchY + 4],
          [torchX + 1, torchY - 1 + flick],
          [torchX + 3, torchY - 4 + flick2],
          [torchX + 5, torchY + 1],
          [torchX + 4, torchY + 5],
          [torchX + 1, torchY + 5],
        ],
        c.NEON_ORANGE,
      );

      // Núcleo amarillo.
      polygon(
        [
          [torchX + 1, torchY + 4],
          [torchX + 2, torchY],
          [torchX + 3, torchY - 2 + flick * 0.3],
          [torchX + 4, torchY + 3],
          [torchX + 3, torchY + 5],
        ],
        c.NEON_YELLOW,
      );

      // Punto blanco de temperatura máxima.
      rect(torchX + 2, torchY + 1, 2, 3, "#fff6d2");
    }

    // --------------------------------------------------------------------------
    // 7. COLUMNAS FUNERARIAS EN PRIMER PLANO
    // --------------------------------------------------------------------------

    const foregroundOffset = -((cam * 0.55) % 96);

    for (let fx = foregroundOffset - 96; fx < w + 96; fx += 96) {
      // Columna.
      rect(fx + 4, 69, 8, 54, "#0c0611");

      rect(fx + 6, 72, 3, 48, "#201129");

      // Base.
      rect(fx + 1, 119, 14, 5, "#09050d");

      rect(fx, 124, 17, 3, "#07040a");

      // Capitel.
      rect(fx + 1, 65, 14, 4, "#0a050d");

      polygon(
        [
          [fx + 2, 65],
          [fx + 8, 60],
          [fx + 14, 65],
        ],
        "#0c0611",
      );

      // Crucecita / símbolo funerario.
      rect(fx + 6, 74, 3, 9, "#140b19");

      rect(fx + 4, 77, 7, 3, "#140b19");
    }

    // --------------------------------------------------------------------------
    // 8. SUELO DE CATACUMBA
    // --------------------------------------------------------------------------

    const floorY = h - 28;

    // Masa principal.
    rect(0, floorY, w, h - floorY, "#100816");

    // Filas de piedra.
    const floorOffset = -((cam * 0.45) % 30);

    for (let fx = floorOffset - 30; fx < w + 30; fx += 30) {
      rect(fx, floorY + 2, 27, 2, "#24152b");

      rect(fx + 26, floorY + 4, 2, 7, "#0b0610");

      rect(fx + 8, floorY + 11, 15, 1, "#1d1124");
    }

    // Piedras desplazadas / rotas.
    for (let sx = -20 - ((cam * 0.65) % 38); sx < w + 40; sx += 38) {
      rect(sx + 5, h - 10, 9, 2, "#211329");

      rect(sx + 17, h - 17, 5, 1, "#28172f");
    }

    // --------------------------------------------------------------------------
    // 9. HUESOS ABANDONADOS EN EL SUELO
    // --------------------------------------------------------------------------

    const groundBone = c.SKELETON_BONE || "#d8d0ba";

    const boneGroundOffset = -((cam * 0.8) % 54);

    for (let bx = boneGroundOffset - 54; bx < w + 54; bx += 54) {
      // Fémur.
      polygon(
        [
          [bx + 5, h - 8],
          [bx + 22, h - 14],
          [bx + 24, h - 12],
          [bx + 7, h - 6],
        ],
        groundBone,
      );

      // Articulaciones.
      circle(bx + 5, h - 8, 2, groundBone);

      circle(bx + 23, h - 13, 2, groundBone);

      // Costilla pequeña.
      rect(bx + 29, h - 10, 1, 6, "#8f887d");

      rect(bx + 31, h - 9, 6, 1, "#8f887d");
    }

    // --------------------------------------------------------------------------
    // 10. MIASMA CARMESÍ RASANTE
    // --------------------------------------------------------------------------

    const mistY = h - 29 + Math.round(Math.sin(frameCount * 0.04) * 3);

    // Masa principal.
    rect(0, mistY, w, 24, "rgba(75, 7, 18, 0.28)");

    // Capas ondulantes.
    for (let mx = -30; mx < w + 50; mx += 34) {
      const wave = Math.sin(frameCount * 0.035 + mx * 0.09) * 2;

      rect(mx, mistY + 3 + wave, 27, 4, "rgba(115, 18, 36, 0.10)");

      rect(mx + 9, mistY + 8 + wave * 0.5, 21, 3, "rgba(98, 13, 31, 0.08)");
    }

    // --------------------------------------------------------------------------
    // 11. GOTAS DE SANGRE / HUMEDAD
    // --------------------------------------------------------------------------

    for (let dx = 15; dx < w + 30; dx += 35) {
      const dropY = (frameCount * 2 + dx * 11) % (h - 20);

      // Gota.
      rect(dx, dropY, 1, 3, "rgba(158, 16, 37, 0.68)");

      // Pequeño brillo.
      if ((dx / 35) % 2 === 0) {
        rect(dx, dropY, 1, 1, "rgba(255, 72, 92, 0.30)");
      }
    }

    // --------------------------------------------------------------------------
    // 12. GOTERAS EN LAS ESTALACTITAS
    // --------------------------------------------------------------------------

    for (let gx = 21; gx < w; gx += 56) {
      const dripY = 32 + ((frameCount * 1.35 + gx * 9) % (h - 55));

      // Evita que toda gota parezca idéntica.
      if ((gx / 56) % 3 !== 0) {
        rect(gx, dripY, 1, 2, "rgba(105, 139, 150, 0.30)");
      }
    }

    // --------------------------------------------------------------------------
    // 13. POLVO / PARTÍCULAS DE AIRE
    // --------------------------------------------------------------------------

    const dust = [
      [11, 54],
      [39, 77],
      [72, 42],
      [98, 89],
      [126, 61],
      [157, 47],
      [188, 83],
      [221, 54],
      [247, 94],
      [278, 69],
      [312, 48],
      [341, 85],
      [371, 57],
    ];

    for (let i = 0; i < dust.length; i++) {
      const particle = dust[i];

      const px = particle[0] + Math.sin(frameCount * 0.012 + i * 1.4) * 3;

      const py = particle[1] + Math.cos(frameCount * 0.014 + i * 1.8) * 2;

      const alpha = 0.07 + (Math.sin(frameCount * 0.025 + i) + 1) * 0.025;

      rect(px, py, 1, 1, `rgba(180, 153, 171, ${alpha})`);
    }

    // --------------------------------------------------------------------------
    // 14. VIÑETA INFERIOR
    // --------------------------------------------------------------------------

    rect(0, h - 5, w, 5, "rgba(3, 2, 5, 0.38)");
  }

  // FONDO ATMOSFÉRICO AVANZADO: LA AGUJA MALDITA
  drawSpireBackdrop(cameraX, frameCount) {
    const c = VH.CONFIG.COLORS;
    const ctx = this.ctx;

    const cam = Math.round(cameraX);
    const w = VH.CONFIG.CANVAS_WIDTH;
    const h = VH.CONFIG.CANVAS_HEIGHT;

    // --------------------------------------------------------------------------
    // HELPERS
    // --------------------------------------------------------------------------

    const rect = (x, y, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x),
        Math.round(y),
        Math.round(width),
        Math.round(height),
      );
    };

    const circle = (x, y, radius, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const polygon = (points, color) => {
      if (points.length < 3) {
        return;
      }

      ctx.fillStyle = color;
      ctx.beginPath();

      ctx.moveTo(Math.round(points[0][0]), Math.round(points[0][1]));

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(Math.round(points[i][0]), Math.round(points[i][1]));
      }

      ctx.closePath();
      ctx.fill();
    };

    // ==========================================================================
    // 1. ABISMO DEL SALÓN
    // ==========================================================================

    rect(0, 0, w, h, c.VOID);

    // Capas verticales de atmósfera.
    rect(0, 0, w, 12, "#08040c");

    rect(0, 12, w, 15, "#0d0612");

    rect(0, 27, w, 19, "#160918");

    rect(0, 46, w, 22, "#1d0b20");

    rect(0, 68, w, h - 68, "#100712");

    // Velo cromático carmesí muy sutil.
    rect(0, 35, w, 48, "rgba(92, 8, 26, 0.08)");

    // ==========================================================================
    // 2. ECLIPSE DE SANGRE
    // ==========================================================================

    const eclipseX = 128;
    const eclipseY = 34;

    const pulse = Math.sin(frameCount * 0.08) * 2;

    // Halo exterior.
    circle(eclipseX, eclipseY, 31 + pulse, "rgba(255, 82, 16, 0.05)");

    circle(eclipseX, eclipseY, 27 + pulse, "rgba(255, 122, 24, 0.12)");

    // Corona incandescente.
    circle(eclipseX, eclipseY, 22 + pulse, "rgba(255, 122, 24, 0.22)");

    circle(eclipseX, eclipseY, 18 + pulse, "rgba(158, 16, 37, 0.34)");

    // Disco exterior.
    circle(eclipseX, eclipseY, 14, c.NEON_ORANGE);

    // Disco abisal.
    circle(eclipseX - 1, eclipseY - 1, 12, c.VOID);

    // Pequeño borde rojo alrededor del vacío.
    circle(eclipseX, eclipseY, 12, "rgba(158, 16, 37, 0.30)");

    circle(eclipseX - 1, eclipseY - 1, 10, c.VOID);

    // Destello solar lateral.
    rect(eclipseX + 11, eclipseY - 2, 2, 5, "rgba(255, 231, 102, 0.45)");

    // ==========================================================================
    // 3. ARCOS GÓTICOS Y BÓVEDA MONUMENTAL
    // ==========================================================================

    const vaultSpacing = 96;

    const vaultOffset = -((cam * 0.08) % vaultSpacing);

    for (
      let vx = vaultOffset - vaultSpacing;
      vx < w + vaultSpacing;
      vx += vaultSpacing
    ) {
      // Columna estructural lejana.
      rect(vx + 25, 0, 9, 121, "#120a17");

      // Cara iluminada.
      rect(vx + 26, 0, 2, 117, "#23142a");

      // Contrafuerte.
      polygon(
        [
          [vx + 21, 106],
          [vx + 26, 76],
          [vx + 33, 105],
        ],
        "#0b0610",
      );

      // Gran arco ojival.
      polygon(
        [
          [vx + 34, 44],
          [vx + 39, 27],
          [vx + 48, 14],
          [vx + 58, 7],
          [vx + 68, 14],
          [vx + 77, 27],
          [vx + 82, 44],
          [vx + 77, 44],
          [vx + 70, 29],
          [vx + 58, 18],
          [vx + 47, 29],
          [vx + 40, 44],
        ],
        "#0b0610",
      );

      // Nervadura interior.
      polygon(
        [
          [vx + 47, 37],
          [vx + 53, 24],
          [vx + 58, 18],
          [vx + 64, 24],
          [vx + 70, 37],
          [vx + 66, 37],
          [vx + 58, 23],
          [vx + 51, 37],
        ],
        "#18101f",
      );

      // Pequeños bloques de piedra.
      rect(vx + 36, 44, 12, 3, "#21132a");

      rect(vx + 67, 44, 12, 3, "#21132a");
    }

    // ==========================================================================
    // 4. PARALLAX 1 — VITRALES OJIVALES
    // ==========================================================================

    const para1 = Math.floor(cam * 0.15) % 120;

    for (let px = -para1 - 30; px < w + 70; px += 120) {
      const frameDark = "#09050d";
      const frameMid = "#1a0e21";

      // Marco monumental.
      rect(px + 9, 10, 43, 102, frameDark);

      rect(px + 12, 13, 37, 96, frameMid);

      // Forma de ojiva.
      polygon(
        [
          [px + 13, 20],
          [px + 17, 14],
          [px + 24, 9],
          [px + 31, 14],
          [px + 38, 9],
          [px + 45, 14],
          [px + 49, 20],
          [px + 49, 105],
          [px + 13, 105],
        ],
        "#09050d",
      );

      // Vidriera carmesí izquierda.
      rect(px + 15, 22, 11, 81, "rgba(158, 16, 37, 0.42)");

      // Azul espectral.
      rect(px + 27, 23, 7, 78, "rgba(100, 232, 255, 0.27)");

      // Dorado central.
      rect(px + 35, 18, 5, 86, "rgba(255, 231, 102, 0.30)");

      // Carmesí derecho.
      rect(px + 41, 22, 7, 81, "rgba(158, 16, 37, 0.36)");

      // ------------------------------------------------------------------------
      // ROSA / ROSETA
      // ------------------------------------------------------------------------

      circle(px + 31, 30, 8, "rgba(20, 8, 27, 0.90)");

      circle(px + 31, 30, 6, "rgba(158, 16, 37, 0.35)");

      // Pétalos geométricos.
      polygon(
        [
          [px + 31, 22],
          [px + 33, 28],
          [px + 31, 30],
          [px + 29, 28],
        ],
        "rgba(100, 232, 255, 0.40)",
      );

      polygon(
        [
          [px + 39, 30],
          [px + 33, 32],
          [px + 31, 30],
          [px + 33, 28],
        ],
        "rgba(255, 231, 102, 0.42)",
      );

      polygon(
        [
          [px + 31, 38],
          [px + 29, 32],
          [px + 31, 30],
          [px + 33, 32],
        ],
        "rgba(158, 16, 37, 0.40)",
      );

      polygon(
        [
          [px + 23, 30],
          [px + 29, 28],
          [px + 31, 30],
          [px + 29, 32],
        ],
        "rgba(100, 232, 255, 0.35)",
      );

      // ------------------------------------------------------------------------
      // ENREJADO DE PLOMO
      // ------------------------------------------------------------------------

      rect(px + 30, 12, 2, 94, "#0a050d");

      rect(px + 13, 31, 37, 2, "#0a050d");

      rect(px + 13, 52, 37, 2, "#0a050d");

      rect(px + 13, 76, 37, 2, "#0a050d");

      rect(px + 13, 98, 37, 2, "#0a050d");

      // ------------------------------------------------------------------------
      // PEQUEÑOS REFLEJOS DE VIDRIO
      // ------------------------------------------------------------------------

      rect(px + 17, 24, 1, 18, "rgba(255, 231, 102, 0.18)");

      rect(px + 43, 26, 1, 15, "rgba(255, 100, 110, 0.15)");
    }

    // ==========================================================================
    // 5. EL TRONO DE LORD MALAKOR
    //    SILUETA CENTRAL LEJANA
    // ==========================================================================

    const throneParallax = Math.floor(cam * 0.07);

    const throneX = Math.round(w * 0.52 - throneParallax * 0.15);

    const throneBaseY = h - 28;

    // Halo infernal detrás del trono.
    circle(throneX, throneBaseY - 51, 35, "rgba(158, 16, 37, 0.035)");

    circle(throneX, throneBaseY - 51, 23, "rgba(255, 60, 40, 0.045)");

    // Espaldar monstruoso.
    polygon(
      [
        [throneX - 21, throneBaseY - 2],
        [throneX - 18, throneBaseY - 47],
        [throneX - 12, throneBaseY - 65],
        [throneX - 6, throneBaseY - 53],
        [throneX, throneBaseY - 73],
        [throneX + 6, throneBaseY - 53],
        [throneX + 12, throneBaseY - 65],
        [throneX + 18, throneBaseY - 47],
        [throneX + 21, throneBaseY - 2],
      ],
      "#08040b",
    );

    // Centro del respaldo.
    rect(throneX - 10, throneBaseY - 46, 20, 42, "#100610");

    // Gemas / ojos rojos.
    rect(throneX - 7, throneBaseY - 40, 3, 3, c.CRIMSON);

    rect(throneX + 4, throneBaseY - 40, 3, 3, c.CRIMSON);

    // Asiento.
    rect(throneX - 18, throneBaseY - 7, 36, 7, "#0a050d");

    rect(throneX - 15, throneBaseY - 10, 30, 4, "#180811");

    // Brazos del trono.
    polygon(
      [
        [throneX - 19, throneBaseY - 5],
        [throneX - 24, throneBaseY - 13],
        [throneX - 20, throneBaseY - 18],
        [throneX - 15, throneBaseY - 8],
      ],
      "#08040b",
    );

    polygon(
      [
        [throneX + 19, throneBaseY - 5],
        [throneX + 24, throneBaseY - 13],
        [throneX + 20, throneBaseY - 18],
        [throneX + 15, throneBaseY - 8],
      ],
      "#08040b",
    );

    // Escalones.
    rect(throneX - 17, throneBaseY, 34, 4, "#09050d");

    rect(throneX - 23, throneBaseY + 4, 46, 4, "#07040a");

    // Grietas rojas desde el trono.
    rect(throneX - 2, throneBaseY + 8, 2, 10, "rgba(158, 16, 37, 0.28)");

    rect(throneX + 4, throneBaseY + 8, 1, 7, "rgba(158, 16, 37, 0.22)");

    // ==========================================================================
    // 6. PARALLAX 2 — COLUMNAS MONUMENTALES
    // ==========================================================================

    const para2 = Math.floor(cam * 0.35) % 70;

    for (let px = -para2 - 24; px < w + 50; px += 70) {
      // ------------------------------------------------------------------------
      // COLUMNA
      // ------------------------------------------------------------------------

      rect(px + 4, 7, 13, 123, "#100915");

      rect(px + 6, 11, 4, 115, "#21122a");

      rect(px + 7, 13, 2, 108, "#30203a");

      // Base.
      rect(px + 1, 124, 19, 5, "#09050d");

      rect(px - 1, 129, 23, 3, "#07040a");

      // Capitel monumental.
      polygon(
        [
          [px + 1, 8],
          [px + 6, 3],
          [px + 15, 3],
          [px + 20, 8],
        ],
        "#0a050d",
      );

      rect(px, 9, 21, 3, "#120a18");

      // Contrafuerte lateral.
      polygon(
        [
          [px + 16, 112],
          [px + 21, 79],
          [px + 24, 115],
          [px + 19, 125],
        ],
        "#0a050d",
      );

      // Grietas en piedra.
      rect(px + 12, 43, 1, 15, "#0d0711");

      rect(px + 13, 58, 4, 1, "#0d0711");

      rect(px + 8, 88, 1, 11, "#120a18");

      // ------------------------------------------------------------------------
      // ESTANDARTE REAL
      // ------------------------------------------------------------------------

      const bannerX = px + 24;

      rect(bannerX, 26, 18, 66, "#190810");

      rect(bannerX + 2, 28, 14, 60, c.BLOOD_DARK);

      // Borde lateral.
      rect(bannerX + 2, 29, 2, 58, "#7a1227");

      rect(bannerX + 14, 29, 2, 58, "#4a0d1a");

      // Emblema de Malakor.
      polygon(
        [
          [bannerX + 9, 40],
          [bannerX + 12, 47],
          [bannerX + 15, 49],
          [bannerX + 12, 52],
          [bannerX + 11, 61],
          [bannerX + 9, 66],
          [bannerX + 7, 61],
          [bannerX + 6, 52],
          [bannerX + 3, 49],
          [bannerX + 6, 47],
        ],
        "#250b14",
      );

      // Centro del símbolo.
      rect(bannerX + 8, 46, 3, 18, "rgba(255, 231, 102, 0.24)");

      // Puntas del estandarte.
      polygon(
        [
          [bannerX, 88],
          [bannerX + 4, 94],
          [bannerX + 9, 89],
          [bannerX + 13, 94],
          [bannerX + 18, 88],
        ],
        "#280b14",
      );

      // Flecos.
      rect(bannerX + 1, 88, 17, 2, c.GOLD_DARK || "#8c6823");

      // ------------------------------------------------------------------------
      // BRASERO ESPECTRAL
      // ------------------------------------------------------------------------

      const brazX = px + 48;
      const brazY = 71;

      // Halo exterior.
      const firePulse = Math.sin(frameCount * 0.3 + px * 0.08) * 2;

      circle(
        brazX + 4,
        brazY + 1,
        16 + firePulse,
        "rgba(100, 232, 255, 0.035)",
      );

      circle(
        brazX + 4,
        brazY + 1,
        11 + firePulse * 0.5,
        "rgba(100, 232, 255, 0.055)",
      );

      // Trípode.
      rect(brazX, brazY + 8, 9, 3, c.ARMOR_STEEL || "#606278");

      rect(brazX + 1, brazY + 11, 2, 10, "#333642");

      rect(brazX + 6, brazY + 11, 2, 10, "#333642");

      // Copa.
      rect(brazX - 1, brazY + 4, 11, 5, "#161823");

      rect(brazX + 1, brazY + 5, 7, 3, "#252938");

      // Fuego azul.
      polygon(
        [
          [brazX + 1, brazY + 6],
          [brazX + 1, brazY + 2 + firePulse],
          [brazX + 4, brazY - 3],
          [brazX + 6, brazY + 1 + firePulse * 0.4],
          [brazX + 8, brazY + 4],
          [brazX + 7, brazY + 7],
          [brazX + 3, brazY + 7],
        ],
        c.NEON_BLUE,
      );

      // Núcleo blanco.
      rect(brazX + 3, brazY, 2, 6, "#ffffff");

      // Núcleo azul claro.
      rect(brazX + 2, brazY + 2, 4, 3, "rgba(185, 248, 255, 0.90)");
    }

    // ==========================================================================
    // 7. CADENAS GIGANTES DEL SALÓN
    // ==========================================================================

    const chainOffset = -((cam * 0.45) % 86);

    for (let cx = chainOffset - 86; cx < w + 86; cx += 86) {
      const chainX = cx + 58;

      // Eslabones largos.
      for (let cy = 0; cy < 71; cy += 7) {
        const side = (cy / 7) % 2 === 0 ? 0 : 1;

        rect(chainX + side, cy, 3, 5, "#171925");

        rect(chainX + side + 1, cy + 1, 1, 3, "#454858");
      }

      // Gancho.
      polygon(
        [
          [chainX - 1, 68],
          [chainX + 2, 75],
          [chainX + 5, 68],
          [chainX + 7, 68],
          [chainX + 3, 80],
          [chainX, 80],
          [chainX - 3, 68],
        ],
        "#0b0710",
      );
    }

    // ==========================================================================
    // 8. GRIETAS INFERNALES EN LOS MUROS
    // ==========================================================================

    const crackOffset = -((cam * 0.3) % 150);

    for (let cr = crackOffset - 150; cr < w + 150; cr += 150) {
      // Grieta principal.
      rect(cr + 38, 63, 1, 16, "rgba(6, 3, 9, 0.80)");

      rect(cr + 39, 78, 7, 1, "rgba(6, 3, 9, 0.80)");

      rect(cr + 45, 79, 1, 12, "rgba(6, 3, 9, 0.70)");

      rect(cr + 46, 90, 9, 1, "rgba(6, 3, 9, 0.70)");

      // Brillo infernal en profundidad.
      rect(cr + 39, 80, 2, 1, "rgba(158, 16, 37, 0.18)");
    }

    // ==========================================================================
    // 9. SÍMBOLOS RÚNICOS DEL SUELO
    // ==========================================================================

    const runeOffset = -((cam * 0.65) % 76);

    for (let rx = runeOffset - 76; rx < w + 76; rx += 76) {
      const runeY = h - 16;

      // Círculo exterior.
      ctx.strokeStyle = "rgba(158, 16, 37, 0.18)";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.arc(rx + 28, runeY, 7, 0, Math.PI * 2);
      ctx.stroke();

      // Cruz central.
      rect(rx + 27, runeY - 5, 2, 10, "rgba(158, 16, 37, 0.16)");

      rect(rx + 23, runeY - 1, 10, 2, "rgba(158, 16, 37, 0.16)");

      // Runa diagonal.
      polygon(
        [
          [rx + 24, runeY + 4],
          [rx + 28, runeY + 1],
          [rx + 32, runeY + 4],
        ],
        "rgba(255, 122, 24, 0.10)",
      );
    }

    // ==========================================================================
    // 10. PISO DEL SALÓN DEL TRONO
    // ==========================================================================

    const floorY = h - 29;

    rect(0, floorY, w, h - floorY, "#0b0610");

    // Losas grandes.
    const floorOffset = -((cam * 0.45) % 42);

    for (let fx = floorOffset - 42; fx < w + 42; fx += 42) {
      rect(fx, floorY + 1, 37, 2, "#26152c");

      rect(fx + 36, floorY + 3, 2, 13, "#0a050d");

      // Grietas horizontales.
      rect(fx + 7, h - 12, 17, 1, "#1a0d20");

      rect(fx + 26, h - 18, 8, 1, "#1c1024");
    }

    // ==========================================================================
    // 11. BRAZAS INFERNALES EN EL SUELO
    // ==========================================================================

    for (let fx = floorOffset; fx < w + 42; fx += 42) {
      const ember = Math.sin(frameCount * 0.13 + fx);

      if (ember > 0.2) {
        rect(fx + 12, h - 8, 1, 2, "rgba(255, 82, 25, 0.45)");
      }

      if (ember > 0.7) {
        rect(fx + 14, h - 11, 1, 1, "rgba(255, 231, 102, 0.40)");
      }
    }

    // ==========================================================================
    // 12. PARTÍCULAS MÁGICAS
    // ==========================================================================

    for (let px = 8; px < w + 10; px += 28) {
      const pY = h - ((frameCount * 2 + px * 5) % h);

      const pX = px + Math.sin(frameCount * 0.1 + px) * 4;

      const particleColor = px % 2 === 0 ? c.NEON_BLUE : c.NEON_ORANGE;

      rect(pX, pY, 1, 2, particleColor);

      // Segunda partícula ocasional.
      if (px % 56 === 0) {
        rect(pX + 2, pY + 5, 1, 1, particleColor);
      }
    }

    // ==========================================================================
    // 13. CENIZAS / MOTAS EN SUSPENSIÓN
    // ==========================================================================

    const ash = [
      [12, 51],
      [32, 76],
      [58, 48],
      [83, 90],
      [109, 57],
      [144, 67],
      [174, 45],
      [202, 88],
      [232, 60],
      [260, 82],
      [291, 47],
      [321, 72],
      [349, 54],
      [374, 91],
    ];

    for (let i = 0; i < ash.length; i++) {
      const particle = ash[i];

      const ax = particle[0] + Math.sin(frameCount * 0.012 + i * 1.5) * 3;

      const ay = particle[1] + Math.cos(frameCount * 0.017 + i * 1.2) * 2;

      const alpha = 0.06 + (Math.sin(frameCount * 0.025 + i) + 1) * 0.025;

      rect(ax, ay, 1, 1, `rgba(190, 170, 180, ${alpha})`);
    }

    // ==========================================================================
    // 14. NIEBLA INFERNAL BAJA
    // ==========================================================================

    const mistY = h - 25 + Math.round(Math.sin(frameCount * 0.045) * 2);

    rect(0, mistY, w, 20, "rgba(74, 5, 18, 0.18)");

    for (let mx = -30; mx < w + 40; mx += 36) {
      const wave = Math.sin(frameCount * 0.035 + mx * 0.08) * 2;

      rect(mx, mistY + 3 + wave, 29, 4, "rgba(126, 20, 38, 0.07)");

      rect(mx + 8, mistY + 9 + wave * 0.5, 21, 3, "rgba(158, 16, 37, 0.06)");
    }

    // ==========================================================================
    // 15. GOTA DE SANGRE / LAVA
    // ==========================================================================

    for (let dx = 17; dx < w + 20; dx += 41) {
      const dropY = (frameCount * 2.3 + dx * 13) % (h - 26);

      rect(dx, dropY, 1, 3, "rgba(158, 16, 37, 0.42)");

      if (dx % 82 === 17) {
        rect(dx, dropY + 3, 1, 1, "rgba(255, 82, 52, 0.22)");
      }
    }

    // ==========================================================================
    // 16. DESTELLO FINAL DEL ECLIPSE
    // ==========================================================================

    const eclipseBreath = (Math.sin(frameCount * 0.04) + 1) * 0.5;

    if (eclipseBreath > 0.75) {
      rect(0, 0, w, h, "rgba(158, 16, 37, 0.018)");
    }

    // ==========================================================================
    // 17. VIÑETA INFERIOR
    // ==========================================================================

    rect(0, h - 6, w, 6, "rgba(2, 1, 4, 0.45)");
  }
};
