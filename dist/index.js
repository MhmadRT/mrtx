'use strict';

var react = require('react');

// src/controller/MrtxController.ts
var MrtxController = class {
  constructor() {
    this.listeners = /* @__PURE__ */ new Set();
    this._initialized = false;
  }
  onInit() {
  }
  onClose() {
  }
  init() {
    if (!this._initialized) {
      this.onInit();
      this._initialized = true;
    }
  }
  close() {
    if (this._initialized) {
      this.onClose();
      this._initialized = false;
    }
  }
  update() {
    this.listeners.forEach((listener) => listener());
  }
  addListener(listener) {
    this.listeners.add(listener);
  }
  removeListener(listener) {
    this.listeners.delete(listener);
  }
};

// src/core/di.ts
var container = /* @__PURE__ */ new Map();
function put(key, instance, overwrite = true, global = false) {
  if (container.has(key) && !overwrite) {
    console.warn(`[Mrtx] Instance with key "${key}" already exists.`);
    return container.get(key).controller;
  }
  container.set(key, { controller: instance, global });
  find(key).init();
  console.log(`[Mrtx] Put: ${key}, Global: ${global}`);
  return instance;
}
function find(key) {
  const entry = container.get(key);
  if (!entry) throw new Error(`[Mrtx] No instance found for key: ${key}`);
  return entry.controller;
}
function deleteInstance(key) {
  const entry = container.get(key);
  if (entry) {
    entry.controller.onClose();
    container.delete(key);
    console.log(`[Mrtx] Delete: ${key}`);
  } else {
    console.log(`[Mrtx] No instance found for key: ${key}`);
  }
}
function deleteAllInstances() {
  container.forEach((entry, key) => {
    if (!entry.global) {
      entry.controller.onClose();
      container.delete(key);
    }
  });
  console.log(`[Mrtx] All non-global instances deleted.`);
}
function isRegistered(key) {
  return container.has(key);
}
function updateAllControllers() {
  container.forEach((entry) => {
    entry.controller.update();
  });
}
function MrtxBuilder({
  id,
  init,
  builder,
  autoDispose = true
}) {
  const [controller] = react.useState(() => {
    if (id && isRegistered(id)) {
      console.log("[MrtxBuilder] Found existing controller:", id);
      return find(id);
    }
    if (init) {
      const ctrl = init();
      console.log("[MrtxBuilder] Created new controller:", id);
      return ctrl;
    }
    throw new Error("MrtxBuilder: You must provide either `init` or `id`.");
  });
  const [, forceUpdate] = react.useState(null);
  const update = () => forceUpdate({});
  react.useEffect(() => {
    controller.init();
    if (init && id) {
      put(id, controller, true, !autoDispose);
    }
    return () => {
      controller.removeListener(update);
      if (init && autoDispose && id) {
        controller.close();
        deleteInstance(id);
      }
    };
  }, [controller]);
  react.useEffect(() => {
    controller.addListener(update);
    return () => controller.removeListener(update);
  }, [controller]);
  return builder(controller);
}

exports.MrtxBuilder = MrtxBuilder;
exports.MrtxController = MrtxController;
exports.deleteAllInstances = deleteAllInstances;
exports.deleteInstance = deleteInstance;
exports.find = find;
exports.isRegistered = isRegistered;
exports.put = put;
exports.updateAllControllers = updateAllControllers;
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map