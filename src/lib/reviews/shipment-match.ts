import { realShipments, type RealShipment } from "@/lib/config/shipments";

const firstName = (name: string) => name.trim().split(/\s+/)[0]?.toLowerCase() ?? "";

/**
 * The real shipment (photos already covered, see config/shipments.ts) that
 * belongs to a review: same city and same first name, and only when exactly
 * one matches, so a photo never ends up next to the wrong customer.
 */
export function shipmentForReview(review: { author: string; city: string }): RealShipment | null {
  const city = review.city.trim().toLowerCase();
  if (!city) return null;
  const matches = realShipments.filter((s) => s.city.toLowerCase() === city && firstName(s.customer) === firstName(review.author));
  return matches.length === 1 && matches[0].photos.length ? matches[0] : null;
}
