window.VH = window.VH || {};

VH.Level = class {
  constructor(stageConfig) {
    this.stageId = stageConfig.id;
    this.name = stageConfig.name || "Nivel";
    this.bgColor = stageConfig.bgColor || VH.CONFIG.COLORS.BACKGROUND;
    this.tileSize = VH.CONFIG.TILE_SIZE;

    // Clonar mapa y plataformas para no mutar la configuración estática
    this.map = stageConfig.map || [];
    this.height = this.map.length;
    this.width = this.map[0] ? this.map[0].length : 0;
    this.movingPlatforms = stageConfig.movingPlatforms
      ? JSON.parse(JSON.stringify(stageConfig.movingPlatforms))
      : [];

    this.doorPos = { x: 0, y: 0 };
    this.isDoorLocked = true; // Inicia bloqueada mientras existan enemigos

    this.findDoor();
  }

  findDoor() {
    for (let r = 0; r < this.height; r++) {
      for (let c = 0; c < this.width; c++) {
        if (this.map[r][c] === 3) {
          this.doorPos = { x: c * this.tileSize, y: r * this.tileSize };
        }
      }
    }
  }

  update(activeEnemyCount) {
    // La puerta permanece SELLADA mientras existan enemigos o un jefe en la sala
    this.isDoorLocked = activeEnemyCount > 0;

    // Actualización de plataformas móviles
    this.movingPlatforms.forEach((p) => {
      if (p.minX !== undefined && p.maxX !== undefined) {
        p.x += p.speed * p.dir;
        if (p.x >= p.maxX || p.x <= p.minX) p.dir *= -1;
      } else if (p.startY !== undefined && p.endY !== undefined) {
        p.y += p.speed * p.dir;
        if (p.y >= p.endY || p.y <= p.startY) p.dir *= -1;
      }
    });
  }

  getTile(col, row) {
    if (row < 0 || row >= this.height || col < 0 || col >= this.width) return 1;
    return this.map[row][col];
  }

  isSolid(col, row) {
    const tile = this.getTile(col, row);
    if (tile === 1) return true; // Bloque sólido
    if (tile === 3 && this.isDoorLocked) return true; // La puerta es sólida mientras esté bloqueada
    return false;
  }

  draw(renderer) {
    const c = VH.CONFIG.COLORS;
    const ctx = renderer.ctx;

    // 1. Renderizar Matriz de Tiles mediante el Renderer
    for (let r = 0; r < this.height; r++) {
      for (let cCol = 0; cCol < this.width; cCol++) {
        const tile = this.map[r][cCol];
        const tileX = cCol * this.tileSize;
        const tileY = r * this.tileSize;

        if (tile === 1 || tile === 2) {
          // Delega el dibujo detallado con argamasa, desgastes y musgo al Renderer
          renderer.drawTile(tile, tileX, tileY, this.tileSize, this.stageId);
        } else if (tile === 3) {
          // PUERTA ARCO GÓTICO (Sellada vs Desbloqueada)
          if (this.isDoorLocked) {
            // Marco de piedra oscura
            ctx.fillStyle = c.STONE_SHADOW;
            ctx.fillRect(tileX, tileY, this.tileSize, this.tileSize);
            ctx.fillStyle = c.BRICK_DARK;
            ctx.fillRect(
              tileX + 1,
              tileY + 1,
              this.tileSize - 2,
              this.tileSize - 1,
            );

            // Interior sellado con sangre carmesí
            ctx.fillStyle = c.BLOOD_DARK;
            ctx.fillRect(
              tileX + 3,
              tileY + 2,
              this.tileSize - 6,
              this.tileSize - 2,
            );

            // Barrotes de hierro pesados
            ctx.fillStyle = "#0c0711";
            ctx.fillRect(tileX + 5, tileY + 2, 1, this.tileSize - 2);
            ctx.fillRect(tileX + 8, tileY + 2, 1, this.tileSize - 2);
            ctx.fillRect(tileX + 11, tileY + 2, 1, this.tileSize - 2);

            // Candado / Sello Mágico Resplandeciente
            ctx.fillStyle = c.CRIMSON;
            ctx.fillRect(tileX + 5, tileY + 6, 6, 6);
            ctx.fillStyle = c.NEON_YELLOW;
            ctx.fillRect(tileX + 7, tileY + 8, 2, 2);
          } else {
            // PUERTA DESBLOQUEADA / ABIERTA (Resplandor de Portal Azul Neón)
            ctx.fillStyle = c.MIST_PURPLE;
            ctx.fillRect(tileX + 2, tileY, this.tileSize - 4, this.tileSize);
            ctx.fillStyle = c.NEON_BLUE;
            ctx.fillRect(
              tileX + 4,
              tileY + 2,
              this.tileSize - 8,
              this.tileSize - 2,
            );
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(
              tileX + 6,
              tileY + 4,
              this.tileSize - 12,
              this.tileSize - 6,
            );
          }
        }
      }
    }

    // 2. Renderizar Plataformas Móviles con el estilo de madera y herrajes
    this.movingPlatforms.forEach((p) => {
      renderer.drawTile(2, p.x, p.y, p.width, this.stageId);
    });
  }
};
