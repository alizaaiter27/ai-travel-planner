import { describe, expect, it } from "vitest";
import { roundedPath } from "@/lib/lines";

describe("roundedPath", () => {
  it("draws a straight line between two stations", () => {
    expect(roundedPath([[0, 0], [100, 0]])).toBe("M0,0L100,0");
  });

  it("rounds a corner by the given radius", () => {
    expect(roundedPath([[0, 0], [100, 0], [100, 100]], 20)).toBe("M0,0L80,0Q100,0 100,20L100,100");
  });

  it("never rounds past the middle of a short piece", () => {
    expect(roundedPath([[0, 0], [20, 0], [20, 100]], 50)).toBe("M0,0L10,0Q20,0 20,50L20,100");
  });

  it("survives two stations in the same place", () => {
    expect(roundedPath([[0, 0], [0, 0], [50, 0]])).not.toContain("NaN");
  });
});
