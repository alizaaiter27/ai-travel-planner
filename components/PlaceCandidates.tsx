import { ChevronRightIcon } from "@/components/icons";
import { shortAddress } from "@/lib/format";
import type { Place, PlaceCategory } from "@/types/trip";

type Props = {
  destinationName: string;
  places: Place[];
};

const SECTIONS: { category: PlaceCategory; title: string }[] = [
  { category: "attraction", title: "Things to do" },
  { category: "restaurant", title: "Places to eat" },
];

export default function PlaceCandidates({ destinationName, places }: Props) {
  return (
    // <details> is a built-in show/hide control: keyboard and screen-reader
    // friendly with no JavaScript.
    <details>
      <summary>
        <ChevronRightIcon />
        <h2>All {places.length} real places we considered</h2>
      </summary>
      <p className="note">
        From Google Places in {destinationName}. Your plan uses only places from
        this list.
      </p>
      <div className="two">
        {SECTIONS.map(({ category, title }) => {
          const inSection = places.filter((place) => place.category === category);
          return (
            <section key={category} aria-labelledby={`places-${category}`}>
              <h3 id={`places-${category}`}>
                {title} ({inSection.length})
              </h3>
              {inSection.length === 0 ? (
                <p>None found.</p>
              ) : (
                <ul>
                  {inSection.map((place) => (
                    <PlaceRow key={place.id} place={place} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </details>
  );
}

function PlaceRow({ place }: { place: Place }) {
  return (
    <li>
      <b>{place.name}</b>
      <p>
        {place.primaryType && `${formatType(place.primaryType)}, `}
        {shortAddress(place.address)}
      </p>
      {place.googleMapsUri && (
        <a href={place.googleMapsUri} target="_blank" rel="noopener noreferrer">
          Google Maps
          <span className="sr-only"> for {place.name} (opens in a new tab)</span>
        </a>
      )}
    </li>
  );
}

// "art_museum" → "Art museum"
function formatType(type: string): string {
  const words = type.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
