import { describe, it, expect } from "vitest";
import { app } from "./app.js";

describe("smoke test", () => {
  it("exports an Express app", () => {
    expect(app).toBeDefined();
    expect(typeof app.listen).toBe("function");
  });
});
