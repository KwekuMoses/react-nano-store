import { render, screen, fireEvent, act } from "@testing-library/react";
import { createStore } from "./createStore";
import { shallow } from "./shallow";

describe("useStore", () => {
	it("re-renders the component when state changes", () => {
		const store = createStore({ count: 0, text: "hello" });

		function Counter() {
			const state = store.useStore();
			return (
				<div>
					<span data-testid="count">{state.count}</span>
					<button onClick={() => store.setState({ ...store.getState(), count: store.getState().count + 1 })}>+1</button>
				</div>
			);
		}

		render(<Counter />);
		expect(screen.getByTestId("count")).toHaveTextContent("0");

		fireEvent.click(screen.getByText("+1"));
		expect(screen.getByTestId("count")).toHaveTextContent("1");
	});
});

describe("useStore with a selector", () => {
	it("only re-renders when the selected slice actually changes", () => {
		const store = createStore({ count: 0, text: "hello" });
		let renderCount = 0;

		function TextOnly() {
			renderCount++;
			const text = store.useStore((state) => state.text);
			return <span data-testid="text">{text}</span>;
		}

		render(<TextOnly />);
		expect(renderCount).toBe(1);

		// Changing count — unrelated to the `text` selector — should NOT re-render.
		act(() => {
			store.setState({ ...store.getState(), count: store.getState().count + 1 });
		});
		expect(renderCount).toBe(1);

		// Changing text — the selected slice — SHOULD re-render.
		act(() => {
			store.setState({ ...store.getState(), text: "world" });
		});
		expect(renderCount).toBe(2);
		expect(screen.getByTestId("text")).toHaveTextContent("world");
	});

	//Because react finds inequality, objects with different addresses, it schedules a new render and creates a new object, and this is what is causing the loop
	describe("selector stability", () => {
		it("a selector returning a new object every call causes React to detect instability", () => {
			const store = createStore({ count: 0, text: "hello" });

			function MultiField() {
				const { count, text } = store.useStore((state) => ({
					count: state.count,
					text: state.text,
				}));
				return (
					<span>
						{count}-{text}
					</span>
				);
			}

			expect(() => render(<MultiField />)).toThrow(/maximum update depth exceeded/i);
		});

		it("a shallow equality function fixes the same multi-field selector", () => {
			const store = createStore({ count: 0, text: "hello", other: 0 });
			let renderCount = 0;

			function MultiField() {
				renderCount++;
				const { count, text } = store.useStore(
					(state) => ({ count: state.count, text: state.text }),
					shallow,
				);
				return (
					<span data-testid="out">
						{count}-{text}
					</span>
				);
			}

			render(<MultiField />);
			expect(renderCount).toBe(1);

			// Unrelated field changes — should NOT re-render.
			act(() => {
				store.setState({ other: 1 });
			});
			expect(renderCount).toBe(1);

			// A selected field changes — SHOULD re-render.
			act(() => {
				store.setState({ count: 1 });
			});
			expect(renderCount).toBe(2);
			expect(screen.getByTestId("out")).toHaveTextContent("1-hello");
		});
	});
});
