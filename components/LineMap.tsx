"use client";

import { useEffect, useRef, useState } from "react";
import { BRIDGE_REACH, bridgeShape, roundedPath, type Point } from "@/lib/lines";

// The metro lines behind a screen. Put it first inside a `.view` element: it
// measures where the stations (`.bead`) really are and draws the lines
// through them, so the lines fit every screen size.
//   home: the form's line, one line per example trip, "How it works"
//   pass: one line through the stations of a pane (waiting, messages)

type Line = { d: string; color: string };
// `bridges`: where the first tube rises over the other ones.
type Drawing = { width: number; height: number; wide: Line[]; tubes: Line[]; bridges?: Point[] };

const PHONE = "(max-width: 860px)";

export default function LineMap({ kind }: { kind: "home" | "pass" }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drawing, setDrawing] = useState<Drawing | null>(null);
  const [opening, setOpening] = useState(true); // the lines draw themselves once

  useEffect(() => {
    const view = svgRef.current?.parentElement;
    if (!view) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (view.offsetHeight > 0) setDrawing(kind === "home" ? drawHome(view) : drawPass(view));
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    document.fonts.ready.then(measure);
    const timer = setTimeout(() => setOpening(false), 2600);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [kind]);

  return (
    <>
      <svg
        ref={svgRef}
        aria-hidden="true"
        className={opening ? "net drawing" : "net"}
        viewBox={drawing ? `0 0 ${drawing.width} ${drawing.height}` : undefined}
      >
        {drawing && (
          <>
            <g className="big">
              {drawing.wide.map((line) => (
                <path key={line.color} d={line.d} stroke={line.color} />
              ))}
            </g>
            {drawing.tubes.map((line, index) => (
              <Tube key={index} {...line} />
            ))}
            {drawing.bridges?.map((middle, index) => (
              <Bridge key={index} middle={middle} color={drawing.tubes[0].color} />
            ))}
          </>
        )}
      </svg>
      {drawing?.bridges && <style>{climbs(drawing.tubes[0].d, drawing.bridges)}</style>}
      {drawing && (
        <div
          aria-hidden="true"
          className={drawing.bridges?.length ? "train ride climbs" : "train ride"}
          style={
            {
              offsetPath: `path("${drawing.tubes[0].d}")`,
              "--t": kind === "home" ? "17s" : "5s",
            } as React.CSSProperties
          }
        />
      )}
    </>
  );
}

// One glass tube: shadow, colour, darker underside, two soft glows, highlight.
function Tube({ d, color }: Line) {
  return (
    <g className="tube">
      <path className="d" pathLength={1} d={d} />
      <path className="c" pathLength={1} d={d} style={{ stroke: color }} />
      <path className="e" pathLength={1} d={d} />
      <path className="i" pathLength={1} d={d} />
      <path className="j" pathLength={1} d={d} />
      <path className="h" pathLength={1} d={d} />
    </g>
  );
}

// The same glass as a tube, rising towards the viewer over the line below it.
function Bridge({ middle, color }: { middle: Point; color: string }) {
  return (
    <g className="bridge">
      <path className="d" d={bridgeShape(middle, 4, 36, 15)} />
      <path style={{ fill: color }} d={bridgeShape(middle, 28, 35)} />
      <path className="e" d={bridgeShape([middle[0] + 1, middle[1]], 7, 0)} />
      <path className="i" d={bridgeShape(middle, 18, 23)} />
      <path className="j" d={bridgeShape(middle, 9, 12)} />
      <path className="g" d={bridgeShape(middle, 0, 20)} />
      <path className="h" d={bridgeShape([middle[0] - 1, middle[1]], 2.6, 4)} />
    </g>
  );
}

// Keyframes that lift the light at each bridge and set it down behind it. They
// run for as long as its ride, so a share of the time is a share of the way.
function climbs(d: string, bridges: Point[]): string {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const total = path.getTotalLength();
  // The line only ever goes down, so the way to a height can be searched.
  const share = (y: number) => {
    let low = 0;
    let high = total;
    while (high - low > 0.5) {
      const half = (low + high) / 2;
      if (path.getPointAtLength(half).y < y) low = half;
      else high = half;
    }
    return `${((low / total) * 100).toFixed(2)}%`;
  };
  const steps = (ground: string, top: string) =>
    bridges
      .map(([, y]) => `${share(y - BRIDGE_REACH)},${share(y + BRIDGE_REACH)}{${ground}}${share(y)}{${top}}`)
      .join("");
  // The light rides downwards, turned by 90 degrees: its own "up" is right.
  return (
    `@keyframes climb{0%,100%{transform:scale(1)}${steps("transform:scale(1)", "transform:scale(1.4)")}}` +
    `@keyframes climb-shadow{0%,100%{opacity:0;transform:none}${steps("opacity:0;transform:none", "opacity:1;transform:translate(5px,-7px)")}}`
  );
}

