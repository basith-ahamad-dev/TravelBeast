/**
 * Locations for the interactive Sri Lanka map (see components/public/SriLankaMap.tsx).
 *
 * - `pins` holds every position as [region, top %, left %] of the map image, so pins stay put at any screen size.
 *   To move them, open the home page with ?calibrate=true, drag, press "Copy all" and paste over the table.
 * - `url` is where the card's button goes.
 * - `rating` / `reviews` are PLACEHOLDERS: replace them with real figures, or delete them to hide the row.
 */
import { placePhoto, places } from "@/data/places";

export const regions = [
  ["North", "Northern & North-Central"],
  ["Eastern", "Eastern"],
  ["Central", "Central"],
  ["Uva", "Uva"],
  ["Sabaragamuwa", "Sabaragamuwa"],
  ["Western", "Western"],
  ["Southern", "Southern"],
] as const;
export type Region = (typeof regions)[number][0];

export type MapLocation = {
  id: string;
  name: string;
  region: Region;
  top: number;
  left: number;
  thumbnail: string;
  description: string;
  rating?: number;
  reviews?: number;
  url: string;
  /** Real-world position, used for the card's "View on Google Maps" link. */
  lat?: number;
  lng?: number;
};

export const mapImage = { src: "/images/map/sri-lanka-cartoon-map-v2.jpg", width: 1672, height: 941, alt: "Illustrated tourist map of Sri Lanka" };

export const pins: Record<string, [region: Region, top: number, left: number]> = {
  // North
  "jaffna": ["North", 7.9, 31.0],
  "kalpitiya": ["North", 14.6, 22.0],
  "anuradhapura": ["North", 16.5, 34.1],
  "habarana": ["North", 15.5, 49.4],
  "polonnaruwa": ["North", 30.4, 57.0],
  // Eastern
  "trincomalee": ["Eastern", 26.0, 72.0],
  "arugam-bay": ["Eastern", 45.2, 87.5],
  // Central
  "sigiriya": ["Central", 25.7, 43.6],
  "dambulla": ["Central", 28.8, 32.6],
  "matale": ["Central", 35.0, 37.5],
  "kandy": ["Central", 42.3, 42.5],
  "ambuluwawa": ["Central", 41.4, 57.5],
  "nuwara-eliya": ["Central", 48.7, 40.0],
  "nanu-oya": ["Central", 51.2, 51.1],
  "ambewala": ["Central", 53.9, 34.6],
  "horton-plains": ["Central", 58.1, 40.6],
  "thalawakele": ["Central", 56.6, 50.3],
  "maskeliya": ["Central", 60.6, 52.8],
  // Uva
  "ella": ["Uva", 48.8, 72.2],
  "nine-arch-bridge": ["Uva", 52.2, 60.9],
  "flying-ravana": ["Uva", 50.2, 78.3],
  "haputale": ["Uva", 57.5, 68.5],
  "ohiya": ["Uva", 62.2, 69.1],
  "diyaluma": ["Uva", 65.4, 79.0],
  "kataragama": ["Uva", 72.7, 65.9],
  // Sabaragamuwa
  "pinnawala": ["Sabaragamuwa", 59.0, 25.9],
  "kitulgala": ["Sabaragamuwa", 64.6, 31.1],
  "adams-peak": ["Sabaragamuwa", 69.6, 41.1],
  "ratnapura": ["Sabaragamuwa", 75.1, 40.2],
  "sinharaja": ["Sabaragamuwa", 81.5, 40.3],
  "udawalawe": ["Sabaragamuwa", 77.3, 53.3],
  // Western
  "negombo": ["Western", 41.1, 8.9],
  "colombo": ["Western", 49.4, 17.3],
  "port-city": ["Western", 53.5, 10.8],
  "mount-lavinia": ["Western", 59.0, 10.1],
  // "#2" = a second pin for the same place (the "Beruwala" label on the artwork)
  "beruwala-bentota#2": ["Western", 64.2, 11.0],
  "beruwala-bentota": ["Western", 69.5, 12.7],
  "lotus-tower": ["Western", 34.2, 20.4],
  // Southern
  "balapitiya": ["Southern", 83.7, 21.7],
  "hikkaduwa": ["Southern", 85.2, 26.9],
  "galle": ["Southern", 82.5, 11.1],
  "talpe": ["Southern", 87.8, 31.5],
  "koggala": ["Southern", 86.4, 35.7],
  "ahangama": ["Southern", 87.4, 41.1],
  "weligama": ["Southern", 88.3, 47.1],
  "mirissa": ["Southern", 93.7, 50.5],
  "matara": ["Southern", 88.5, 64.4],
  "blue-island": ["Southern", 87.6, 69.9],
  "hiriketiya": ["Southern", 87.2, 76.1],
  "tangalle": ["Southern", 86.6, 81.9],
  "leisure-land": ["Southern", 81.4, 65.2],
  "ridiyagama": ["Southern", 80.2, 77.8],
  "yala": ["Southern", 82.3, 86.6],
};

