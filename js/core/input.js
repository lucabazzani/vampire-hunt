window.VH = window.VH || {};

VH.InputHandler = class {
  constructor() {
    this.keys = {};
    this.previousKeys = {};

    window.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });
  }

  isPressed(code) {
    return this.keys[code];
  }

  isJustPressed(code) {
    return this.keys[code] && !this.previousKeys[code];
  }

  update() {
    this.previousKeys = { ...this.keys };
  }
};