function measureIn(view: HTMLElement) {
  const box = view.getBoundingClientRect();
  return {
    width: box.width,
    height: box.height,
    phone: window.matchMedia(PHONE).matches,
    // The middle of every element that matches, from the view's top left corner.
    centers: (selector: string, root: Element = view): Point[] =>
      [...root.querySelectorAll(selector)].map((element) => {
        const r = element.getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      }),
    top: box.top,
  };
}

function drawHome(view: HTMLElement): Drawing {
  const { width: W, height: H, phone, centers, top } = measureIn(view);
  const pane = view.querySelector(".form")!.getBoundingClientRect();
  const how = centers(".how .bead");
  const tubes: Line[] = [];
  const bridges: Point[] = [];
  let downAt = 0; // where the form's line goes straight down (wide screens)

  if (phone) {
    const x = centers(".f > .bead")[0][0];
    const start = pane.top - top + 34;
    const end = pane.bottom - top + 34;
    tubes.push({
      color: "var(--teal)",
      d: roundedPath([[x, start], [x, end], [x + 44, end + 44], [W + 60, end + 44]], 34),
    });
    tubes.push({
      color: "var(--teal)",
      d: roundedPath([how[0], [how[0][0], how[2][1] + 130], [-60, how[2][1] + 190]], 44),
    });
  } else {
    const y = centers(".rail .bead")[0][1];
    const right = pane.right - Math.min(120, W * 0.085);
    const howY = how[0][1];
    const bend = 110;
    downAt = right;
    tubes.push({
      color: "var(--teal)",
      d: roundedPath(
        [[-60, y], [right - bend, y], [right, y + bend], [right, howY - bend], [right - bend, howY], [-60, howY]],
        64,
      ),
    });
  }

  view.querySelectorAll<HTMLElement>(".ex").forEach((example) => {
    const [first, , last] = centers(".bead", example);
    const d = phone
      ? roundedPath(
          [
            [-60, first[1] - 86],
            [first[0] - 20, first[1] - 86],
            [first[0], first[1] - 60],
            [first[0], last[1] + 20],
            [first[0] + 50, last[1] + 78],
            [W + 60, last[1] + 78],
          ],
          36,
        )
      : roundedPath(
          [[-60, first[1] + 136], [first[0] - 196, first[1] + 136], [first[0] - 60, first[1]], [W + 60, first[1]]],
          62,
        );
    tubes.push({ d, color: example.dataset.color ?? "var(--plum)" });
    if (!phone) bridges.push([downAt, first[1]]);
  });

  return {
    width: W,
    height: H,
    tubes,
    bridges,
    wide: [
      {
        color: "var(--big3)",
        d: roundedPath([[W * 0.52, -90], [W * 0.52, H * 0.03], [W * 0.78, H * 0.03 + W * 0.26], [W + 120, H * 0.03 + W * 0.26]], 160),
      },
      {
        color: "var(--big1)",
        d: roundedPath([[-120, H * 0.44], [W * 0.3, H * 0.44], [W * 0.62, H * 0.44 + W * 0.32], [W + 120, H * 0.44 + W * 0.32]], 200),
      },
      {
        color: "var(--big2)",
        d: roundedPath([[W * 0.1, H + 90], [W * 0.1, H * 0.86], [W * 0.4, H * 0.86 - W * 0.3], [W + 120, H * 0.86 - W * 0.3]], 200),
      },
    ],
  };
}

function drawPass(view: HTMLElement): Drawing {
  const { width: W, height: H, phone, centers, top } = measureIn(view);
  const start = view.querySelector(".glass")!.getBoundingClientRect().top - top + 34;
  const stations = centers(".bead");
  const [x, y] = stations[0];
  const lastY = stations[stations.length - 1][1];
  const d =
    phone && stations.length > 1
      ? roundedPath([[x, start], [x, lastY + 70], [x + 80, lastY + 150], [W + 60, lastY + 150]], 50)
      : roundedPath([[-60, y], [W + 60, y]]);

  return {
    width: W,
    height: H,
    tubes: [{ d, color: "var(--teal)" }],
    wide: [
      {
        color: "var(--big3)",
        d: roundedPath([[W * 0.7, -90], [W * 0.7, H * 0.4], [W * 0.4, H * 0.4 + W * 0.3], [-120, H * 0.4 + W * 0.3]], 180),
      },
    ],
  };
}
