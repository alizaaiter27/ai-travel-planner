"use client";

import Link from "next/link";
import { forgetSavedTrip, useSavedTrips } from "@/lib/trips/saved-list";

// "Your saved trips" on the home page: trips saved from this browser.
export default function RecentTrips() {
  const trips = useSavedTrips();
  if (trips.length === 0) return null;

  return (
    <section className="saved" id="saved" aria-labelledby="saved-heading">
      <h2 id="saved-heading">Your saved trips</h2>
      <ul className="glass">
        {trips.map((trip) => (
          <li key={trip.id}>
            <Link href={`/trips/${trip.id}`}>{trip.title}</Link>
            <time dateTime={trip.savedAt}>
              {new Date(trip.savedAt).toLocaleDateString("en", { dateStyle: "medium" })}
            </time>
            <button
              type="button"
              className="txt"
              onClick={() => forgetSavedTrip(trip.id)}
              aria-label={`Remove ${trip.title} from this list`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
