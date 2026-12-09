/** Directions to a place: by coordinates when the place has a map pin, otherwise by name. */
export const directions = (place: { name: string; lat: number | null; lng: number | null }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${place.lat != null && place.lng != null ? `${place.lat},${place.lng}` : encodeURIComponent(`${place.name}, Sri Lanka`)}`;

export const why = [
  ["Plans built around you", "Every package is a starting point. Tell us your pace, interests and budget and we will adjust the route."],
  ["Clear details", "See what is included and what is not before you enquire."],
  ["No surprise bookings", "An enquiry never books or charges you. Your trip is confirmed only after you and our team agree the details."],
  ["Talk to a person", "Follow up any enquiry by WhatsApp or email and ask questions before you decide."],
];

export const seasons = [
  ["December to April", "South and west coasts, hill country", "The drier, popular months for southern beaches and walks inland."],
  ["November to April", "Mirissa", "The usual whale-watching season. Sightings are never guaranteed."],
  ["February to July", "Yala and Udawalawe", "Drier months often make wildlife easier to spot. Parts of Yala may close for some weeks around September and October."],
  ["May to September", "East coast and Cultural Triangle", "The south-west monsoon brings rain to the south and west while the east is usually sunny."],
];

export const tips = [
  ["Entry requirements", "Check the official Sri Lanka ETA and visa rules for your nationality before you book flights."],
  ["Dress for temples", "Cover shoulders and knees, and expect to remove shoes and hats at religious sites."],
  ["Pack layers", "The coast is hot and humid; Nuwara Eliya can be cool, especially at night."],
  ["Money", "The currency is the Sri Lankan rupee. Carry some cash for tips, tuk-tuks and small shops."],
  ["Train seats", "Hill-country trains can sell out, and seats are subject to availability."],
  ["Respect wildlife", "Keep your distance, never feed animals and choose responsible operators."],
];

export const faqs = [
  ["Is an enquiry a confirmed booking?", "No. We first check availability and confirm the details with you. A booking is confirmed only after our team approves it."],
  ["How do I get a quote?", "Send an enquiry, or contact us on WhatsApp, by email or by phone."],
  ["Are international flights included?", "No. International flights, visa or ETA fees and travel insurance are not included."],
  ["Can I change the itinerary?", "Yes. Add your requests to the enquiry or use the custom tour request."],
  ["Which hotels will we stay in?", "Packages list an accommodation category. Hotel names are given only once they have been confirmed."],
  ["Can you arrange a guide in my language?", "Ask in your enquiry. Guide languages depend on availability."],
];
