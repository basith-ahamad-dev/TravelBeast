/**
 * Sample Sri Lanka tour data. Run: npm run db:seed:tours
 * Only creates what is missing, so it never overwrites edits made in the admin.
 * All prices are ILLUSTRATIVE and must be checked before selling.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

const db = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  }),
});

const categories = [
  ["cultural-heritage", "Cultural & Heritage"],
  ["wildlife-safari", "Wildlife & Safari"],
  ["hill-country", "Hill Country"],
  ["beaches-coastal", "Beaches & Coastal"],
  ["adventure", "Adventure"],
  ["island-tours", "Complete Island Tours"],
];

const photo = (n: number) => `/images/tours/TP-${n}.jpg`;

// name, location, lat, lng, photo (null until a real photo is uploaded), intro, attractions, activities
const places: [string, string, number, number, string | null, string, string[], string[]][] = [
  ["Colombo", "Western Province", 6.9271, 79.8612, photo(7), "Sri Lanka's busy commercial capital, where colonial landmarks, markets and a seafront promenade meet new towers.", ["Galle Face Green", "Gangaramaya Temple", "Pettah market"], ["City tour", "Street food", "Shopping"]],
  ["Negombo", "Western Province", 7.2084, 79.8358, null, "A relaxed beach town close to Bandaranaike International Airport, known for its fishing community and lagoon.", ["Negombo Lagoon", "Dutch Canal", "Fish market"], ["Beach walk", "Lagoon boat ride"]],
  ["Pinnawala", "Kegalle District", 7.3006, 80.3875, null, "Home of the Pinnawala Elephant Orphanage, where visitors can watch the herd, including at the river.", ["Elephant Orphanage", "Maha Oya river"], ["Elephant viewing from a distance"]],
  ["Kandy", "Central Province", 7.2906, 80.6337, photo(5), "The last royal capital, set around a lake in the hills and a UNESCO World Heritage city.", ["Temple of the Sacred Tooth Relic", "Kandy Lake", "Peradeniya Botanic Gardens"], ["Cultural dance show", "Lakeside walk"]],
  ["Dambulla", "Matale District", 7.8567, 80.6492, "/images/tours/dambulla.jpg", "Known for its hilltop cave temple filled with Buddha images and painted ceilings.", ["Dambulla Cave Temple", "Local produce market"], ["Temple visit", "Village experience"]],
  ["Sigiriya", "Matale District", 7.957, 80.7603, photo(4), "The ancient rock fortress rising above the plains, one of Sri Lanka's best-known sights.", ["Sigiriya Rock Fortress", "Water gardens", "Pidurangala Rock"], ["Rock climb", "Sunrise viewpoint hike"]],
  ["Nuwara Eliya", "Central Province", 6.9497, 80.7891, photo(8), "A cool highland town surrounded by tea estates and colonial-era buildings.", ["Tea estates and factories", "Gregory Lake", "Victoria Park"], ["Tea factory visit", "Estate walk"]],
  ["Ella", "Badulla District", 6.8667, 81.0466, photo(12), "A small hill village with big views, walking trails and the Nine Arch Bridge.", ["Nine Arch Bridge", "Little Adam's Peak", "Ella Rock"], ["Hiking", "Scenic train ride"]],
  ["Udawalawe", "Sabaragamuwa and Uva", 6.4389, 80.8882, null, "A national park around a large reservoir, well regarded for sightings of wild elephants.", ["Udawalawe National Park", "Elephant Transit Home"], ["Jeep safari", "Birdwatching"]],
  ["Yala", "Southern and Uva", 6.3724, 81.5185, photo(11), "Sri Lanka's most visited national park, home to leopards, elephants and many bird species.", ["Yala National Park", "Coastal scrub and lagoons"], ["Jeep safari", "Wildlife photography"]],
  ["Kataragama", "Monaragala District", 6.4135, 81.3346, null, "A pilgrimage town sacred to Buddhists, Hindus and Muslims.", ["Maha Devale", "Kiri Vehera stupa"], ["Evening ceremony visit"]],
  ["Mirissa", "Southern Province", 5.9483, 80.4716, photo(9), "A palm-lined southern bay popular for swimming, surfing and seasonal whale watching.", ["Mirissa Beach", "Coconut Tree Hill"], ["Whale watching (seasonal)", "Surfing"]],
  ["Unawatuna", "Galle District", 6.0098, 80.2496, null, "A sheltered, easy-going beach a short drive from Galle.", ["Unawatuna Bay", "Japanese Peace Pagoda"], ["Swimming", "Snorkelling when seas are calm"]],
  ["Galle", "Southern Province", 6.0267, 80.217, photo(10), "A walled seaside city whose Dutch-era fort is a UNESCO World Heritage Site.", ["Galle Fort", "Lighthouse", "Fort ramparts"], ["Walking tour", "Sunset on the ramparts"]],
  ["Bentota", "Galle District", 6.4214, 79.9975, null, "A west coast resort area where a river meets a long sandy beach.", ["Bentota Beach", "Bentota River", "Turtle conservation centres"], ["River safari", "Water sports (seasonal)"]],
];

type Day = [title: string, destination: string, activities: string];
type Tour = {
  title: string; slug: string; category: string; days: number; nights: number; popularity: number; cover: number; alt: string;
  short: string; overview: string; start: string; end: string; type: string; stops: string[]; itinerary: Day[]; included: string[]; extras: string[];
};

// Illustrative per-person rates by duration, for groups of 2, 4 and 6
const rates: Record<number, [number, number, number]> = { 4: [390, 350, 320], 5: [520, 470, 430], 7: [790, 720, 670], 10: [1150, 1080, 1000] };

const extraList: Record<string, { label: string; price: number; per: "person" | "group" }> = {
  dance: { label: "Kandyan cultural dance show", price: 15, per: "person" },
  village: { label: "Village experience with lunch", price: 25, per: "person" },
  train: { label: "Reserved train seats (subject to availability)", price: 20, per: "person" },
  cooking: { label: "Sri Lankan cookery class", price: 30, per: "person" },
  safari: { label: "Additional jeep safari (park fees extra)", price: 55, per: "group" },
  whale: { label: "Whale watching boat trip (November to April)", price: 45, per: "person" },
  river: { label: "Bentota river boat safari", price: 20, per: "person" },
};

const tours: Tour[] = [
  {
    title: "Sri Lanka Cultural Heritage Escape", slug: "sri-lanka-cultural-heritage-escape", category: "cultural-heritage", days: 4, nights: 3, popularity: 5,
    cover: 4, alt: "Sigiriya rock fortress and water gardens", start: "Colombo (airport pickup)", end: "Colombo (airport drop-off)", type: "Private cultural tour",
    short: "Royal Kandy, the Dambulla cave temple and Sigiriya's rock fortress in four days.",
    overview: "A compact introduction to Sri Lanka's heritage: elephants at Pinnawala, the Temple of the Sacred Tooth Relic in Kandy, cave paintings at Dambulla and the climb up Sigiriya.",
    stops: ["Colombo", "Pinnawala", "Kandy", "Dambulla", "Sigiriya"],
    itinerary: [
      ["Arrival, Pinnawala and Kandy", "Kandy", "Airport or Colombo pickup, a stop at Pinnawala to see the elephants, then on to Kandy for a lakeside evening."],
      ["Royal Kandy", "Kandy", "Visit the Temple of the Sacred Tooth Relic and explore the city. Optional cultural dance show in the evening."],
      ["Dambulla and Sigiriya", "Sigiriya", "Travel north to the Dambulla Cave Temple, then settle in near Sigiriya."],
      ["Lion Rock and departure", "Colombo", "Climb Sigiriya early, before the heat, then return to Colombo or the airport."],
    ],
    included: [], extras: ["dance", "village", "cooking"],
  },
  {
    title: "Hill Country & Scenic Train Journey", slug: "hill-country-scenic-train-journey", category: "hill-country", days: 5, nights: 4, popularity: 4,
    cover: 12, alt: "Blue train crossing the Nine Arch Bridge near Ella", start: "Colombo (airport pickup)", end: "Colombo (airport drop-off)", type: "Private scenic tour",
    short: "Tea estates, cool mountain air and one of the world's loveliest train rides.",
    overview: "From Kandy into the highlands: tea country around Nuwara Eliya, the train towards Ella and gentle hikes with wide views.",
    stops: ["Kandy", "Nuwara Eliya", "Ella"],
    itinerary: [
      ["Arrival and Kandy", "Kandy", "Pickup and drive to Kandy. Evening by the lake."],
      ["Into tea country", "Nuwara Eliya", "Visit the Temple of the Sacred Tooth Relic, then climb through tea estates to Nuwara Eliya, with a tea factory visit."],
      ["The hill-country train", "Ella", "Ride the train towards Ella, subject to seat availability and railway operations. Road transfer is the fallback."],
      ["Ella's viewpoints", "Ella", "Walk up Little Adam's Peak and visit the Nine Arch Bridge."],
      ["Departure", "Colombo", "Drive back to Colombo or the airport. This is a long travel day."],
    ],
    included: [], extras: ["train", "cooking", "dance"],
  },
  {
    title: "Wildlife & Safari Adventure", slug: "wildlife-safari-adventure", category: "wildlife-safari", days: 5, nights: 4, popularity: 3,
    cover: 11, alt: "Elephant and calf near safari jeeps", start: "Colombo (airport pickup)", end: "Colombo (airport drop-off)", type: "Private wildlife tour",
    short: "Elephants at Udawalawe, leopard country at Yala and a beach finish at Mirissa.",
    overview: "Two national parks, a sacred pilgrimage town and time by the sea. Wildlife sightings are natural events and cannot be guaranteed.",
    stops: ["Udawalawe", "Yala", "Kataragama", "Mirissa"],
    itinerary: [
      ["Arrival and Udawalawe", "Udawalawe", "Pickup and drive south-east to Udawalawe."],
      ["Udawalawe to Yala", "Yala", "Morning safari at Udawalawe (park and jeep fees as listed), then continue to the Yala area."],
      ["Yala and Kataragama", "Yala", "Safari in Yala, then an evening visit to the Kataragama sacred city."],
      ["To the south coast", "Mirissa", "Drive along the coast to Mirissa for an unhurried afternoon."],
      ["Departure", "Colombo", "Return to Colombo or the airport."],
    ],
    included: [], extras: ["safari", "whale", "cooking"],
  },
  {
    title: "Southern Beach & Coastal Escape", slug: "southern-beach-coastal-escape", category: "beaches-coastal", days: 5, nights: 4, popularity: 2,
    cover: 10, alt: "Galle Fort lighthouse above the sea", start: "Colombo (airport pickup)", end: "Colombo (airport drop-off)", type: "Private coastal tour",
    short: "Bentota, historic Galle and the bays of Unawatuna and Mirissa.",
    overview: "A relaxed run down the west and south coasts with river scenery, a walled colonial city and plenty of beach time.",
    stops: ["Bentota", "Galle", "Unawatuna", "Mirissa"],
    itinerary: [
      ["Arrival and Bentota", "Bentota", "Pickup and drive to Bentota. Beach evening."],
      ["River and beach", "Bentota", "Free morning, with an optional river boat safari."],
      ["Galle Fort", "Unawatuna", "Walk the ramparts and lanes of Galle Fort, then stay near Unawatuna."],
      ["Mirissa", "Mirissa", "Continue to Mirissa. Whale watching is optional in season."],
      ["Departure", "Colombo", "Return to Colombo or the airport."],
    ],
    included: [], extras: ["river", "whale", "cooking"],
  },
  {
    title: "Classic Sri Lanka Discovery", slug: "classic-sri-lanka-discovery", category: "island-tours", days: 7, nights: 6, popularity: 6,
    cover: 8, alt: "Tea pickers on a misty hill-country estate", start: "Colombo (airport pickup)", end: "Colombo (airport drop-off)", type: "Private round tour",
    short: "Ancient sites, tea country and Galle Fort: the island's highlights in one week.",
    overview: "A week linking the Cultural Triangle, Kandy, the highlands and the south coast. Some days involve long drives.",
    stops: ["Sigiriya", "Dambulla", "Kandy", "Nuwara Eliya", "Ella", "Galle"],
    itinerary: [
      ["Arrival and Sigiriya", "Sigiriya", "Pickup and drive to the Cultural Triangle."],
      ["Sigiriya and Dambulla", "Sigiriya", "Climb Sigiriya in the morning and visit the Dambulla Cave Temple."],
      ["Kandy", "Kandy", "Travel to Kandy and visit the Temple of the Sacred Tooth Relic."],
      ["Tea country", "Nuwara Eliya", "Drive into the highlands with a tea factory visit."],
      ["Ella", "Ella", "Continue to Ella, by train where seats are available."],
      ["South to Galle", "Galle", "Drive to the coast and explore Galle Fort."],
      ["Departure", "Colombo", "Return to Colombo or the airport."],
    ],
    included: [], extras: ["train", "dance", "village"],
  },
  {
    title: "Ultimate Sri Lanka Island Experience", slug: "ultimate-sri-lanka-island-experience", category: "island-tours", days: 10, nights: 9, popularity: 1,
    cover: 9, alt: "Palm-covered headland at Mirissa", start: "Negombo (airport pickup)", end: "Colombo (airport drop-off)", type: "Private round tour",
    short: "Ten days of heritage, highlands, safari, beaches and city life.",
    overview: "The fullest route: Negombo, the Cultural Triangle, Kandy, Ella, a Yala safari, the southern coast and a final day in Colombo.",
    stops: ["Negombo", "Sigiriya", "Kandy", "Ella", "Yala", "Mirissa", "Galle", "Colombo"],
    itinerary: [
      ["Arrival in Negombo", "Negombo", "Airport pickup and an easy first day by the beach."],
      ["To Sigiriya", "Sigiriya", "Drive to the Cultural Triangle."],
      ["Lion Rock", "Sigiriya", "Climb Sigiriya, with an optional village experience."],
      ["Kandy", "Kandy", "Travel to Kandy and visit the Temple of the Sacred Tooth Relic."],
      ["Through the highlands", "Ella", "Cross tea country to Ella, by train where seats are available."],
      ["Ella to Yala", "Yala", "Morning walk to the Nine Arch Bridge, then drive to Yala."],
      ["Safari and south coast", "Mirissa", "Early safari in Yala, then drive to Mirissa."],
      ["Beach and Galle", "Galle", "Beach morning, afternoon in Galle Fort."],
      ["Colombo", "Colombo", "Drive to Colombo for a city tour."],
      ["Departure", "Colombo", "Airport transfer."],
    ],
    included: [], extras: ["train", "village", "whale"],
  },
];

const inclusions = [
  "Airport pickup and drop-off",
  "Private air-conditioned transport",
  "English-speaking chauffeur-guide, subject to availability",
  "Accommodation in the selected category",
  "Daily breakfast",
];
const exclusions = [
  "International flight tickets",
  "Visa and ETA fees where applicable",
  "Travel insurance",
  "Personal expenses",
  "Lunches and dinners",
  "Optional activities",
  "Attraction entrance tickets and safari fees",
  "Train tickets unless selected",
  "Tips and gratuities",
];

async function main() {
  const cat: Record<string, string> = {};
  for (const [i, [slug, name]] of categories.entries())
    cat[slug] = (await db.tourCategory.upsert({ where: { slug }, update: {}, create: { slug, name, sortOrder: i } })).id;

  const placeId: Record<string, string> = {};
  const placePhoto: Record<string, string | null> = {};
  for (const [name, location, lat, lng, imageUrl, intro, attractions, activities] of places) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    const rec = await db.tourDestination.upsert({
      where: { slug },
      update: {},
      create: { slug, name, location, lat, lng, imageUrl, imageAlt: imageUrl ? `${name}, Sri Lanka` : null, intro, attractions, activities },
    });
    placeId[name] = rec.id;
    placePhoto[name] = imageUrl;
  }

  let created = 0;
  for (const t of tours) {
    if (await db.tourPackage.findUnique({ where: { slug: t.slug } })) continue;
    const [two, four, six] = rates[t.days];
    await db.tourPackage.create({
      data: {
        title: t.title, slug: t.slug, shortDescription: t.short, overview: t.overview, categoryId: cat[t.category],
        durationDays: t.days, durationNights: t.nights, minTravellers: 1, maxTravellers: 6,
        accommodation: "Standard hotels and guesthouses (3-star level)",
        roomSharing: "Twin or double sharing; single rooms on request",
        transport: "Private air-conditioned vehicle",
        mealPlan: "Bed and breakfast",
        tourType: t.type, startLocation: t.start, endLocation: t.end,
        languages: "English, subject to availability",
        coverUrl: photo(t.cover), coverAlt: t.alt, popularity: t.popularity, published: true,
        accommodationOptions: [
          { id: "standard", label: "Standard (3-star level)", perNight: 0 },
          { id: "superior", label: "Superior (4-star level)", perNight: 25 },
          { id: "luxury", label: "Luxury (5-star level)", perNight: 70 },
        ],
        roomOptions: [
          { id: "twin", label: "Twin or double sharing", perNight: 0 },
          { id: "triple", label: "Triple sharing", perNight: 0 },
          { id: "single", label: "Single rooms", perNight: 25 },
        ],
        extras: t.extras.map((id) => ({ id, ...extraList[id] })),
        pricingNotes: "Rates are per person in USD, exclude flights and entrance fees, and may change with travel dates and availability.",
        pricing: { create: [{ travellers: 2, pricePerPerson: two }, { travellers: 4, pricePerPerson: four }, { travellers: 6, pricePerPerson: six }] },
        stops: { create: t.stops.map((name, sortOrder) => ({ destinationId: placeId[name], sortOrder })) },
        days: {
          create: t.itinerary.map(([title, destination, activities], i) => ({
            dayNumber: i + 1, title, destination, activities,
            overnight: i === t.itinerary.length - 1 ? "" : destination,
            meals: i === 0 ? "Not included on arrival day" : "Breakfast",
            imageUrl: placePhoto[destination] ?? null,
          })),
        },
        inclusions: { create: [...inclusions, ...t.included].map((text, sortOrder) => ({ text, sortOrder })) },
        exclusions: { create: exclusions.map((text, sortOrder) => ({ text, sortOrder })) },
      },
    });
    created++;
  }
  console.log(`Tours seed complete: ${created} tour(s) created, ${places.length} destinations available.`);
}

main().finally(() => db.$disconnect());
