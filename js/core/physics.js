window.VH = window.VH || {};

VH.Physics = {
  // Detección AABB (Bounding Box) entre dos rectángulos
  checkAABB(rect1, rect2) {
    if (!rect1 || !rect2) return false;
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  },

  // Resolución de física y colisiones para entidades contra el mapa
  resolve(entity, level) {
    if (!level || !entity) return;

    const tileSize = VH.CONFIG.TILE_SIZE;

    // 1. COLISIÓN HORIZONTAL
    entity.x += entity.vx;
    if (entity.vx > 0) {
      let rightCol = Math.floor((entity.x + entity.width) / tileSize);
      let topRow = Math.floor(entity.y / tileSize);
      let bottomRow = Math.floor((entity.y + entity.height - 1) / tileSize);

      for (let r = topRow; r <= bottomRow; r++) {
        if (level.isSolid(rightCol, r)) {
          entity.x = rightCol * tileSize - entity.width;
          entity.vx = 0;
          break;
        }
      }
    } else if (entity.vx < 0) {
      let leftCol = Math.floor(entity.x / tileSize);
      let topRow = Math.floor(entity.y / tileSize);
      let bottomRow = Math.floor((entity.y + entity.height - 1) / tileSize);

      for (let r = topRow; r <= bottomRow; r++) {
        if (level.isSolid(leftCol, r)) {
          entity.x = (leftCol + 1) * tileSize;
          entity.vx = 0;
          break;
        }
      }
    }

    // 2. COLISIÓN VERTICAL
    entity.isGrounded = false;
    entity.y += entity.vy;

    if (entity.vy >= 0) {
      // Cayendo
      let bottomRow = Math.floor((entity.y + entity.height) / tileSize);
      let leftCol = Math.floor((entity.x + 1) / tileSize);
      let rightCol = Math.floor((entity.x + entity.width - 1) / tileSize);

      for (let c = leftCol; c <= rightCol; c++) {
        const tile = level.getTile(c, bottomRow);
        const isSolidTile = level.isSolid(c, bottomRow);
        const isPlatform = tile === 2; // Plataforma de madera atravesable desde abajo

        if (
          isSolidTile ||
          (isPlatform &&
            entity.y + entity.height - entity.vy <= bottomRow * tileSize)
        ) {
          entity.y = bottomRow * tileSize - entity.height;
          entity.vy = 0;
          entity.isGrounded = true;
          break;
        }
      }

      // Colisión con Plataformas Móviles
      if (level.movingPlatforms) {
        level.movingPlatforms.forEach((p) => {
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
            if (p.dir !== undefined) {
              entity.x += (p.speed || 0.8) * p.dir;
            }
          }
        });
      }
    } else if (entity.vy < 0) {
      // Saltando hacia arriba
      let topRow = Math.floor(entity.y / tileSize);
      let leftCol = Math.floor((entity.x + 1) / tileSize);
      let rightCol = Math.floor((entity.x + entity.width - 1) / tileSize);

      for (let c = leftCol; c <= rightCol; c++) {
        if (level.isSolid(c, topRow)) {
          entity.y = (topRow + 1) * tileSize;
          entity.vy = 0;
          break;
        }
      }
    }
  },
};
