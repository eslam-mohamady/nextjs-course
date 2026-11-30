import { describe, it, expect } from "vitest";
import { makeSlug } from "./slug";

describe("makeSlug", () => {
  it("makes lowercase words joined by dashes", () => {
    expect(makeSlug("Hello World")).toBe("hello-world");
  });

  it("removes extra symbols and spaces", () => {
    expect(makeSlug("  Next.js: the   basics! ")).toBe("next-js-the-basics");
  });
});
