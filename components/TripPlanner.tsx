"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import ItineraryView from "@/components/ItineraryView";
import LineMap from "@/components/LineMap";
import PlaceCandidates from "@/components/PlaceCandidates";
import SaveTripPanel from "@/components/SaveTripPanel";
import TripForm from "@/components/TripForm";
import { CheckIcon } from "@/components/icons";
import { fetchPlan, PlanRequestError, type Plan } from "@/lib/api/plan-client";
import type { TripRequest } from "@/types/trip";

type PlanError = {
  message: string;
  canRetry: boolean;
};

// The plan opens as "/?plan", so the browser's back button returns to the
// form instead of leaving the site.
const PLAN_PARAM = "plan";

// Owns the planning flow: form → waiting → plan (or the form with an error).
// `children` are the rest of the home page, shown only with the form.
export default function TripPlanner({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  // The plan together with the request that produced it (for the budget).
  const [result, setResult] = useState<{ plan: Plan; request: TripRequest } | null>(null);
  const [error, setError] = useState<PlanError | null>(null);
  // The last request, so "Try again" can resend it. A ref (not state) because
  // changing it doesn't need to redraw anything.
  const lastRequest = useRef<TripRequest | null>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const view = loading ? "wait" : planOpen && result ? "plan" : "home";

  // Move keyboard and screen reader users to what just appeared.
  useEffect(() => {
    if (view === "plan") planRef.current?.focus({ preventScroll: true });
  }, [view]);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  async function handlePlan(request: TripRequest) {
    lastRequest.current = request;
    changeScreen(() => {
      setLoading(true);
      setError(null);
    });

    try {
      const plan = await fetchPlan(request);
      if (!new URLSearchParams(window.location.search).has(PLAN_PARAM)) {
        window.history.pushState(null, "", `?${PLAN_PARAM}`);
      }
      changeScreen(() => {
        setResult({ plan, request });
        setPlanOpen(true);
        setLoading(false);
      });
    } catch (err) {
      changeScreen(() => {
        setError(
          err instanceof PlanRequestError
            ? { message: err.message, canRetry: err.canRetry }
            : { message: "Something unexpected went wrong. Please try again.", canRetry: true },
        );
        setLoading(false);
      });
    }
  }

  function reopenPlan() {
    window.history.pushState(null, "", `?${PLAN_PARAM}`);
  }

  function handleAddressChange(open: boolean) {
    if (open === planOpen) return;
    if (result) changeScreen(() => setPlanOpen(open));
    else setPlanOpen(open);
  }

  return (
    <>
      <Suspense fallback={null}>
        <WatchAddress onChange={handleAddressChange} />
      </Suspense>

      {/* Hidden, not removed: the answers stay in the form. */}
      <div className="view" hidden={view !== "home"}>
        <LineMap kind="home" />
        <section className="hero">
          <h1>
            Plan a trip
            <br />
            with real places
          </h1>
          {result && (
            <button type="button" className="txt resume" onClick={reopenPlan}>
              Back to your plan for {result.plan.itinerary.destination}
            </button>
          )}
          {error && (
            <div ref={errorRef} tabIndex={-1} role="alert" className="glass trouble">
              <div>
                <b>We couldn’t plan this trip</b>
                <p>{error.message}</p>
              </div>
              {error.canRetry && (
                <button
                  type="button"
                  className="go small"
                  onClick={() => lastRequest.current && handlePlan(lastRequest.current)}
                >
                  Try again
                </button>
              )}
            </div>
          )}
          <TripForm onSubmit={handlePlan} />
        </section>
        {children}
      </div>

      {view === "wait" && <Waiting />}

      {view === "plan" && result && (
        <div ref={planRef} tabIndex={-1} role="region" aria-label="Your trip">
          <ItineraryView
            itinerary={result.plan.itinerary}
            places={result.plan.places}
            budget={result.request.budget}
            back={
              <button type="button" className="back" onClick={() => window.history.pushState(null, "", "/")}>
                Plan a new trip
              </button>
            }
          >
            <SaveTripPanel request={result.request} plan={result.plan} />
            <PlaceCandidates
              destinationName={result.plan.destinationName}
              places={result.plan.places}
            />
          </ItineraryView>
        </div>
      )}
    </>
  );
}

// Tells the planner when "?plan" comes or goes (back button, header links).
// Apart, inside <Suspense>, so the rest of the page can still be prebuilt.
function WatchAddress({ onChange }: { onChange: (open: boolean) => void }) {
  const open = useSearchParams().has(PLAN_PARAM);
  useEffect(() => {
    onChange(open);
    // Only the address matters; onChange is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return null;
}

// Swaps screens with a short fade where the browser can, and starts the new
// screen at its top (unless a link asks for a place on the page).
function changeScreen(update: () => void) {
  const run = () => {
    flushSync(update);
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("startViewTransition" in document && !calm) document.startViewTransition(run);
  else queueMicrotask(run); // flushSync isn't allowed inside an effect
}

// What the server does, in order, with roughly when each step starts.
// The server doesn't report progress, so the active step is a time-based
// estimate; the last step is never shown as finished — the plan appearing
// is the real "done".
const LOADING_STEPS = [
  { label: "Finding real places", startsAt: 0 },
  { label: "Arranging your days with AI", startsAt: 6 },
  { label: "Checking the plan and adding up costs", startsAt: 30 },
];

function Waiting() {
  // Counts seconds while waiting: a plan takes 15–45 s, and a visible
  // counter shows the page is still working rather than frozen.
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer); // stop counting when loading ends
  }, []);

  const activeIndex = LOADING_STEPS.findLastIndex((step) => seconds >= step.startsAt);

  return (
    <div className="view wait">
      <LineMap kind="pass" />
      {/* Only this static line is announced, not every tick of the counter. */}
      <h1 role="status">Planning your trip…</h1>
      <div className="glass" aria-hidden="true">
        <ol>
          {LOADING_STEPS.map((step, index) => {
            const done = index < activeIndex;
            return (
              <li key={step.label} className={done ? "ok" : index === activeIndex ? "on" : undefined}>
                <span className={done ? "bead ok" : "bead"}>{done ? <CheckIcon /> : index + 1}</span>
                {step.label}
              </li>
            );
          })}
        </ol>
        <p className="sec">{seconds} seconds. It usually takes 15 to 45.</p>
      </div>
    </div>
  );
}
