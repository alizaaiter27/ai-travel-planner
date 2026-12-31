"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Message from "@/components/Message";

// Shown if loading a saved trip fails unexpectedly (e.g. the database is down).
export default function TripError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main>
      <Message title="We couldn’t load this trip">
        <p role="alert">Please try again in a moment.</p>
        <button type="button" className="go small" onClick={() => retry()}>
          Try again
        </button>
      </Message>
    </main>
  );
}
