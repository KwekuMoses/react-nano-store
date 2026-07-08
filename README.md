# react-nano-store

A from-scratch, dependency-free state manager for React — the core
mechanism behind libraries like Zustand, built to understand exactly
how `useSyncExternalStore` solves external-store synchronization.

## Why this exists

React only re-renders in response to its own `useState`/`useReducer`,
or a parent re-rendering. A plain external store — a closure holding
state, updated directly — changes under the hood without React ever
finding out. `react-nano-store` is the smallest possible fix for that
gap: a subscribe/notify mechanism, plus a hook that hands React's own
re-render trigger to that mechanism via `useSyncExternalStore`.

## Install

Not yet published to a registry — clone and build locally:

```bash
git clone <this repo>
cd react-nano-store
npm install
npm run build
```

This produces `dist/` with ESM (`index.js`), CJS (`index.cjs`), and
type declarations (`index.d.ts`).

## Usage

```ts
// store.ts
import { createStore } from "react-nano-store";

export const store = createStore({ count: 0, text: "hello" });
```

```tsx
// Counter.tsx
import { store } from "./store";

function Counter() {
  const count = store.useStore((state) => state.count);

  return (
    <button onClick={() => store.setState((state) => ({ count: state.count + 1 }))}>
      {count}
    </button>
  );
}
```

Call `store.useStore()` with no arguments to subscribe to the whole
state object, or pass a selector to subscribe to just one slice — the
component then only re-renders when that slice's value actually
changes, not on every store update.

## API

`createStore<T>(initialState: T)` returns:

- **`getState(): T`** — reads the current state. Always current,
  regardless of subscriptions.
- **`setState(partial, replace?): void`** — updates the state and
  notifies every subscribed listener, in that order (so a listener
  reading `getState()` during notification sees the new value).
  `partial` can be an object or a function receiving the current
  state; it's shallow-merged into the existing state by default, or
  pass `replace: true` to replace the state entirely.
- **`subscribe(callback: () => void): () => void`** — registers a
  listener called on every `setState`; returns an unsubscribe
  function.
- **`useStore(): T`** / **`useStore<S>(selector: (state: T) => S): S`**
  / **`useStore<S>(selector, isEqual: (a: S, b: S) => boolean): S`**
  — React hook, built on `useSyncExternalStore`, that keeps a
  component in sync with the store. A selector that returns a new
  object/array every call needs an `isEqual` function (e.g. the
  included `shallow`) to avoid unnecessary re-renders.

## Server-side rendering

`useStore` passes a `getServerSnapshot` to `useSyncExternalStore`
(falling back to the store's initial state, since there's no live
store instance on the server). Without it, `react-dom/server` throws:
`Missing getServerSnapshot, which is required for server-rendered content`
— covered by `src/createStore.ssr.test.tsx`.

## Testing

```bash
npm test
```

Jest + React Testing Library, covering the store's core logic
(`getState`/`setState`/`subscribe`/`unsubscribe`, listener ordering),
the hook's actual React behavior (re-rendering on change, selector
isolation and stability), and the SSR path (`getServerSnapshot`,
`renderToString` not throwing).

## What this isn't

This is a from-scratch implementation of the core mechanism, not a
Zustand replacement. Missing, compared to real Zustand:

- Middleware (`persist`, `devtools`, `immer`).
- Store composition patterns for larger apps.
