import { JSX } from 'react';

type UpdateListener = () => void;
declare class MrtxController {
    private listeners;
    private _initialized;
    onInit(): void;
    onClose(): void;
    init(): void;
    close(): void;
    update(): void;
    addListener(listener: UpdateListener): void;
    removeListener(listener: UpdateListener): void;
}

declare function put<T extends MrtxController>(key: string, instance: T, overwrite?: boolean, global?: boolean): T;
declare function find<T extends MrtxController>(key: string): T;
declare function deleteInstance(key: string): void;
declare function deleteAllInstances(): void;
declare function isRegistered(key: string): boolean;
declare function updateAllControllers(): void;

interface MrtxBuilderProps<T extends MrtxController> {
    id?: string;
    init?: () => T;
    builder: (controller: T) => JSX.Element;
    autoDispose?: boolean;
}
declare function MrtxBuilder<T extends MrtxController>({ id, init, builder, autoDispose, }: MrtxBuilderProps<T>): JSX.Element;

export { MrtxBuilder, MrtxController, deleteAllInstances, deleteInstance, find, isRegistered, put, updateAllControllers };
