/** Travel information from the TravelBeast brochure. */
const img = (folder: string, file: string) => `/brochure/${folder}/${file}.jpg`;
const named = (folder: string, list: [string, string][]) => list.map(([file, name]) => ({ name, image: img(folder, file) }));

export const facts: [value: string, label: string][] = [
  ["65,610", "sq km of island"],
  ["1,785 km", "of coastline"],
  ["9", "provinces, 25 districts"],
  ["22M", "people, many cultures"],
];

export const about = [
  "Sri Lanka, officially the Democratic Socialist Republic of Sri Lanka and historically known as Ceylon, is an island nation in the Indian Ocean, separated from India by the Gulf of Mannar and the Palk Strait. It is known as the Pearl of the Indian Ocean.",
  "Sinhala is the most widely spoken language, followed by Tamil. Sri Jayawardenepura Kotte is the legislative capital, Colombo is the largest city and commercial centre, and Kandy was the capital of the last native kingdom.",
  "The climate is tropical and warm all year. The southwest monsoon brings rain from May to September and the northeast monsoon from December to February, while the central highlands stay cooler than the coast.",
];

export const sports = (
  [
    ["surfing", "Surfing", "arugam-bay"], ["scuba-diving", "Scuba Diving", "trincomalee"], ["rafting", "White-water Rafting", "kitulgala"],
    ["abseiling", "Waterfall Abseiling", "kitulgala"], ["paramotoring", "Paramotoring", "beruwala-bentota"], ["zip-line", "Zip-lining", "flying-ravana"],
    ["quad-biking", "Quad Biking", "flying-ravana"], ["jet-ski", "Jet Skiing", "beruwala-bentota"], ["banana-boat", "Banana Boat Rides", "negombo"],
    ["water-skiing", "Water Skiing", "beruwala-bentota"], ["deep-sea-fishing", "Deep-sea Fishing", "galle"], ["river-rafting", "River Rides for Two", "kitulgala"],
  ] as const
).map(([file, name, place]) => ({ name, image: img("sports", file), href: `/destinations/${place}` }));

export const foods = named("food", [
  ["rice-and-curry", "Rice & Curry"], ["egg-hopper", "Egg Hopper"], ["string-hoppers", "String Hoppers"], ["kottu-roti", "Kottu Roti"],
  ["dolphin-kottu", "Dolphin Kottu"], ["kiribath", "Kiribath"], ["pol-roti", "Pol Roti"], ["watalappan", "Watalappan"],
]);

export const hotels = named("hotels", [
  ["cinnamon-grand", "Cinnamon Grand"], ["hilton", "Hilton"], ["shangri-la", "Shangri-La"], ["itc-ratnadipa", "ITC Ratnadipa"],
  ["taj-samudra", "Taj Samudra"], ["kingsbury", "The Kingsbury"], ["radisson", "Radisson"], ["marino", "Marino"],
]);

export const malls = named("malls", [
  ["colombo-city-centre", "Colombo City Centre"], ["one-galle-face", "One Galle Face"], ["havelock-city", "Havelock City"], ["marino-mall", "Marino Mall"],
  ["crescat-boulevard", "Crescat Boulevard"], ["liberty-plaza", "Liberty Plaza"], ["majestic-city", "Majestic City"],
]);

export const transport = [
  { name: "Trains", image: img("transport", "train"), text: "Scenic routes, especially through the hill country." },
  { name: "Buses", image: img("transport", "bus"), text: "The most common and affordable way to travel." },
  { name: "Tuk-tuks", image: img("transport", "tuktuk"), text: "Convenient for short distances." },
  { name: "Taxis & cabs", image: img("transport", "taxi"), text: "Private cars and apps such as PickMe and Uber, mainly in urban areas." },
];

export const notes = [20, 50, 100, 500, 1000, 5000].map((value) => ({ value, image: img("currency", String(value)) }));
