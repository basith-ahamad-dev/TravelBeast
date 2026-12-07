/** Places from the TravelBeast brochure. Names, text and photos are editable in Admin once seeded;
 *  distance and themes are read from here (matched by slug). */
export const themes = ["Beach", "Mountain", "Adventure", "Heritage", "Culture", "Wildlife"] as const;
export type Theme = (typeof themes)[number];

export type Place = { slug: string; name: string; province: string; km: number; themes: Theme[]; photos: number; text: string };

type Row = [slug: string, name: string, province: string, km: number, themes: string, photos: number, text: string];

const rows: Row[] = [
  ["mirissa", "Mirissa", "Southern", 160, "Beach,Wildlife", 6, "Golden coves, whale watching trips and the famous Coconut Tree Hill."],
  ["blue-island", "Blue Island", "Southern", 180, "Beach,Adventure", 5, "A tiny green island joined to the shore by a sandbar, with turquoise water on both sides and camping on the rocks."],
  ["hiriketiya", "Hiriketiya", "Southern", 175, "Beach,Adventure", 6, "A horseshoe bay loved by surfers, with palm swings and an easy, laid-back beach life."],
  ["hikkaduwa", "Hikkaduwa", "Southern", 125, "Beach,Wildlife", 5, "Lively beaches where sea turtles come close to shore, with beach swings and coral water."],
  ["weligama", "Weligama", "Southern", 150, "Beach,Adventure", 5, "A long sandy bay that is one of the island's favourite places to learn to surf."],
  ["talpe", "Talpe", "Southern", 135, "Beach,Culture", 6, "Natural rock pools, quiet palm-lined shores and traditional stilt fishermen."],
  ["galle", "Galle", "Southern", 125, "Heritage,Beach,Culture", 5, "The old Dutch fort, its lighthouse and lamp-lit streets full of cafés and boutiques."],
  ["leisure-land", "Leisure Land", "Southern", 125, "Adventure", 6, "A forest water park with natural-style pools, slides and rope challenges."],
  ["unawatuna", "Unawatuna", "Southern", 130, "Beach,Culture", 6, "Leaning palms, calm swimming and beach restaurants lit by lanterns after dark."],
  ["tangalle", "Tangalle", "Southern", 190, "Beach", 6, "Wide, peaceful beaches and rocky headlands for travellers who want to slow down."],
  ["matara", "Matara", "Southern", 165, "Beach,Heritage,Culture", 6, "A coastal city with an island temple reached by footbridge and a classic lighthouse."],
  ["ahangama", "Ahangama", "Southern", 140, "Beach,Adventure", 5, "Surf breaks, rope swings and stylish beach cafés beside bright turquoise water."],
  ["koggala", "Koggala", "Southern", 140, "Beach,Culture", 6, "Stilt fishermen at sunset and long, open stretches of golden sand."],
  ["balapitiya", "Balapitiya", "Southern", 82, "Wildlife,Adventure", 5, "Boat safaris through mangrove tunnels on the Madu River, with a close look at young crocodiles."],
  ["nuwara-eliya", "Nuwara Eliya", "Central", 155, "Mountain,Culture", 7, "Cool-climate hill town of tea estates, waterfalls, colonial houses and lake sports."],
  ["nine-arch-bridge", "Nine Arch Bridge", "Uva", 310, "Heritage,Mountain", 4, "The stone viaduct near Ella, where trains curve through tea fields and jungle."],
  ["flying-ravana", "Flying Ravana", "Uva", 310, "Adventure,Mountain", 6, "Ella's adventure park with a zip-line, giant swing, quad bikes and a pool with mountain views."],
  ["ella", "Ella", "Uva", 310, "Mountain,Culture", 5, "A friendly hill town with buzzing cafés, sunrise views and trails through tea country."],
  ["nanu-oya", "Nanu Oya", "Central", 150, "Mountain,Culture", 5, "The scenic railway station among tea estates and cascades, gateway to Nuwara Eliya."],
  ["horton-plains", "Horton Plains", "Central", 180, "Wildlife,Mountain", 5, "Highland grasslands with hiking trails, sambar deer and breathtaking drops."],
  ["kandy", "Kandy", "Central", 115, "Heritage,Culture", 5, "The Temple of the Tooth, the Perahera procession, the lake and the Royal Botanical Gardens."],
  ["matale", "Matale", "Central", 155, "Mountain,Heritage", 6, "Waterfalls, rolling hills, mirror-calm lakes, suspension bridges and ancient stone shrines."],
  ["kitulgala", "Kitulgala", "Sabaragamuwa", 90, "Adventure", 7, "Sri Lanka's white-water rafting centre, with canyoning and waterfall abseiling."],
  ["anuradhapura", "Anuradhapura", "North Central", 200, "Heritage,Culture", 5, "An ancient capital of great stupas, sacred sites and stone ruins."],
  ["trincomalee", "Trincomalee", "Eastern", 270, "Beach,Adventure,Culture", 7, "White sand, diving and snorkelling over reefs, and the Koneswaram temple above the sea."],
  ["sigiriya", "Sigiriya", "Central", 175, "Heritage,Mountain", 7, "The Lion Rock fortress, its frescoes and water gardens, and views from Pidurangala."],
  ["colombo", "Colombo", "Western", 0, "Culture,Heritage", 7, "The commercial capital: skyline, the Lotus Tower, the Red Mosque, museums and ocean-front dining."],
  ["ambewala", "Ambewala", "Central", 180, "Mountain,Wildlife", 5, "Dairy farms, wind turbines and strawberry fields in the cool highlands."],
  ["pinnawala", "Pinnawala", "Sabaragamuwa", 90, "Wildlife", 5, "Watch elephant herds bathe in the river and meet them up close."],
  ["ratnapura", "Ratnapura", "Sabaragamuwa", 90, "Culture,Adventure", 6, "The City of Gems: visit gem pits, see river panning and explore rainforest streams."],
  ["kalpitiya", "Kalpitiya", "North Western", 170, "Beach,Wildlife,Adventure", 5, "Dolphin watching, kite-surfing lagoons and wide, quiet beaches."],
  ["beruwala-bentota", "Beruwala & Bentota", "Western", 60, "Beach,Adventure", 5, "Lighthouse island, paramotoring over the coast, water sports and gem showrooms."],
  ["maskeliya", "Maskeliya", "Central", 140, "Mountain,Adventure", 5, "Reservoirs, tea slopes and waterfalls, with lakeside camping."],
  ["haputale", "Haputale", "Uva", 175, "Mountain,Culture", 7, "Misty ridges, Lipton's Seat, tea pickers at work and historic estate bungalows."],
  ["adams-peak", "Adam's Peak", "Sabaragamuwa", 135, "Mountain,Heritage,Culture", 5, "The sacred pilgrimage climb, famous for its sunrise above the clouds."],
  ["dambulla", "Dambulla", "Central", 165, "Heritage,Culture", 7, "The cave temples and Golden Temple, close to Sigiriya."],
  ["udawalawe", "Udawalawe National Park", "Sabaragamuwa", 245, "Wildlife", 5, "Open-country jeep safaris known for elephants and birdlife."],
  ["yala", "Yala National Park", "Southern", 285, "Wildlife", 7, "Safaris in search of leopards, elephants and peacocks, with unique wilderness lodges."],
  ["ridiyagama", "Ridiyagama Safari Park", "Southern", 225, "Wildlife", 6, "A family-friendly safari park with animal encounters for all ages."],
  ["negombo", "Negombo", "Western", 35, "Beach,Culture", 7, "Beach town near the airport with lagoon boat rides, fishing traditions and water sports."],
  ["kataragama", "Kataragama", "Uva", 265, "Culture,Heritage", 6, "A sacred town of temples, offerings and colourful festival processions."],
  ["port-city", "Port City Colombo", "Western", 0, "Culture,Beach", 5, "Colombo's new waterfront, with sailing trips, food stalls, sea swings and evening lights."],
  ["mount-lavinia", "Mount Lavinia", "Western", 15, "Beach,Heritage", 6, "Colombo's beach suburb, with its landmark seaside hotel and sunset dining."],
  ["thalawakele", "Thalawakele", "Central", 140, "Mountain,Culture", 6, "Join the tea pluckers, see St. Clair's Falls and stay in hillside retreats."],
  ["arugam-bay", "Arugam Bay", "Eastern", 330, "Beach,Adventure", 6, "The east coast's world-known surf point, with lagoons and relaxed beach stays."],
  ["ambuluwawa", "Ambuluwawa", "Central", 120, "Mountain,Adventure", 5, "Climb the spiralling white tower for dizzying 360-degree views."],
  ["laxapana", "Laxapana", "Central", 120, "Adventure,Mountain", 4, "A tall, powerful waterfall with swing and zip adventures over the gorge."],
  ["diyaluma", "Diyaluma Falls", "Uva", 315, "Adventure,Mountain", 5, "Natural infinity pools at the top of one of the island's highest waterfalls."],
  ["jaffna", "Jaffna", "Northern", 400, "Heritage,Culture", 5, "Nallur temple, the clock tower, the public library and the old star-shaped fort."],
  ["ohiya", "Ohiya", "Uva", 200, "Mountain", 5, "Quiet pine forests and misty roads for peaceful walks."],
  ["habarana", "Habarana", "North Central", 185, "Wildlife,Adventure", 7, "Elephant safaris, village lake rides and a handy base for the Cultural Triangle."],
  ["sinharaja", "Sinharaja Rainforest", "Sabaragamuwa", 125, "Wildlife,Adventure", 8, "Lush protected rainforest for guided treks, rare birds, reptiles and waterfalls."],
];

export const places: Place[] = rows.map(([slug, name, province, km, t, photos, text]) => ({
  slug, name, province: `${province} Province`, km, themes: t.split(",") as Theme[], photos, text,
}));

export const provinces = ["Central", "Eastern", "North Central", "North Western", "Northern", "Sabaragamuwa", "Southern", "Uva", "Western"].map((p) => `${p} Province`);

export const placeBySlug = new Map(places.map((p) => [p.slug, p]));

export const placePhoto = (slug: string, n: number) => `/brochure/places/${slug}-${n}.jpg`;

export const distanceLabel = (km: number) => (km === 0 ? "In Colombo" : `${km} km from Colombo`);
