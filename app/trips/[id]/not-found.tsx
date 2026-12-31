import Link from "next/link";
import Message from "@/components/Message";

export default function TripNotFound() {
  return (
    <main>
      <Message title="Trip not found">
        <p>This link doesn’t match a saved trip. Check that you copied the whole link.</p>
        <Link className="go small" href="/">
          Plan a new trip
        </Link>
      </Message>
    </main>
  );
}
