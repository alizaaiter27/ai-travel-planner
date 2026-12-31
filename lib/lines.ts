// Geometry of the metro lines behind the glass. Pure functions: they turn
// station positions into SVG path text.

export type Point = [x: number, y: number];

// A line through the points, with each corner rounded by up to `radius`.
export function roundedPath(points: Point[], radius = 70): string {
  let d = `M${points[0]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i];
    d += `L${towards(corner, points[i - 1], radius)}Q${corner} ${towards(corner, points[i + 1], radius)}`;
  }
  return `${d}L${points[points.length - 1]}`;
}

// The point `distance` away from `from`, but never past half way to `to`.
function towards(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length === 0) return from;
  const share = Math.min(distance, length / 2) / length;
  return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
}

// --- Bridges: a line going straight down rises over the lines it crosses ---

export const BRIDGE_REACH = 112; // from the middle of a bridge to its foot, in px

// Height of a bridge, 0 at its feet and 1 in the middle, without any corner.
export function bridgeHeight(fromMiddle: number): number {
  const t = Math.min(1, Math.abs(fromMiddle) / BRIDGE_REACH);
  return (1 + Math.cos(Math.PI * t)) / 2;
}

// The outline of a bridge seen from above, `foot` wide at its ends and `top`
// wide in the middle. `lean` moves the middle sideways (for its shadow).
export function bridgeShape([x, y]: Point, foot: number, top: number, lean = 0): string {
  const left: Point[] = [];
  const right: Point[] = [];
  for (let step = -BRIDGE_REACH; step <= BRIDGE_REACH; step += 4) {
    const height = bridgeHeight(step);
    const half = (foot + (top - foot) * height) / 2;
    const middle = x + lean * height;
    left.push([round(middle - half), y + step]);
    right.push([round(middle + half), y + step]);
  }
  return `M${[...left, ...right.reverse()].join("L")}Z`;
}

const round = (value: number) => Math.round(value * 100) / 100;
