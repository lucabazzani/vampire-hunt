/* ==========================================================================
   Vampire Hunt - Input Handler Class
   Manages keyboard events for arrows, X (jump), and Z (attack)
   ========================================================================== */

class InputHandler {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false, // Tecla X / Espacio
      attack: false, // Tecla Z / J
    };

    this.previousKeys = {
      jump: false,
      attack: false,
    };

    this.initListeners();
  }

  initListeners() {
    window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    window.addEventListener("keyup", (e) => this.handleKeyUp(e));
  }

  handleKeyDown(e) {
    switch (e.code) {
      case "ArrowLeft":
      case "KeyA":
        this.keys.left = true;
        break;
      case "ArrowRight":
      case "KeyD":
        this.keys.right = true;
        break;
      case "ArrowUp":
      case "KeyW":
        this.keys.up = true;
        break;
      case "ArrowDown":
      case "KeyS":
        this.keys.down = true;
        break;
      case "KeyX":
      case "Space":
        this.keys.jump = true;
        break;
      case "KeyZ":
      case "KeyJ":
        this.keys.attack = true;
        break;
    }

    // Evita el scroll nativo de la página con las teclas de control
    if (
      [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space",
        "KeyX",
        "KeyZ",
      ].includes(e.code)
    ) {
      e.preventDefault();
    }
  }

  handleKeyUp(e) {
    switch (e.code) {
      case "ArrowLeft":
      case "KeyA":
        this.keys.left = false;
        break;
      case "ArrowRight":
      case "KeyD":
        this.keys.right = false;
        break;
      case "ArrowUp":
      case "KeyW":
        this.keys.up = false;
        break;
      case "ArrowDown":
      case "KeyS":
        this.keys.down = false;
        break;
      case "KeyX":
      case "Space":
        this.keys.jump = false;
        break;
      case "KeyZ":
      case "KeyJ":
        this.keys.attack = false;
        break;
    }
  }

  isPressed(action) {
    return Boolean(this.keys[action]);
  }

  // Verifica si una acción acaba de ser pulsada en este frame exacto
  isJustPressed(action) {
    const currentState = this.keys[action];
    const prevState = this.previousKeys[action];
    return currentState && !prevState;
  }

  // Actualiza el registro previo al final de cada ciclo del bucle principal
  update() {
    this.previousKeys.jump = this.keys.jump;
    this.previousKeys.attack = this.keys.attack;
  }
}
