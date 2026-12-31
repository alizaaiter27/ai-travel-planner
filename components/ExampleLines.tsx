import Link from "next/link";
import { EXAMPLE_TRIP_PATH } from "@/lib/example-trip";

// First stops of two real plans made with this app (no made-up places, even
// here). Only Barcelona has a public link.
const EXAMPLES = [
  {
    title: "Barcelona, day 1",
    color: "var(--plum)",
    href: EXAMPLE_TRIP_PATH,
    stops: [
      ["09:30", "Mercat de Santa Caterina"],
      ["10:30", "Picasso Museum Barcelona"],
      ["13:00", "Fa Patxoca"],
    ],
  },
  {
    title: "Lisbon, day 1",
    color: "var(--ochre)",
    href: null,
    stops: [
      ["10:30", "Lisbon Cathedral"],
      ["12:00", "National Pantheon"],
      ["13:30", "Sant’Avó"],
    ],
  },
];

export default function ExampleLines() {
  return (
    <section className="lines" aria-label="Example trips">
      {EXAMPLES.map(({ title, color, href, stops }) => {
        const content = (
          <>
            <div>
              <h2>{title}</h2>
              <p>From a real plan</p>
              {href && <span className="more-l">See an example trip</span>}
            </div>
            <ol>
              {stops.map(([time, name]) => (
                <li key={name}>
                  <div className="bead" aria-hidden="true" />
                  <b>{time}</b>
                  <span>{name}</span>
                </li>
              ))}
            </ol>
          </>
        );
        // LineMap draws each line in the colour given by data-color.
        const props = {
          className: "ex",
          "data-color": color,
          style: { "--c": color } as React.CSSProperties,
        };
        return href ? (
          <Link key={title} href={href} {...props}>
            {content}
          </Link>
        ) : (
          <div key={title} {...props}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
