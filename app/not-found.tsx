import type { Metadata } from "next";
import Link from "next/link";
import Message from "@/components/Message";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main>
      <Message title="Page not found">
        <p>There is nothing at this address.</p>
        <Link className="go small" href="/">
          Plan a trip
        </Link>
      </Message>
    </main>
  );
}
