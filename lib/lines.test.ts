import { describe, expect, it } from "vitest";
import { BRIDGE_REACH, bridgeHeight, bridgeShape, roundedPath } from "@/lib/lines";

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

describe("bridges", () => {
  it("are flat at the feet and highest in the middle", () => {
    expect(bridgeHeight(0)).toBe(1);
    expect(bridgeHeight(BRIDGE_REACH)).toBe(0);
    expect(bridgeHeight(-BRIDGE_REACH * 3)).toBe(0);
  });

  it("join the line at its own width and get wider on top", () => {
    const points = bridgeShape([100, 200], 28, 34)
      .slice(1, -1)
      .split("L")
      .map((point) => point.split(",").map(Number));
    expect(points[0]).toEqual([86, 200 - BRIDGE_REACH]);
    expect(points[points.length - 1]).toEqual([114, 200 - BRIDGE_REACH]);
    expect(Math.min(...points.map(([x]) => x))).toBe(83);
  });
});
