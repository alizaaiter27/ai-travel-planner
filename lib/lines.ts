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
