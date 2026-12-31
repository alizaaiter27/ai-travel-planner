"use client";

import { useState } from "react";
import type { Plan } from "@/lib/api/plan-client";
import { saveTripRequest } from "@/lib/api/trips-client";
import { rememberSavedTrip } from "@/lib/trips/saved-list";
import type { TripRequest } from "@/types/trip";

type Props = {
  request: TripRequest;
  plan: Plan;
};

type State =
  | { status: "idle" }
  | { status: "saving" }
  | { status: "saved"; url: string }
  | { status: "error"; message: string };

export default function SaveTripPanel({ request, plan }: Props) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [copied, setCopied] = useState(false);

  if (!plan.signature) return null; // saving isn't configured on the server

  async function handleSave() {
    setState({ status: "saving" });
    try {
      const id = await saveTripRequest(request, plan);
      const url = `${window.location.origin}/trips/${id}`;
      rememberSavedTrip({
        id,
        title: `${request.days}-day trip to ${plan.destinationName}`,
        savedAt: new Date().toISOString(),
      });
      setState({ status: "saved", url });
    } catch (error) {
      setState({ status: "error", message: error instanceof Error ? error.message : "Please try again." });
    }
  }

  async function handleCopy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the link is selectable in the box anyway.
    }
  }

  if (state.status === "saved") {
    return (
      <div className="glass keep" role="status">
        <p className="full">Trip saved. Anyone with this link can view it:</p>
        <input
          readOnly
          className="link"
          value={state.url}
          aria-label="Link to your saved trip"
          onFocus={(e) => e.currentTarget.select()}
        />
        <button type="button" className="go" onClick={() => handleCopy(state.url)}>
          {copied ? "Copied" : "Copy link"}
        </button>
        <a className="open" href={state.url}>
          Open
        </a>
      </div>
    );
  }

  return (
    <div className="glass keep">
      <p>Get a private link to open this plan later or share it.</p>
      <button
        type="button"
        className="go"
        onClick={handleSave}
        disabled={state.status === "saving"}
      >
        {state.status === "saving" ? "Saving…" : "Save trip"}
      </button>
      {state.status === "error" && (
        <p role="alert" className="bad">
          {state.message}
        </p>
      )}
    </div>
  );
}
