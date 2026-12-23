export const bindings = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'jump',
  KeyW: 'jump',
  ArrowUp: 'jump',
  KeyR: 'reset',
};
export class Controls {
  constructor() {
    this.clear();
  }
  clear() {
    this.down = new Map();
    this.pressed = new Set();
  }
  key(code, on, source = code) {
    const action = bindings[code];
    if (!action) return;
    if (on) {
      if (!this.down.has(source)) this.pressed.add(action);
      this.down.set(source, action);
    } else this.down.delete(source);
  }
  read() {
    const keys = new Set(this.down.values());
    const input = {
      left: keys.has('left'),
      right: keys.has('right'),
      jump: this.pressed.has('jump') || keys.has('jump'),
      reset: this.pressed.has('reset'),
    };
    this.pressed.clear();
    return input;
  }
}
