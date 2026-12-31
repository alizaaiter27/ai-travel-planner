"use client";

import { useEffect, useRef, type RefObject } from "react";
import { canBend, lensMap } from "@/lib/glass-lens";

// Bends the line under the edge of a glass pane, in browsers that can.
export default function GlassLens({ paneRef }: { paneRef: RefObject<HTMLElement | null> }) {
  const imageRef = useRef<SVGFEImageElement>(null);

  useEffect(() => {
    const pane = paneRef.current;
    const image = imageRef.current;
    if (!pane || !image) return;

    const observer = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = pane;
      if (width === 0) return; // hidden
      if (!canBend()) {
        pane.style.backdropFilter = "";
        return;
      }
      image.setAttribute("href", lensMap(width, height));
      image.setAttribute("width", String(width));
      image.setAttribute("height", String(height));
      pane.style.backdropFilter = "url(#lens) saturate(1.6)";
    });
    observer.observe(pane);
    return () => observer.disconnect();
  }, [paneRef]);

  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage ref={imageRef} x="0" y="0" result="map" preserveAspectRatio="none" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="frost" />
        <feDisplacementMap in="frost" in2="map" scale="90" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
