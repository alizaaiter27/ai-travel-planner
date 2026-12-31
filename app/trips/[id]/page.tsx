import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import ItineraryView from "@/components/ItineraryView";
import Message from "@/components/Message";
import PlaceCandidates from "@/components/PlaceCandidates";
import { getTrip } from "@/lib/trips/store";

// cache() makes getTrip run once per request even though both the metadata
// and the page need the trip.
const loadTrip = cache(getTrip);

export async function generateMetadata({ params }: PageProps<"/trips/[id]">): Promise<Metadata> {
  // If the database is down the page itself shows the error; the tab still
  // needs a title.
  const trip = await loadTrip((await params).id).catch(() => undefined);
  if (trip === undefined) return { title: "Trip", robots: { index: false, follow: false } };
  return {
    title: trip ? `${trip.request.days}-day trip to ${trip.plan.destinationName}` : "Trip not found",
    // Share links are private: keep them out of search engines.
    robots: { index: false, follow: false },
  };
}

// Not async: the trip is loaded inside <Suspense>, so the page frame shows
// right away and the trip streams in when the database answers.
export default function TripPage({ params }: PageProps<"/trips/[id]">) {
  return (
    <main>
      <Suspense
        fallback={
          <Message title="Opening your trip…">
            <p>It will be here in a moment.</p>
          </Message>
        }
      >
        {params.then(({ id }) => (
          <SavedTrip id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function SavedTrip({ id }: { id: string }) {
  const trip = await loadTrip(id);
  if (!trip) notFound(); // shows not-found.tsx

  const saved = new Date(trip.createdAt).toLocaleDateString("en", { dateStyle: "medium" });

  return (
    <ItineraryView
      itinerary={trip.plan.itinerary}
      places={trip.plan.places}
      budget={trip.request.budget}
      back={
        <>
          <Link className="back" href="/">
            Plan a new trip
          </Link>
          <p className="savedon">Saved on {saved}</p>
        </>
      }
    >
      <PlaceCandidates destinationName={trip.plan.destinationName} places={trip.plan.places} />
    </ItineraryView>
  );
}
