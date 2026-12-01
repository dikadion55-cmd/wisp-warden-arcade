// Wisp Warden — input. Keyboard (arrows / WASD + Space to shoot) and
// mouse (move to steer, click or hold to shoot). Exposes one small
// snapshot the world reads each frame; nothing else touches the DOM.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.shoot = false;
    this.mouseX = null;      // last pointer x in canvas pixels, or null
    this.mouseDown = false;
    this.pressedStart = false; // any key/click that should start the game
    this._canvas = canvas;
    this._onKeyDown = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = true;
      if (e.code === 'Space') { this.shoot = true; e.preventDefault(); }
      if (e.code === 'Enter') this.pressedStart = true;
    };
    this._onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = false;
      if (e.code === 'Space') this.shoot = false;
    };
    this._onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
    };
    this._onDown = (e) => {
      this._onMove(e);
      this.mouseDown = true;
      this.pressedStart = true;
    };
    this._onUp = () => { this.mouseDown = false; };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('pointermove', this._onMove);
    canvas.addEventListener('pointerdown', this._onDown);
    window.addEventListener('pointerup', this._onUp);
  }

  /** -1, 0 or +1 from the keys; the world blends this with the mouse. */
  axis() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }

  firing() {
    return this.shoot || this.mouseDown;
  }

  /** True once when a start gesture happened; clears itself. */
  consumeStart() {
    const v = this.pressedStart;
    this.pressedStart = false;
    return v;
  }
}