const landmarkInfo: Pick<MapLocation, "id" | "name" | "description" | "rating" | "reviews">[] = [
  {
    id: "jaffna",
    name: "Jaffna",
    description: "The cultural capital of the north: a Dutch-era fort, vibrant Hindu temples and unique Tamil cuisine.",
    rating: 4.7, reviews: 86,
  },
  {
    id: "anuradhapura",
    name: "Ruwanweli Maha Seya, Anuradhapura",
    description: "A gleaming white stupa and the heart of Sri Lanka's oldest sacred city, over 2,000 years old.",
    rating: 4.8, reviews: 142,
  },
  {
    id: "sigiriya",
    name: "Sigiriya (The Lion Rock)",
    description: "Climb the ancient rock fortress, past frescoes and the Lion's Paws, for sweeping views of the jungle.",
    rating: 4.9, reviews: 318,
  },
  {
    id: "polonnaruwa",
    name: "Polonnaruwa",
    description: "Wander the ruins of a medieval royal capital: palaces, stone Buddhas and ancient temples.",
    rating: 4.7, reviews: 97,
  },
  {
    id: "kandy",
    name: "Temple of the Tooth, Kandy",
    description: "Sri Lanka's most sacred Buddhist temple, beside Kandy Lake in the hill-country capital.",
    rating: 4.8, reviews: 264,
  },
  {
    id: "lotus-tower",
    name: "Colombo Lotus Tower",
    description: "South Asia's tallest tower, with a lotus-bud top and panoramic views over the capital.",
    rating: 4.6, reviews: 119,
  },
  {
    id: "colombo",
    name: "Colombo",
    description: "A lively coastal capital of colonial buildings, street food, shopping and sunset promenades.",
    rating: 4.5, reviews: 203,
  },
  {
    id: "nuwara-eliya",
    name: "Nuwara Eliya",
    description: "Misty tea plantations, cool air and colonial charm: the \"Little England\" of the hill country.",
    rating: 4.8, reviews: 175,
  },
  {
    id: "nine-arch-bridge",
    name: "Nine Arch Bridge, Ella",
    description: "Watch the blue train cross this iconic stone viaduct, surrounded by green hills and tea.",
    rating: 4.9, reviews: 291,
  },
  {
    id: "yala",
    name: "Yala",
    description: "Safari through Sri Lanka's best-known national park for leopards, elephants and wild peacocks.",
    rating: 4.8, reviews: 226,
  },
  {
    id: "galle",
    name: "Galle",
    description: "A UNESCO-listed Dutch fort above the ocean, with a lighthouse, boutiques and cafés.",
    rating: 4.8, reviews: 188,
  },
  {
    id: "mirissa",
    name: "Mirissa (Coconut Tree Hill)",
    description: "Golden beaches, surf breaks and whale watching, plus the famous Coconut Tree Hill.",
    rating: 4.7, reviews: 154,
  },
];

/** Real coordinates of each landmark (lat, lng). */
const coords: Record<string, [number, number]> = {
  jaffna: [9.6728, 80.009],
  anuradhapura: [8.3503, 80.3969],
  sigiriya: [7.957, 80.7603],
  polonnaruwa: [7.9403, 81.0188],
  kandy: [7.2936, 80.6413],
  "lotus-tower": [6.9272, 79.8586],
  colombo: [6.9344, 79.8428],
  "nuwara-eliya": [6.9497, 80.7891],
  "nine-arch-bridge": [6.8768, 81.0608],
  yala: [6.3728, 81.5167],
  galle: [6.0267, 80.217],
  mirissa: [5.9437, 80.4604],
};

/** Photos in public/images/places/ (resized from public/images/tours). */
const photos: Record<string, string> = {
  jaffna: "/images/places/jaffna.jpg",
  anuradhapura: "/images/places/anuradhapura.jpg",
  sigiriya: "/images/places/sigiriya.jpg",
  polonnaruwa: "/images/places/polonnaruwa.jpg",
  kandy: "/images/places/kandy.jpg",
  "lotus-tower": "/images/places/lotus-tower.jpg",
  colombo: "/images/places/colombo.jpg",
  "nuwara-eliya": "/images/places/nuwara-eliya.jpg",
  "nine-arch-bridge": "/images/places/ella.jpg",
  yala: "/images/places/yala.jpg",
  galle: "/images/places/galle.jpg",
  mirissa: "/images/places/mirissa.jpg",
};

const landmarkById = new Map(landmarkInfo.map((l) => [l.id, l]));
const placeBySlug = new Map(places.map((p) => [p.slug, p]));

/** Every place named on the artwork: the brochure places plus the two landmarks that are not in the brochure. */
export const mapLocations: MapLocation[] = Object.entries(pins).map(([key, [region, top, left]]) => {
  const id = key.split("#")[0];
  const landmark = landmarkById.get(id);
  const place = placeBySlug.get(id);
  return {
    id: key,
    name: key === "beruwala-bentota#2" ? "Beruwala" : (landmark?.name ?? place!.name),
    description: landmark?.description ?? place!.text,
    rating: landmark?.rating,
    reviews: landmark?.reviews,
    region,
    top,
    left,
    thumbnail: photos[id] ?? placePhoto(id, 1),
    url: place ? `/destinations/${id}` : "/packages",
    lat: coords[id]?.[0],
    lng: coords[id]?.[1],
  };
});

export function googleMapsUrl(l: MapLocation) {
  const q = l.lat != null && l.lng != null ? `${l.lat},${l.lng}` : encodeURIComponent(`${l.name}, Sri Lanka`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
