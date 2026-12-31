"use client";

import { useRef, useState } from "react";
import { z } from "zod";
import { tripRequestSchema } from "@/lib/schemas/trip";
import {
  CURRENCIES,
  INTERESTS,
  MAX_DAYS,
  MAX_PREFERENCES_LENGTH,
  MIN_DAYS,
} from "@/lib/trip-options";
import GlassLens from "@/components/GlassLens";
import { CheckIcon, MinusIcon, PlusIcon } from "@/components/icons";
import type { Currency, Interest, TripRequest } from "@/types/trip";

// What the user has typed so far. Number fields are kept as strings
// because that's what <input> gives us; we convert them when validating.
type FormValues = {
  destination: string;
  days: string;
  budget: string;
  currency: Currency;
  interests: Interest[];
  preferences: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  destination: "",
  days: "3",
  budget: "",
  currency: "USD",
  interests: [],
  preferences: "",
};

// Turns Zod's error list into one message per field, e.g.
// { budget: "Enter a total budget greater than 0." }
function toFormErrors(error: z.ZodError<TripRequest>): FormErrors {
  const { fieldErrors } = z.flattenError(error);
  const errors: FormErrors = {};
  for (const [field, messages] of Object.entries(fieldErrors)) {
    if (messages?.[0]) errors[field as keyof FormValues] = messages[0];
  }
  return errors;
}

// Google Places is searched for the first few interests only (see
// MAX_INTEREST_QUERIES in lib/google-maps/places.ts), so the form says so
// and stops more being picked, instead of silently ignoring them.
const MAX_INTERESTS = 3;

type Props = {
  onSubmit: (request: TripRequest) => void;
};

// Each answer is a station on the line: it gets a tick when it's filled in.
export default function TripForm({ onSubmit }: Props) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const paneRef = useRef<HTMLFormElement>(null);

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined })); // being fixed
  }

  function toggleInterest(interest: Interest) {
    updateField(
      "interests",
      values.interests.includes(interest)
        ? values.interests.filter((i) => i !== interest)
        : [...values.interests, interest],
    );
  }

  function stepDays(change: number) {
    const days = Math.round(Number(values.days)) || MIN_DAYS;
    updateField("days", String(Math.min(MAX_DAYS, Math.max(MIN_DAYS, days + change))));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    // safeParse never throws: it returns either { success: true, data }
    // or { success: false, error }.
    const result = tripRequestSchema.safeParse(values);

    if (!result.success) {
      const nextErrors = toFormErrors(result.error);
      setErrors(nextErrors);
      // Move keyboard focus to the first invalid field.
      const firstField = Object.keys(nextErrors)[0];
      if (firstField) document.getElementById(firstField)?.focus();
      return;
    }

    setErrors({});
    // result.data is already cleaned up: text trimmed, numbers converted.
    onSubmit(result.data);
  }

  const interestsFull = values.interests.length >= MAX_INTERESTS;
  const done = {
    destination: values.destination.trim().length >= 2,
    days: Number(values.days) >= MIN_DAYS && Number(values.days) <= MAX_DAYS,
    budget: Number(values.budget) > 0,
  };
  // What a field needs so screen readers read its error with it.
  const invalid = (field: keyof FormValues) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });
  const messages = Object.entries(errors).filter(([, message]) => message);

  return (
    <form ref={paneRef} onSubmit={handleSubmit} noValidate className="glass form">
      <GlassLens paneRef={paneRef} />
      <div className="stops">
        <div className="f">
          <Station done={done.destination} />
          <label htmlFor="destination">Where to?</label>
          <input
            id="destination"
            type="text"
            placeholder="Lisbon, Portugal"
            autoComplete="off"
            value={values.destination}
            onChange={(e) => updateField("destination", e.target.value)}
            {...invalid("destination")}
          />
        </div>

        <div className="f">
          <Station done={done.days} />
          <label htmlFor="days">How many days?</label>
          <div className="pair">
            <button type="button" className="step" aria-label="One day less" onClick={() => stepDays(-1)}>
              <MinusIcon />
            </button>
            <input
              id="days"
              type="number"
              inputMode="numeric"
              min={MIN_DAYS}
              max={MAX_DAYS}
              value={values.days}
              onChange={(e) => updateField("days", e.target.value)}
              {...invalid("days")}
            />
            <button type="button" className="step" aria-label="One day more" onClick={() => stepDays(1)}>
              <PlusIcon />
            </button>
          </div>
        </div>

        <div className="f">
          <Station done={done.budget} />
          <label htmlFor="budget">Total budget</label>
          <div className="pair">
            <input
              id="budget"
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="300"
              value={values.budget}
              onChange={(e) => updateField("budget", e.target.value)}
              {...invalid("budget")}
            />
            <label htmlFor="currency" className="sr-only">
              Currency
            </label>
            <select
              id="currency"
              value={values.currency}
              // The options come from CURRENCIES, so the value is always a Currency.
              onChange={(e) => updateField("currency", e.target.value as Currency)}
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="send">
          <button type="submit" className="go">
            Plan my trip
          </button>
        </div>

        {/* On wide screens the stations sit on the line under the answers. */}
        <div className="rail" aria-hidden="true">
          <Station done={done.destination} />
          <Station done={done.days} />
          <Station done={done.budget} />
        </div>
      </div>

      <fieldset className="enjoy" aria-describedby={errors.interests ? "interests-error" : undefined}>
        <legend>
          What do you enjoy? Pick up to {MAX_INTERESTS} ({values.interests.length} chosen).
        </legend>
        <div className="chips">
          {INTERESTS.map((interest, index) => {
            const checked = values.interests.includes(interest);
            return (
              <label key={interest} className="chip">
                <input
                  // The first checkbox gets id="interests" so focus() can find the group.
                  id={index === 0 ? "interests" : undefined}
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && interestsFull}
                  onChange={() => toggleInterest(interest)}
                />
                {interest}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="more">
        <label htmlFor="preferences" className="sr-only">
          Anything else? (optional)
        </label>
        <textarea
          id="preferences"
          rows={1}
          placeholder="Anything else? Vegetarian food, slow mornings…"
          value={values.preferences}
          onChange={(e) => updateField("preferences", e.target.value)}
          {...invalid("preferences")}
        />
        <p>
          For activities and meals. Hotels and travel aren’t included. Usually
          takes 15 to 45 seconds.
        </p>
        {values.preferences.length > MAX_PREFERENCES_LENGTH * 0.8 && (
          <p className="count">
            {values.preferences.length} of {MAX_PREFERENCES_LENGTH} characters
          </p>
        )}
      </div>

      <div role="alert" className={messages.length > 0 ? "errs" : undefined}>
        {messages.map(([field, message]) => (
          <p key={field} id={`${field}-error`}>
            {message}
          </p>
        ))}
      </div>

      {/* On narrow screens the button comes last, after all questions. */}
      <button type="submit" className="go late">
        Plan my trip
      </button>
    </form>
  );
}

function Station({ done }: { done: boolean }) {
  return (
    <span className={done ? "bead ok" : "bead"} aria-hidden="true">
      <CheckIcon />
    </span>
  );
}
