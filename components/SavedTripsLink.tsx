"use client";

import Link from "next/link";
import { useSavedTrips } from "@/lib/trips/saved-list";

// Only shown when this browser has saved trips; otherwise it leads nowhere.
export default function SavedTripsLink() {
  if (useSavedTrips().length === 0) return null;
  return (
    <Link className="opt" href="/#saved">
      Your saved trips
    </Link>
  );
}
