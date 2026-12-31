// One colour per day, used by the itinerary, the budget bar and the map, so a
// colour always means the same day. The values are in app/globals.css (they
// change in the evening colours) and repeat after 7 days.
const DAY_COLOR_COUNT = 7;

export function dayColor(day: number): string {
  return `var(--day-${((day - 1) % DAY_COLOR_COUNT) + 1})`;
}
