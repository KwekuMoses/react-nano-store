/**
 * @jest-environment node
 */
import { renderToString } from "react-dom/server";
import { createStore } from "./createStore";

describe("SSR (getServerSnapshot)", () => {
  it("renders the initial state on the server without throwing", () => {
    const store = createStore({ count: 42 });

    function Display() {
      const state = store.useStore();
      return <span>{state.count}</span>;
    }

    expect(() => renderToString(<Display />)).not.toThrow();
    expect(renderToString(<Display />)).toContain("42");
  });
});
