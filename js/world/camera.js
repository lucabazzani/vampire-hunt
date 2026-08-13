window.VH = window.VH || {};

VH.Camera = class {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.smoothSpeed = 0.12; // Coeficiente de suavizado
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
  }

  update(targetEntity, worldWidthInPixels) {
    if (!targetEntity) return;

    const viewportWidth = VH.CONFIG.CANVAS_WIDTH;
    const maxX = Math.max(0, worldWidthInPixels - viewportWidth);

    // Centramos el viewport en la posición de Alaric
    const desiredX =
      targetEntity.x + targetEntity.width / 2 - viewportWidth / 2;

    this.targetX = Math.max(0, Math.min(maxX, desiredX));

    // Interpolación suave
    this.x += (this.targetX - this.x) * this.smoothSpeed;

    if (Math.abs(this.targetX - this.x) < 0.05) {
      this.x = this.targetX;
    }
  }
};
