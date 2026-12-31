import Link from "next/link";
import SavedTripsLink from "@/components/SavedTripsLink";
import ThemeButton from "@/components/ThemeButton";
import { EXAMPLE_TRIP_PATH } from "@/lib/example-trip";

// Shown on every page (added in app/layout.tsx).
export default function SiteHeader() {
  return (
    <header className="top">
      <Link className="name" href="/">
        RIHLA
      </Link>
      <Link className="opt" href="/#how">
        How it works
      </Link>
      <SavedTripsLink />
      <Link href={EXAMPLE_TRIP_PATH}>Example trip</Link>
      <ThemeButton />
    </header>
  );
}
