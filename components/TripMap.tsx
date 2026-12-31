"use client";

import { APIProvider, ControlPosition, Map, useMap } from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MAP_STYLES } from "@/lib/google-maps/map-styles";
import { dayColor } from "@/lib/itinerary/day-colors";
import { useIsDark } from "@/lib/theme";
import type { Itinerary, Place } from "@/types/trip";

// A public browser key (restricted in Google Cloud to our websites and the
// Maps JavaScript API). NEXT_PUBLIC_ means Next.js puts it in browser code.
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

type MapStop = {
  placeId: string;
  day: number;
  number: number; // position within the day: 1, 2, 3…
  name: string;
  position: google.maps.LatLngLiteral;
};

type Props = {
  itinerary: Itinerary;
  places: Place[];
  visibleDay: number | null; // null = all days
  selectedPlaceId: string | null;
  onSelect: (placeId: string, day: number) => void;
};

export default function TripMap({ itinerary, places, visibleDay, selectedPlaceId, onSelect }: Props) {
  const [loadFailed, setLoadFailed] = useState(false);
  const dark = useIsDark();

  // Google reports key problems (e.g. this website isn't allowed for the key)
  // by calling a global window.gm_authFailure function, not through the
  // loader's onError, so listen for it too.
  useEffect(() => {
    const w = window as Window & { gm_authFailure?: () => void };
    w.gm_authFailure = () => {
      console.error("[map] Google Maps rejected the browser key for this website");
      setLoadFailed(true);
    };
    return () => {
      delete w.gm_authFailure;
    };
  }, []);

  if (!API_KEY || loadFailed) {
    return (
      <p className="map-off">
        The map isn’t available right now. The itinerary and its Google Maps
        links still work.
      </p>
    );
  }

  const stops = toMapStops(itinerary, places);

  return (
    <APIProvider apiKey={API_KEY} onError={() => setLoadFailed(true)}>
      {/* No mapId: Google only accepts our own colours without one. */}
      <Map
        defaultCenter={stops[0]?.position ?? { lat: 0, lng: 0 }}
        defaultZoom={13}
        gestureHandling="cooperative" // on phones, one finger scrolls the page, two move the map
        disableDefaultUI
        zoomControl
        zoomControlOptions={{ position: ControlPosition.RIGHT_CENTER }}
        clickableIcons={false}
        styles={dark ? MAP_STYLES.evening : MAP_STYLES.day}
        className="h-full w-full"
      >
        <DayLines
          stops={stops}
          visibleDay={visibleDay}
          selectedPlaceId={selectedPlaceId}
          onSelect={onSelect}
        />
        <Camera
          stops={stops.filter((stop) => visibleDay === null || stop.day === visibleDay)}
          selectedPlaceId={selectedPlaceId}
        />
      </Map>
    </APIProvider>
  );
}

type Pixel = { x: number; y: number };

// Our own layer on the map: one line per day and a station for each stop.
// React draws it; Google only tells us where each place is in pixels.
function DayLines({
  stops,
  visibleDay,
  selectedPlaceId,
  onSelect,
}: {
  stops: MapStop[];
  visibleDay: number | null;
  selectedPlaceId: string | null;
  onSelect: (placeId: string, day: number) => void;
}) {
  const map = useMap();
  const [pane, setPane] = useState<Element | null>(null);
  const [pixels, setPixels] = useState<Pixel[]>([]);
  // The latest stops, for Google's draw() calls that come at any time.
  const stopsRef = useRef(stops);
  useEffect(() => {
    stopsRef.current = stops;
  });

  useEffect(() => {
    if (!map) return;
    class Layer extends google.maps.OverlayView {
      onAdd() {
        // The pane above the map that receives clicks and taps.
        setPane(this.getPanes()?.overlayMouseTarget ?? null);
      }
      draw() {
        const projection = this.getProjection();
        setPixels(
          stopsRef.current.map((stop) => {
            const point = projection.fromLatLngToDivPixel(stop.position);
            return { x: point?.x ?? 0, y: point?.y ?? 0 };
          }),
        );
      }
      onRemove() {
        setPane(null);
      }
    }
    const layer = new Layer();
    layer.setMap(map);
    return () => layer.setMap(null);
  }, [map]);

  if (!pane || pixels.length !== stops.length) return null;

  const placed = stops.map((stop, index) => ({ ...stop, ...pixels[index] }));
  const days = [...new Set(stops.map((stop) => stop.day))];

  return createPortal(
    <>
      <svg className="ways" aria-hidden="true">
        {days.map((day) => {
          const points = placed
            .filter((stop) => stop.day === day)
            .map((stop) => `${stop.x},${stop.y}`)
            .join(" ");
          return (
            <g key={day} opacity={visibleDay === null || visibleDay === day ? 1 : 0.15}>
              <polyline points={points} stroke="var(--land)" strokeWidth={17} />
              <polyline points={points} stroke={dayColor(day)} strokeWidth={11} />
              <polyline points={points} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} />
            </g>
          );
        })}
      </svg>
      {placed.map((stop) => {
        const selected = stop.placeId === selectedPlaceId;
        const names = ["pin"];
        if (visibleDay === null) names.push("small");
        else if (visibleDay !== stop.day) names.push("off");
        if (selected) names.push("sel");
        return (
          <button
            key={stop.placeId}
            type="button"
            className={names.join(" ")}
            aria-label={`Day ${stop.day}, stop ${stop.number}: ${stop.name}`}
            aria-pressed={selected}
            style={
              {
                transform: `translate(${stop.x}px, ${stop.y}px)`,
                "--c": dayColor(stop.day),
              } as React.CSSProperties
            }
            onClick={() => onSelect(stop.placeId, stop.day)}
          >
            <span className="bead">{stop.number}</span>
          </button>
        );
      })}
    </>,
    pane,
  );
}

// Room for the day filter above, the zoom buttons on the right, and the
// stop's name and Google's logo below.
const PADDING = { top: 100, right: 88, bottom: 140, left: 50 };

// Moves the map: all visible stops fit when the day changes; a selected stop
// comes back into view if the visitor had moved the map away from it.
function Camera({ stops, selectedPlaceId }: { stops: MapStop[]; selectedPlaceId: string | null }) {
  const map = useMap();
  const shown = useRef<string | null>(null);
  const key = stops.map((s) => s.placeId).join(",");

  useEffect(() => {
    if (!map || stops.length === 0) return;
    if (shown.current !== key) {
      shown.current = key;
      if (stops.length === 1) {
        map.setCenter(stops[0].position);
        map.setZoom(15);
        return;
      }
      const bounds = new google.maps.LatLngBounds();
      for (const stop of stops) bounds.extend(stop.position);
      map.fitBounds(bounds, PADDING);
      return;
    }
    const selected = stops.find((s) => s.placeId === selectedPlaceId);
    if (selected && !map.getBounds()?.contains(selected.position)) map.panTo(selected.position);
    // `key` stands for `stops`, which is a new array on every render; without
    // it the map would jump back while the visitor drags it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, selectedPlaceId]);

  return null;
}

// Joins itinerary stops with their real coordinates from Google's place data.
function toMapStops(itinerary: Itinerary, places: Place[]): MapStop[] {
  const byId = new globalThis.Map(places.map((p) => [p.id, p]));
  return itinerary.days.flatMap((day) =>
    day.items.flatMap((item, index) => {
      const place = byId.get(item.placeId);
      if (!place) return [];
      return [
        {
          placeId: item.placeId,
          day: day.day,
          number: index + 1,
          name: item.placeName,
          position: place.location,
        },
      ];
    }),
  );
}
