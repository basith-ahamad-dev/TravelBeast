import { notFound } from "next/navigation";

// Any URL that matches no other route lands here, so visitors get the branded
// 404 page (with the site header and footer) instead of Next's bare default.
export default function CatchAll() {
  notFound();
}
