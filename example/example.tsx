/**
 * mrtx — usage examples
 *
 * Three patterns:
 *  1. Local controller  — scoped to one component, auto-disposed on unmount
 *  2. Shared controller — one instance shared across multiple components
 *  3. Global controller — registered at app startup, never disposed
 */

import React from 'react';
import {MrtxBuilder, MrtxController, put} from "../src";

// ─────────────────────────────────────────────
// Pattern 1 — Local controller (counter)
// ─────────────────────────────────────────────

class CounterController extends MrtxController {
  count = 0;

  increment() {
    this.count++;
    this.update(); // tells MrtxBuilder to re-render
  }

  decrement() {
    this.count--;
    this.update();
  }
}

export function CounterWidget() {
  return (
    <MrtxBuilder
      id="CounterController"
      init={() => new CounterController()}
      // autoDispose defaults to true — controller is cleaned up on unmount
      builder={(ctrl) => (
        <div>
          <h2>Counter: {ctrl.count}</h2>
          <button onClick={() => ctrl.decrement()}>−</button>
          <button onClick={() => ctrl.increment()}>+</button>
        </div>
      )}
    />
  );
}

// ─────────────────────────────────────────────
// Pattern 2 — Shared controller (todo list)
//
// One controller instance, two components both
// reading from it. Updating in one re-renders both.
// ─────────────────────────────────────────────

class TodoController extends MrtxController {
  items: string[] = [];
  input = '';

  setInput(value: string) {
    this.input = value;
    this.update();
  }

  addItem() {
    if (!this.input.trim()) return;
    this.items.push(this.input.trim());
    this.input = '';
    this.update();
  }

  removeItem(index: number) {
    this.items.splice(index, 1);
    this.update();
  }
}

// This component creates the controller (autoDispose=false keeps it alive)
export function TodoInput() {
  return (
    <MrtxBuilder
      id="TodoController"
      init={() => new TodoController()}
      autoDispose={false}
      builder={(ctrl) => (
        <div>
          <input
            value={ctrl.input}
            onChange={(e) => ctrl.setInput(e.target.value)}
            placeholder="New todo…"
          />
          <button onClick={() => ctrl.addItem()}>Add</button>
        </div>
      )}
    />
  );
}

// This component only reads — no `init`, just `id`
export function TodoList() {
  return (
    <MrtxBuilder
      id="TodoController"
      builder={(ctrl: TodoController) => (
        <ul>
          {ctrl.items.map((item, i) => (
            <li key={i}>
              {item}
              <button onClick={() => ctrl.removeItem(i)}>✕</button>
            </li>
          ))}
        </ul>
      )}
    />
  );
}

export function TodoApp() {
  return (
    <div>
      <h2>Todos</h2>
      <TodoInput />
      <TodoList />
    </div>
  );
}

// ─────────────────────────────────────────────
// Pattern 3 — Global controller (theme)
//
// Registered with put() at app startup (global=true),
// so it is never auto-disposed. Any component can
// call find() or use MrtxBuilder with just an id.
// ─────────────────────────────────────────────

class ThemeController extends MrtxController {
  theme: 'light' | 'dark' = 'light';

  toggle() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.update();
  }
}

// Call once at app root (e.g. main.tsx / App.tsx)
export function setupGlobalControllers() {
  put('ThemeController', new ThemeController(), true, /* global */ true);
}

export function ThemeToggle() {
  return (
    <MrtxBuilder
      id="ThemeController"
      // No `init` — relies on the instance registered by setupGlobalControllers()
      builder={(ctrl: ThemeController) => (
        <button onClick={() => ctrl.toggle()}>
          Switch to {ctrl.theme === 'light' ? 'dark' : 'light'} mode
        </button>
      )}
    />
  );
}

export function ThemedPage() {
  return (
    <MrtxBuilder
      id="ThemeController"
      builder={(ctrl: ThemeController) => (
        <div style={{ background: ctrl.theme === 'dark' ? '#111' : '#fff', color: ctrl.theme === 'dark' ? '#fff' : '#111', padding: 24 }}>
          <p>Current theme: {ctrl.theme}</p>
          <ThemeToggle />
        </div>
      )}
    />
  );
}

// ─────────────────────────────────────────────
// App entry
// ─────────────────────────────────────────────

export default function App() {
  // Register global controllers before any component mounts
  React.useEffect(() => {
    setupGlobalControllers();
  }, []);

  return (
    <div>
      <CounterWidget />
      <hr />
      <TodoApp />
      <hr />
      <ThemedPage />
    </div>
  );
}
