// MrtxBuilder.tsx
// Mohammad Al-Thneebat

import { JSX, useEffect, useState } from 'react';
import { put, find, deleteInstance, isRegistered } from '../core/di';
import { MrtxController } from '../controller/MrtxController';

interface MrtxBuilderProps<T extends MrtxController> {
  id?: string;
  init?: () => T;
  builder: (controller: T) => JSX.Element;
  autoDispose?: boolean;
}

export function MrtxBuilder<T extends MrtxController>({
  id,
  init,
  builder,
  autoDispose = true,
}: MrtxBuilderProps<T>) {
  const [controller] = useState<T>(() => {
    if (id && isRegistered(id)) {
      console.log('[MrtxBuilder] Found existing controller:', id);
      return find<T>(id);
    }
    if (init) {
      const ctrl = init();
      console.log('[MrtxBuilder] Created new controller:', id);
      return ctrl;
    }
    throw new Error('MrtxBuilder: You must provide either `init` or `id`.');
  });

  const [, forceUpdate] = useState<{} | null>(null);
  const update = () => forceUpdate({});

  useEffect(() => {
    controller.init();
    if (init && id) {
      put(id, controller, true, !autoDispose); // Global = not auto-dispose
    }

    return () => {
      controller.removeListener(update);
      if (init && autoDispose && id) {
        controller.close();
        deleteInstance(id);
      }
    };
  }, [controller]);

  useEffect(() => {
    controller.addListener(update);
    return () => controller.removeListener(update);
  }, [controller]);

  return builder(controller);
}
