import { db } from "@/lib/db";
import { handle, parseBody, ok, rateLimit, clientIp } from "@/lib/api";
import { HttpError } from "@/lib/auth";
import { enquirySchema } from "@/lib/tour-validation";
import { quote, usd } from "@/lib/tour-pricing";
import { enquiryReference, notifyAdmin, pricingConfig } from "@/server/tours";

// Public: tour enquiry or custom tour request. This is never a confirmed booking.
export const POST = handle(async (req) => {
  rateLimit(`tour:${clientIp(req)}`, 5, 10 * 60_000);
  const input = await parseBody(req, enquirySchema);
  if (input.website) return ok({ reference: enquiryReference() }); // honeypot

  const tour = input.tourId
    ? await db.tourPackage.findFirst({ where: { id: input.tourId, published: true }, include: { pricing: true } })
    : null;
  if (input.tourId && !tour) throw new HttpError(404, "That tour is no longer available.");

  const q = tour ? quote(pricingConfig(tour), input) : null;
  const estimate = q && q.onRequest === null ? `${usd(q.total)} (${usd(q.perPerson)} per person)` : "On request";
  const details = {
    tour: tour?.title ?? "Custom tour request",
    adults: input.adults,
    children: input.children,
    travelDate: input.travelDate || "Flexible",
    duration: input.duration || (tour ? `${tour.durationDays} days / ${tour.durationNights} nights` : "To be discussed"),
    accommodation: q?.accommodation ?? "To be discussed",
    room: q?.room ?? "To be discussed",
    extras: q?.extras.map((e) => e.label).join(", ") || "None",
    estimate,
  };
  const reference = enquiryReference();
  await db.inquiry.create({
    data: {
      reference,
      name: input.name,
      email: input.email,
      phone: input.whatsapp,
      message: input.message || "No additional requirements.",
      tourId: tour?.id ?? null,
      details,
    },
  });
  await notifyAdmin(
    `New tour enquiry ${reference}: ${details.tour}`,
    [`Reference: ${reference}`, `Name: ${input.name}`, `Email: ${input.email}`, `WhatsApp: ${input.whatsapp}`, ...Object.entries(details).map(([k, v]) => `${k}: ${v}`), "", input.message].join("\n"),
  );
  const { estimate: _internal, ...shared } = details; // prices are not shown to visitors
  return ok({ reference, details: shared }, 201);
});
