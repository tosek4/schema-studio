import { describe, expect, it } from "vitest";
import { CORE_VERSION } from "./index";

describe("schema-core", () => {
  it("exposes a version", () => {
    expect(CORE_VERSION).toBe("0.0.0");
  });
});
