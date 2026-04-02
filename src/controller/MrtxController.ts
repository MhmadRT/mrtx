// MrtxController.ts
// Mohammad Al-Thneebat

type UpdateListener = () => void;

export class MrtxController {
  private listeners: Set<UpdateListener> = new Set();
  private _initialized = false;

  onInit(): void {}

  onClose(): void {}

  init(): void {
    if (!this._initialized) {
      this.onInit();
      this._initialized = true;
    }
  }

  close(): void {
    if (this._initialized) {
      this.onClose();
      this._initialized = false;
    }
  }

  update(): void {
    this.listeners.forEach(listener => listener());
  }

  addListener(listener: UpdateListener): void {
    this.listeners.add(listener);
  }

  removeListener(listener: UpdateListener): void {
    this.listeners.delete(listener);
  }
}
