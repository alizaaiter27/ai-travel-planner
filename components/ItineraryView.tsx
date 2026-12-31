"use client";

import { useRef, useState } from "react";
import BudgetSummary from "@/components/BudgetSummary";
import TripMap from "@/components/TripMap";
import { formatCost, formatDuration, formatMoney, shortAddress } from "@/lib/format";
import { summarizeBudget } from "@/lib/itinerary/budget";
import { dayColor } from "@/lib/itinerary/day-colors";
import type { Itinerary, ItineraryItem, Place } from "@/types/trip";

type Props = {
  itinerary: Itinerary;
  // The real places the plan was built from, used for addresses, links, and the map.
  places: Place[];
  // The traveler's total budget, for the budget summary.
  budget: number;
  // Shown above the title: the way back, and when the trip was saved.
  back: React.ReactNode;
  // Shown under the days: saving, and the list of places.
  children?: React.ReactNode;
};

export default function ItineraryView({ itinerary, places, budget, back, children }: Props) {
  // Shared by the map and the list, so selecting in one highlights the other.
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [visibleDay, setVisibleDay] = useState<number | null>(null); // null = all days
  const mapRef = useRef<HTMLDivElement>(null);

  const dayCount = itinerary.days.length;
  const placesById = new Map(places.map((place) => [place.id, place]));
  // All totals are calculated here in code, not by the AI.
  const summary = summarizeBudget(itinerary, budget);

  function select(placeId: string, day: number) {
    setSelectedPlaceId(placeId);
    setVisibleDay(day);
  }

  // Clicked in the list: highlight it and make sure the map shows it.
  function selectFromList(placeId: string, day: number) {
    select(placeId, day);
    // On narrow screens the map sits above the list, out of view.
    if (window.matchMedia("(max-width: 860px)").matches) {
      mapRef.current?.scrollIntoView({ block: "center" });
    }
  }

  // Clicked on the map: highlight the stop and scroll it into view in the
  // list. Not on narrow screens, where that would scroll the map away.
  function selectFromMap(placeId: string, day: number) {
    select(placeId, day);
    if (window.matchMedia("(max-width: 860px)").matches) return;
    document
      .querySelector(`[data-place-id="${CSS.escape(placeId)}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }

  const selected = itinerary.days
    .flatMap((day) => day.items.map((item) => ({ item, day: day.day })))
    .find(({ item }) => item.placeId === selectedPlaceId);

  return (
    <div className="plan">
      <div className="lead">
        {back}
        <h1>
          Your {dayCount}-day plan for {itinerary.destination}
        </h1>
        <p className="note">
          Suggested by AI, using only real places from Google. Costs are rough
          estimates; prices, opening hours, and availability aren’t guaranteed,
          so check before you go.
        </p>
        <BudgetSummary summary={summary} currency={itinerary.currency} />
      </div>

      <div className="mapcol">
        <div ref={mapRef} className="map">
          <TripMap
            itinerary={itinerary}
            places={places}
            visibleDay={visibleDay}
            selectedPlaceId={selectedPlaceId}
            onSelect={selectFromMap}
          />
          <DayFilter
            days={itinerary.days.map((day) => day.day)}
            visibleDay={visibleDay}
            onChange={(day) => {
              setVisibleDay(day);
              setSelectedPlaceId(null);
            }}
          />
          <div className={selected ? "glass tell" : "glass tell away"} role="status">
            {selected && (
              <>
                <b>{selected.item.placeName}</b>
                <p>
                  Day {selected.day}, {selected.item.time},{" "}
                  {formatCost(selected.item.estimatedCost, itinerary.currency)}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="rest">
        <ol className="days">
          {itinerary.days.map((day, index) => {
            const dimmed = visibleDay !== null && visibleDay !== day.day;
            const color = dayColor(day.day);
            return (
              <li
                key={day.day}
                className={dimmed ? "day dim" : "day"}
                style={{ "--c": color, "--dc": color } as React.CSSProperties}
              >
                <span className="pipe" aria-hidden="true" />
                <h2>
                  Day {day.day}: {day.theme}
                </h2>
                <p className="tot">
                  ~{formatMoney(summary.days[index].estimatedTotal, itinerary.currency)} estimated
                </p>
                <ol>
                  {day.items.map((item, itemIndex) => (
                    <Stop
                      key={item.placeId}
                      item={item}
                      day={day.day}
                      number={itemIndex + 1}
                      place={placesById.get(item.placeId)}
                      currency={itinerary.currency}
                      selected={item.placeId === selectedPlaceId}
                      onSelect={() => selectFromList(item.placeId, day.day)}
                    />
                  ))}
                </ol>
              </li>
            );
          })}
        </ol>
        {children}
      </div>
    </div>
  );
}

function DayFilter({
  days,
  visibleDay,
  onChange,
}: {
  days: number[];
  visibleDay: number | null;
  onChange: (day: number | null) => void;
}) {
  return (
    <div role="group" aria-label="Show on map" className="glass dayfilter">
      <button type="button" aria-pressed={visibleDay === null} onClick={() => onChange(null)}>
        All days
      </button>
      {days.map((day) => (
        <button
          key={day}
          type="button"
          aria-pressed={day === visibleDay}
          onClick={() => onChange(day)}
        >
          <i aria-hidden="true" style={{ "--c": dayColor(day) } as React.CSSProperties} />
          Day {day}
        </button>
      ))}
    </div>
  );
}

function Stop({
  item,
  day,
  number,
  place,
  currency,
  selected,
  onSelect,
}: {
  item: ItineraryItem;
  day: number;
  number: number;
  place: Place | undefined;
  currency: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const category = item.category === "attraction" ? "Attraction" : "Restaurant";

  return (
    <li className="stop" data-place-id={item.placeId} aria-current={selected}>
      {/* The number matches the marker on the map. */}
      <span className="bead" aria-hidden="true">
        {number}
      </span>
      <div>
        {/* The button's click area covers the whole stop (see .pick::after). */}
        <button
          type="button"
          className="pick"
          onClick={onSelect}
          aria-pressed={selected}
          aria-label={`${item.time} ${item.placeName}: show on the map (day ${day}, stop ${number})`}
        >
          <time>{item.time}</time>
          {item.placeName}
        </button>
        <p>{item.reason}</p>
        <div className="fact">
          {category}, {formatDuration(item.durationMinutes)},{" "}
          {formatCost(item.estimatedCost, currency)}
          {place && (
            <span className="where">
              {shortAddress(place.address)}
              {place.googleMapsUri && (
                <a href={place.googleMapsUri} target="_blank" rel="noopener noreferrer">
                  Google Maps
                  <span className="sr-only"> for {item.placeName} (opens in a new tab)</span>
                </a>
              )}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
