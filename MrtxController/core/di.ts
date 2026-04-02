// di.ts
// Mohammad Al-Thneebat


import {MrtxController} from "../controller/MrtxController";

const container = new Map<
  string,
  { controller: MrtxController; global: boolean }
>();

export function put<T extends MrtxController>(
  key: string,
  instance: T,
  overwrite = true,
  global = false,
): T {
  if (container.has(key) && !overwrite) {
    console.warn(`[Getx] Instance with key "${key}" already exists.`);
    return container.get(key)!.controller as T;
  }
  container.set(key, { controller: instance, global });
  find(key).init();
  console.log(`[Getx] Put: ${key}, Global: ${global}`);
  return instance;
}

export function find<T extends MrtxController>(key: string): T {
  const entry = container.get(key);
  if (!entry) throw new Error(`[Getx] No instance found for key: ${key}`);
  // console.log(`[Getx] Find: ${key}`);
  return entry.controller as T;
}

export function deleteInstance(key: string): void {
  const entry = container.get(key);
  if (entry) {
    entry.controller.onClose();
    container.delete(key);
    console.log(`[Getx] Delete: ${key}`);
  } else {
    console.log(`[Getx] Skip deleting global controller: ${key}`);
  }
}

export function deleteAllInstances(): void {
  container.forEach((entry, key) => {
    if (key === 'MainHomeController') return; // Skip deleting AppController
    if (!entry.global) {
      entry.controller.onClose();
      container.delete(key);
    }
  });
  console.log(`[Getx] All non-global instances deleted.`);
}

export function isRegistered(key: string): boolean {
  return container.has(key);
}

export function updateAllControllers(): void {
  container.forEach(entry => {
    entry.controller.update();
  });
}
