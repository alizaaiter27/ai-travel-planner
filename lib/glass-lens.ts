// Chrome can bend what lies under a pane of glass, using an SVG displacement
// map. Safari and Firefox can't yet; they keep the plain frosted glass.

const SCALE = 4; // the map is drawn at a quarter size: smooth and cheap
const CORNER = 34; // same as the pane's border radius
const EDGE = 30; // how far in from the edge the bending reaches

export function canBend(): boolean {
  return (
    "userAgentData" in navigator &&
    !window.matchMedia("(max-width: 860px), (prefers-reduced-transparency: reduce)").matches
  );
}

// A picture in which red and green say how far to shift each point sideways
// and up or down. The middle stays still; the edge bends inwards.
export function lensMap(paneWidth: number, paneHeight: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(paneWidth / SCALE));
  canvas.height = Math.max(1, Math.round(paneHeight / SCALE));
  const context = canvas.getContext("2d");
  if (!context) return "";

  const { width, height } = canvas;
  const image = context.createImageData(width, height);
  const corner = CORNER / SCALE;
  const edge = EDGE / SCALE;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const fromMiddleX = x - width / 2 + 0.5;
      const fromMiddleY = y - height / 2 + 0.5;
      const cornerX = Math.abs(fromMiddleX) - width / 2 + corner;
      const cornerY = Math.abs(fromMiddleY) - height / 2 + corner;
      const toEdge =
        corner -
        (Math.hypot(Math.max(cornerX, 0), Math.max(cornerY, 0)) +
          Math.min(Math.max(cornerX, cornerY), 0));
      const strength = Math.max(0, 1 - toEdge / edge) ** 2;

      let directionX = 0;
      let directionY = 0;
      if (cornerX > 0 && cornerY > 0) {
        const length = Math.hypot(cornerX, cornerY);
        directionX = cornerX / length;
        directionY = cornerY / length;
      } else if (cornerX > cornerY) directionX = 1;
      else directionY = 1;

      const i = (y * width + x) * 4;
      image.data[i] = 128 - 127 * strength * directionX * Math.sign(fromMiddleX);
      image.data[i + 1] = 128 - 127 * strength * directionY * Math.sign(fromMiddleY);
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
