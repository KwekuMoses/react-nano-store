import { useRef, useSyncExternalStore } from "react";

/**
 * Creates a minimal, framework-agnostic store: a plain object holding
 * state, with subscribe/notify wiring and a React hook that stays in
 * sync with it via `useSyncExternalStore`.
 */
export function createStore<T>(initialState: T) {
	let state = initialState;
	let listeners: (() => void)[] = [];

	/** Returns the current state. Always up to date, regardless of subscriptions. */
	function getState(): T {
		return state;
	}

	/**
	 * Updates the state and notifies every subscribed listener. State is
	 * updated before listeners run, so any listener reading `getState()`
	 * during notification sees the new value.
	 *
	 * `partial` can be an object or a function receiving the current
	 * state. By default it's shallow-merged into the existing state; pass
	 * `replace: true` to replace the state entirely instead.
	 */
	function setState(partial: Partial<T> | ((state: T) => Partial<T>), replace = false) {
		const nextPartial = typeof partial === "function" ? partial(state) : partial;
		state = replace ? (nextPartial as T) : { ...state, ...nextPartial };
		listeners.forEach((listener) => listener());
	}

	/**
	 * Registers a listener to be called on every `setState`. Returns an
	 * unsubscribe function. Matches the shape `useSyncExternalStore`
	 * requires for its `subscribe` argument.
	 */
	function subscribe(callback: () => void) {
		listeners.push(callback);

		return function unsubscribe() {
			listeners = listeners.filter((listener) => listener !== callback);
		};
	}

	/**
	 * React hook that subscribes a component to this store and re-renders
	 * it when the relevant state changes. Pass a selector to subscribe to
	 * only a slice of state. By default the selected value is compared by
	 * reference (`Object.is`), so a selector must return a primitive or a
	 * stable reference — pass an `isEqual` function (e.g. `shallow`) if
	 * the selector builds a new object/array on every call.
	 */
	function useStore(): T;
	function useStore<S>(selector: (state: T) => S): S;
	function useStore<S>(selector: (state: T) => S, isEqual: (a: S, b: S) => boolean): S;
	function useStore<S>(selector?: (state: T) => S, isEqual?: (a: S, b: S) => boolean) {
		const cache = useRef<S>(undefined);
		const hasCached = useRef(false);

		function getSnapshot(source: T) {
			if (!selector) return source;

			const next = selector(source);
			if (isEqual && hasCached.current && isEqual(cache.current as S, next)) {
				return cache.current as S;
			}
			cache.current = next;
			hasCached.current = true;
			return next;
		}

		return useSyncExternalStore(
			subscribe,
			() => getSnapshot(getState()),
			// getServerSnapshot: no live store exists on the server, so fall
			// back to the initial state instead of the (client-only) current one.
			() => getSnapshot(initialState),
		);
	}

	return { getState, setState, subscribe, useStore };
}
