import { formatMoney } from "@/lib/format";
import type { BudgetSummary as Summary } from "@/lib/itinerary/budget";
import { dayColor } from "@/lib/itinerary/day-colors";

type Props = {
  summary: Summary;
  currency: string;
};

export default function BudgetSummary({ summary, currency }: Props) {
  const over = summary.remaining < 0;
  // Full bar = the budget, or the whole plan when that costs more.
  const full = Math.max(summary.budget, summary.estimatedTotal);

  return (
    <section className="money" aria-label="Budget estimate">
      <div className="sum">
        <span>
          Plan <b>~{formatMoney(summary.estimatedTotal, currency)}</b>
        </span>
        <span>
          Your budget <b>{formatMoney(summary.budget, currency)}</b>
        </span>
        <span className={over ? "over" : "left"}>
          {over ? "Over by" : "Left over"}{" "}
          <b>~{formatMoney(Math.abs(summary.remaining), currency)}</b>
        </span>
      </div>

      {/* One piece per day, in the day's colour. */}
      <div
        className="glass gauge"
        role="meter"
        aria-label="Share of budget used by the plan estimate"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(summary.usedPercent, 100)}
        aria-valuetext={`${summary.usedPercent}% of your budget`}
      >
        {summary.days
          .filter((day) => day.estimatedTotal > 0)
          .map((day) => (
            <i
              key={day.day}
              style={
                {
                  "--c": dayColor(day.day),
                  width: `${(day.estimatedTotal / full) * 100}%`,
                } as React.CSSProperties
              }
            />
          ))}
      </div>

      <p className="note">
        For one person: the activities and meals in this plan. Accommodation
        and transport aren’t included.
        {summary.unknownCount > 0 &&
          ` ${summary.unknownCount} ${summary.unknownCount === 1 ? "stop has no cost estimate and isn’t" : "stops have no cost estimate and aren’t"} counted.`}
      </p>
    </section>
  );
}
