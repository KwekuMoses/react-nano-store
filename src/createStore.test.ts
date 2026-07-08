import { createStore } from "./createStore";

describe("createStore", () => {
	it("getState returns the initial state", () => {
		const store = createStore({ count: 0 });
		expect(store.getState()).toEqual({ count: 0 });
	});

	it("setState updates the state", () => {
		const store = createStore({ count: 0 });
		store.setState({ count: 1 });
		expect(store.getState()).toEqual({ count: 1 });
	});

	it("setState shallow-merges a partial object by default", () => {
		const store = createStore({ count: 0, text: "hello" });
		store.setState({ count: 1 });
		expect(store.getState()).toEqual({ count: 1, text: "hello" });
	});

	it("setState accepts an updater function receiving the current state", () => {
		const store = createStore({ count: 0, text: "hello" });
		store.setState((current) => ({ count: current.count + 1 }));
		expect(store.getState()).toEqual({ count: 1, text: "hello" });
	});

	it("setState with replace=true replaces the whole state instead of merging", () => {
		const store = createStore<{ count: number; text?: string }>({ count: 0, text: "hello" });
		store.setState({ count: 1 }, true);
		expect(store.getState()).toEqual({ count: 1 });
	});

	it("subscribe registers a listener that fires on setState", () => {
		const store = createStore({ count: 0 });
		const listener = jest.fn();
		store.subscribe(listener);
		store.setState({ count: 1 });
		expect(listener).toHaveBeenCalledTimes(1);
	});

	it("notifies listeners with the state already updated", () => {
		const store = createStore({ count: 0 });
		let seenCount: number | undefined;
		store.subscribe(() => {
			seenCount = store.getState().count;
		});
		store.setState({ count: 5 });
		expect(seenCount).toBe(5);
	});

	it("unsubscribe stops the listener from being called", () => {
		const store = createStore({ count: 0 });
		const listener = jest.fn();
		const unsubscribe = store.subscribe(listener);
		unsubscribe();
		store.setState({ count: 1 });
		expect(listener).not.toHaveBeenCalled();
	});

	it("unsubscribing one listener does not affect others", () => {
		const store = createStore({ count: 0 });
		const listenerA = jest.fn();
		const listenerB = jest.fn();
		const unsubscribeA = store.subscribe(listenerA);
		store.subscribe(listenerB);

		unsubscribeA();
		store.setState({ count: 1 });

		expect(listenerA).not.toHaveBeenCalled();
		expect(listenerB).toHaveBeenCalledTimes(1);
	});
});
