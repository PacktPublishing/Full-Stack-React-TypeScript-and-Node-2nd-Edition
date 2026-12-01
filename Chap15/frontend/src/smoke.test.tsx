import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { store } from "./store/store.js";
import LoginPage from "./pages/LoginPage.js";

// Renders a real page through the Redux Provider AND React Router. This proves
// the vitest.config React plugin transforms JSX and that the routing/store
// wiring composes correctly.
describe("smoke", () => {
  it("renders the LoginPage inside Provider + Router", () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/login"]}>
          <LoginPage />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });

  it("starts in a logged-out state", () => {
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });
});
