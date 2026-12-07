/**
 * Fills the destination page details (location, longer description, history, best time, tips, attractions, things to do).
 *  1. Destinations that also exist as a tour destination copy that data.
 *  2. The rest use the text below.
 * Only fills fields that are still empty, so text edited in Admin is never overwritten.
 * Run: npx tsx scripts/add-destination-details.ts   (safe to re-run)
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

type Info = { location: string; description: string; history: string; bestTime: string; tips: string; attractions: string[]; activities: string[] };

const info: Record<string, Info> = {
  "blue-island": {
    location: "Dikwella, Matara District, Southern Province",
    description: "Blue Island is a tiny green islet just off the southern coast, joined to the shore by a sandbar that appears at low tide. Turquoise water, a handful of palms and a calm lagoon make it one of the most photographed spots on the south coast, and a quiet place to swim away from the main beaches.",
    history: "The islet sits off a stretch of coast that was once a quiet fishing area, where families lived from the sea and the coconut palm. It became widely known only in recent years, when travellers and photographers began sharing its turquoise water and the sandbar that links it to the beach. Fishing boats and stilt-fishing traditions can still be seen along the surrounding coast.",
    bestTime: "November to April",
    tips: "Visit in the morning for calm water and soft light. Check the tide first, as the sandbar is easiest to walk at low tide. Bring water and sun protection, as there is little shade.",
    attractions: ["The sandbar walk to the islet", "Turquoise lagoon", "Palm-lined beach", "Sunrise and sunset views"],
    activities: ["Swimming and wading", "Photography", "Kayaking or paddle boarding", "Beach picnics"],
  },
  "leisure-land": {
    location: "Southern Province",
    description: "A forest water park with natural-style pools, slides and rope challenges. It is an easy, fun stop for families and groups, and a good way to cool off on a hot day on the south coast.",
    history: "Leisure Land is a modern adventure and water park rather than a historic site. It was built in a forested setting inland from the southern coast, using the natural shade of the trees and local stone to create pools and play areas, and it has grown into a favourite day out for local families and visiting travellers.",
    bestTime: "November to April, any day without heavy rain",
    tips: "Bring swimwear, a towel and a change of clothes. Go on a weekday to avoid the Sunday and holiday crowds, and check the opening hours before you travel.",
    attractions: ["Natural-style swimming pools", "Water slides", "Forest rope challenges", "Shaded picnic areas"],
    activities: ["Swimming", "Water slides", "Rope and obstacle courses", "Family picnics"],
  },
  matara: {
    location: "Matara District, Southern Province",
    description: "Matara is the southern coast's largest city, with an island temple reached by a footbridge and a classic Dutch fort. It is lively, local and full of history, and a good base for the quieter beaches nearby.",
    history: "Matara has been a trading and administrative centre for centuries. The Portuguese and later the Dutch fortified the town, and the Dutch built the star-shaped Matara Fort in the 1640s, with its old ramparts and gateway still standing. The Parey Dewa temple, on a small island in the sea, and the nearby lighthouse and beaches add to the old-town feel.",
    bestTime: "December to April",
    tips: "Walk the fort area in the morning before the heat. Dress modestly at temples and keep small change for the footbridge to the island temple.",
    attractions: ["Matara Fort", "Parey Dewa island temple", "Star Fort", "Polhena Beach nearby"],
    activities: ["Fort and old-town walks", "Temple visits", "Swimming and snorkelling at Polhena", "Local food and market visits"],
  },
  ahangama: {
    location: "Galle District, Southern Province",
    description: "Ahangama is a laid-back stretch of coast with surf breaks, rope swings and stylish beach cafés beside bright turquoise water. It is one of the most popular spots on the south coast for surfing, yoga and slow, sunny days.",
    history: "Ahangama began as a fishing village, and the stilt fishermen of the south are still seen along this coast. In recent years its beaches and surf breaks have drawn travellers, and the village has grown into a relaxed, creative beach town with cafés, boutique stays and yoga studios, while local fishing life continues alongside.",
    bestTime: "November to April",
    tips: "Beginners should surf in the morning when the sea is gentler. Book stays early between December and March, and watch for strong currents when swimming.",
    attractions: ["Surf breaks", "Beach rope swings", "Stilt fishing coastline", "Beach cafés and sunsets"],
    activities: ["Surfing lessons", "Yoga and wellness", "Swimming", "Cafe hopping"],
  },
  koggala: {
    location: "Galle District, Southern Province",
    description: "Koggala is known for stilt fishermen at sunset and long, open stretches of golden sand. A calm lake and wide beach make it a gentle, scenic stop between Galle and Mirissa.",
    history: "Koggala sits beside a large lake and a long beach on the south coast. It is best known for the traditional stilt fishermen, who sit on poles planted in the surf and fish with simple rods, a practice that developed on this coast in the 20th century. The Martin Wickramasinghe Folk Museum nearby preserves village life and traditions.",
    bestTime: "November to April",
    tips: "Stilt fishermen are most active around sunrise and sunset. If you take photographs, the fishermen often expect a small tip for posing.",
    attractions: ["Stilt fishermen", "Koggala Beach", "Koggala Lake", "Martin Wickramasinghe Folk Museum"],
    activities: ["Sunset photography", "Beach walks", "Lake boat rides", "Museum visit"],
  },
  balapitiya: {
    location: "Galle District, Southern Province",
    description: "Balapitiya is the gateway to the Madu River, where boat safaris glide through mangrove tunnels, past small islands, a cinnamon plantation and a temple on the water. It is a peaceful, green contrast to the beaches nearby.",
    history: "The Madu River and its islands have long been home to fishing and cinnamon-growing families, and cinnamon from this coast was prized by early traders. The wetland is a protected area, and a small island temple and local craft stops show how people have lived with the water for generations.",
    bestTime: "December to April; mornings are best",
    tips: "Take the first boat trip of the day for cool air and more birdlife. Wear a hat and insect repellent, and agree the route and price before you board.",
    attractions: ["Mangrove tunnels", "Madu River islands", "Cinnamon plantation stop", "Island temple"],
    activities: ["Boat safari", "Birdwatching", "Cinnamon-making demonstration", "Fish spa"],
  },
  "nine-arch-bridge": {
    location: "Demodara, Ella, Badulla District, Uva Province",
    description: "The Nine Arch Bridge is a curved stone viaduct among green tea fields near Ella, where blue trains slowly cross the arches. It is among the most photographed sights in Sri Lanka, and a pleasant short walk from the town.",
    history: "The bridge was built during the British colonial period as part of the hill-country railway, and it is known for being built without steel, using stone, brick and cement. Local accounts say work was completed in the early 20th century. It still carries the train between Kandy and Badulla, and has become a landmark of the Ella area.",
    bestTime: "January to April, and July to September for clearer weather",
    tips: "Check the train times in advance and arrive 15 to 20 minutes early. Take care on the tracks and step off well before the train arrives. Start the walk in the morning to avoid crowds.",
    attractions: ["The nine-arch stone viaduct", "Trains crossing the arches", "Tea estates and jungle path", "Viewpoints above the bridge"],
    activities: ["Train watching", "Photography", "Short jungle walk", "Tea plantation visit"],
  },
  "flying-ravana": {
    location: "Ella, Badulla District, Uva Province",
    description: "Flying Ravana is Ella's adventure park, with a zip-line over the valley, a giant swing, quad bikes and a pretty viewpoint. It adds a splash of adrenaline to a hill-country trip and is easy to combine with the other Ella sights.",
    history: "The park takes its name from King Ravana, the legendary ruler in the Ramayana story who is said to have flown across the island, and Ella is rich in places linked to that tale. The adventure park itself is modern, and it uses the high ridges around Ella for its zip-line and swing experiences.",
    bestTime: "January to April, and July to September",
    tips: "Wear closed shoes and comfortable clothing. Weight and age limits apply to some activities, so ask when you book. Go early for clear views before the mist rolls in.",
    attractions: ["Zip-line over the valley", "Giant swing", "Quad bike tracks", "Mountain viewpoint"],
    activities: ["Zip-lining", "Giant swing", "Quad biking", "Photography"],
  },
  "nanu-oya": {
    location: "Nuwara Eliya District, Central Province",
    description: "Nanu Oya is the scenic railway station among tea estates and cascades, and the gateway to Nuwara Eliya. Many travellers step off the hill-country train here, and the surrounding countryside is bright, green and cool.",
    history: "The station was built as part of the British-era railway that carried tea from the hill estates to Colombo, and it remains the closest station to Nuwara Eliya. The hill-country line is one of the most scenic in the world, climbing through tea estates, tunnels and waterfalls.",
    bestTime: "January to April, and August to September",
    tips: "Book train seats in advance, as the scenic route fills quickly. Bring a light jacket, as the air is much cooler than on the coast. Allow time for the road transfer to Nuwara Eliya.",
    attractions: ["Scenic railway station", "Tea estates", "Nearby waterfalls", "Hill-country train views"],
    activities: ["Train journey", "Tea estate walk", "Photography", "Onward travel to Nuwara Eliya"],
  },
  ambewala: {
    location: "Nuwara Eliya District, Central Province",
    description: "Ambewala is a cool highland area of dairy farms, wind turbines and strawberry fields. It feels a little like another country, and is a relaxed stop for fresh milk products, views and open green hills.",
    history: "The Ambewala highlands were developed as a dairy farming area, with cattle introduced to the cool pastures. Today the New Zealand-style farm there is a popular stop, and wind turbines along the ridges generate power from the strong highland winds.",
    bestTime: "January to April, and August to September",
    tips: "Bring a warm layer, as it can be windy and cold. Try the fresh milk, yoghurt and cheese on sale, and go in the morning for clearer views.",
    attractions: ["Dairy farm", "Strawberry fields", "Wind turbines on the ridge", "Open highland views"],
    activities: ["Farm visit", "Tasting fresh dairy products", "Photography", "Short walks"],
  },
  ratnapura: {
    location: "Ratnapura District, Sabaragamuwa Province",
    description: "Ratnapura is the City of Gems, where you can visit gem pits, see river panning and learn how stones are cut. It sits beside lush rainforest and waterfalls, and is a rewarding stop for curious travellers.",
    history: "Ratnapura means City of Gems in Sinhala, and the area has been famous for sapphires, rubies and other stones for many centuries. Gems are found in layers of gravel beneath the paddy fields and riverbeds, and traditional pit mining by hand is still seen today. The nearby forests and Adam's Peak add to its character.",
    bestTime: "December to April; it is often wet in other months",
    tips: "Buy gems only from reputable, licensed dealers and ask for a certificate. Wear leech socks in the forest in wet weather.",
    attractions: ["Gem mines and pits", "Gem museum", "River panning", "Nearby waterfalls and rainforest"],
    activities: ["Gem mine visit", "Gem cutting demonstration", "Waterfall walks", "Rainforest trekking"],
  },
  kalpitiya: {
    location: "Puttalam District, North Western Province",
    description: "Kalpitiya is a peninsula known for dolphin watching, kite-surfing lagoons and wide, quiet beaches. It is one of Sri Lanka's best places for wind sports and for seeing dolphins in their natural habitat.",
    history: "Kalpitiya was an important port in earlier centuries, and the Dutch built a fort there that still stands on the peninsula. The area has a mix of fishing communities and, more recently, kite-surfing and eco-tourism, using the steady winds and shallow lagoon.",
    bestTime: "May to October for kite-surfing; November to March for dolphins and whales",
    tips: "Go out on a dolphin boat at sunrise for the best sightings. Book a kite-surfing course with a certified school, and bring sun protection.",
    attractions: ["Dolphin watching", "Kite-surfing lagoon", "Dutch fort", "Bar Reef and quiet beaches"],
    activities: ["Dolphin watching boat trips", "Kite-surfing", "Snorkelling", "Beach relaxation"],
  },
  "beruwala-bentota": {
    location: "Kalutara District, Western Province",
    description: "Beruwala and Bentota make up a long golden coast with a lighthouse island, paramotoring over the sea, water sports and gem shops. It is an easy beach break close to Colombo.",
    history: "Beruwala is one of the oldest Muslim settlements in Sri Lanka, where Arab traders are believed to have landed centuries ago, and its harbour and lighthouse recall that trading past. Bentota, to the south, developed as a beach resort from the 1960s and sits where the Bentota River meets the sea.",
    bestTime: "November to April",
    tips: "Water sports are best in the morning when the sea is calm. Agree prices in advance with beach vendors and take sun protection.",
    attractions: ["Barberyn lighthouse island", "Bentota beach", "Bentota river", "Gem and craft shops"],
    activities: ["Water sports", "Paramotoring", "River boat safari", "Swimming"],
  },
  "adams-peak": {
    location: "Nuwara Eliya and Ratnapura Districts, Central and Sabaragamuwa Provinces",
    description: "Adam's Peak, known as Sri Pada, is the sacred pilgrimage climb famous for its sunrise above the clouds. Thousands of pilgrims and travellers climb the steps at night to reach the summit before dawn.",
    history: "Sri Pada rises to about 2,243 metres and is sacred to several faiths. Buddhists revere a footprint on the summit as that of the Buddha, Hindus as that of Shiva, and Muslims and Christians as that of Adam. Pilgrims have climbed it for many centuries, and the climbing season is marked by lanterns lit along the staircase.",
    bestTime: "December to May (the pilgrimage season; paths are lit and the sky is clear)",
    tips: "Start climbing around 2am to reach the top for sunrise. Wear warm layers, sturdy shoes and carry a torch. The climb is long and steep with thousands of steps, so go at your own pace.",
    attractions: ["Sunrise from the summit", "The sacred footprint", "Lantern-lit staircase", "Views over the hill country"],
    activities: ["Night pilgrimage climb", "Sunrise viewing", "Temple visits", "Trekking"],
  },
  ridiyagama: {
    location: "Hambantota District, Southern Province",
    description: "Ridiyagama is a family-friendly safari park with animal encounters for all ages. It is a gentle, easy way to see wildlife up close, especially for children.",
    history: "Ridiyagama Safari Park was opened as a modern, open-style wildlife park in the dry southern region, near Hambantota. Rather than a historic site, it was designed so visitors can drive through landscapes with animals roaming in large enclosures.",
    bestTime: "January to September (drier months); morning visits are best",
    tips: "Go in the morning when the animals are more active and the heat is lower. Keep windows closed in the safari areas and do not feed the animals.",
    attractions: ["Drive-through safari", "Lions, zebras and other animals", "Bird aviaries", "Family play areas"],
    activities: ["Safari drive", "Animal viewing", "Picnics", "Family outing"],
  },
  "port-city": {
    location: "Colombo, Western Province",
    description: "Port City is Colombo's new waterfront, with sailing trips, food stalls, sea swings and promenades. It is an easy evening stop in the capital, with sea breezes and city skyline views.",
    history: "Colombo Port City was built on land reclaimed from the sea beside the historic Galle Face area, as one of the largest modern developments in the country. Much of it is still being built, but the public waterfront and promenade already attract families and visitors for sunsets.",
    bestTime: "December to March; evenings are the most pleasant",
    tips: "Go in the late afternoon for sunset and cooler air. Check entry rules at the gate and carry your ID or passport.",
    attractions: ["Waterfront promenade", "Sea swings", "Food stalls", "Skyline views"],
    activities: ["Sunset walk", "Sailing trips", "Street food", "Photography"],
  },
  "mount-lavinia": {
    location: "Colombo District, Western Province",
    description: "Mount Lavinia is Colombo's beach suburb, with its landmark seaside hotel and sunset dinners on the sand. It is a relaxed place for a swim, a seafood meal and views along the coast.",
    history: "The suburb is named after the Mount Lavinia Hotel, built in the early 19th century as the residence of the British Governor Sir Thomas Maitland. Local stories link its name to Lovina, a dancer who was Maitland's companion. The colonial building later became a hotel and remains a landmark on the headland.",
    bestTime: "December to March",
    tips: "Swim only where lifeguard flags show it is safe, as currents can be strong. Book beach dinners ahead for sunset.",
    attractions: ["Mount Lavinia Hotel", "Mount Lavinia Beach", "Sunset views", "Seafood restaurants on the sand"],
    activities: ["Beach walks", "Seafood dinner", "Swimming", "Sunset photography"],
  },
  thalawakele: {
    location: "Nuwara Eliya District, Central Province",
    description: "Thalawakele is a tea-country town where you can join the tea pluckers, see St. Clair's Falls and stay in hillside retreats. The air is cool, the hills are green and the scenery is classic Ceylon tea country.",
    history: "Thalawakele grew around the tea estates that were planted across the central hills from the 1860s onwards, after coffee crops failed. Estate bungalows, factories and the labour lines still shape the landscape today. St. Clair's Falls, often called the Little Niagara of Sri Lanka, is among the widest waterfalls in the island.",
    bestTime: "January to April, and August to September",
    tips: "Bring a light jacket and a rain layer. Visit a tea factory in the morning to see the full process, and wear sturdy shoes near the falls.",
    attractions: ["St. Clair's Falls", "Devon Falls nearby", "Tea estates and factories", "Hillside viewpoints"],
    activities: ["Tea plucking experience", "Factory tour", "Waterfall viewing", "Scenic drives"],
  },
  ambuluwawa: {
    location: "Gampola, Kandy District, Central Province",
    description: "Ambuluwawa is a hilltop biodiversity complex topped by a spiralling white tower, with dizzying 360-degree views over the hill country. The climb to the top is an adventure in itself.",
    history: "The Ambuluwawa mountain is sacred to several religions, and shrines for Buddhists, Hindus, Muslims and Christians stand on and around the hill. The modern tower and biodiversity complex were built in recent decades, with gardens and nature trails on the slopes.",
    bestTime: "January to April, and July to September; go early for clear views",
    tips: "Start early for clear weather and fewer people. The tower's spiral staircase is narrow and open, so take care if you are afraid of heights. Wear sturdy shoes.",
    attractions: ["The spiral tower", "360-degree viewpoint", "Biodiversity gardens", "Multi-religious shrines"],
    activities: ["Tower climb", "Nature trail walking", "Photography", "Scenic drive"],
  },
  diyaluma: {
    location: "Koslanda, Badulla District, Uva Province",
    description: "Diyaluma Falls is one of the island's highest waterfalls, with natural infinity pools at the top. A short hike brings you to clear rock pools for a cool swim and a wide view of the valley.",
    history: "Diyaluma Falls drops about 220 metres, making it among the tallest waterfalls in Sri Lanka. A local legend says a Veddah princess named Diyaluma threw herself over the falls after an unhappy love story, and the name is linked to her. The pools above the drop are a popular local swimming spot.",
    bestTime: "January to April, and August to September; avoid after heavy rain",
    tips: "Wear shoes with good grip, as rocks are slippery. Do not swim near the edge, and avoid the pools after heavy rain when the water is fast.",
    attractions: ["The tall waterfall", "Natural infinity pools", "Valley viewpoint", "Surrounding forest trails"],
    activities: ["Short hike", "Swimming in the pools", "Photography", "Picnics"],
  },
  jaffna: {
    location: "Jaffna District, Northern Province",
    description: "Jaffna has its own character, with the Nallur temple, the clock tower, the public library and the old star-shaped fort. The cuisine, language and traditions of the north feel different from the rest of the island, making it a rewarding place to explore.",
    history: "Jaffna was the capital of a Tamil kingdom from the 13th century, and later held by the Portuguese, Dutch and British. The Dutch built the large star-shaped Jaffna Fort in the 17th century, and the Nallur Kandaswamy Temple is the city's best-known Hindu shrine. The public library, burned in 1981 and rebuilt, is a symbol of the city's recovery, and the north has opened to visitors again in recent years.",
    bestTime: "January to September (the dry season in the north)",
    tips: "Dress modestly at temples, and remove shoes. Try Jaffna crab curry and local sweets. Allow a full day for the sights and take the long drive into account.",
    attractions: ["Nallur Kandaswamy Temple", "Jaffna Fort", "Jaffna Public Library", "Clock tower and market"],
    activities: ["Temple visits", "Fort and city tour", "Local food tasting", "Island boat trips"],
  },
  habarana: {
    location: "Anuradhapura District, North Central Province",
    description: "Habarana is a handy base for the Cultural Triangle, with elephant safaris, village lake rides and easy access to Sigiriya, Polonnaruwa and Dambulla. It is a small junction town with plenty of good stays.",
    history: "Habarana sits at the crossroads of the roads to the ancient capitals and rock fortresses of the island's dry zone. Nearby Minneriya and Kaudulla national parks host the famous Gathering of elephants in the dry season, drawn to the ancient irrigation tanks built by early kings.",
    bestTime: "May to September, with the elephant gathering at its best from July to October",
    tips: "Book the afternoon elephant safari for the best chance of seeing herds. Bring a hat and water, and wear neutral colours.",
    attractions: ["Elephant safaris", "Minneriya and Kaudulla national parks", "Habarana Lake", "Nearby Sigiriya and Dambulla"],
    activities: ["Elephant safari", "Village lake and ox-cart rides", "Birdwatching", "Cultural Triangle day trips"],
  },
  sinharaja: {
    location: "Sabaragamuwa and Southern Provinces",
    description: "Sinharaja is a lush protected rainforest for guided treks, rare birds, reptiles and waterfalls. It is Sri Lanka's last large tract of primary tropical rainforest and a paradise for nature lovers.",
    history: "Sinharaja, meaning Lion Kingdom, is a UNESCO World Heritage Site and a biosphere reserve. Parts of it were once selectively logged, but it was protected in the 1970s and 1980s, and it is now home to many species found nowhere else, including a large number of endemic birds, butterflies and amphibians.",
    bestTime: "January to April, and August to September (drier months)",
    tips: "Hire a local guide at the entrance, as trails can be confusing. Wear leech socks, long trousers, sturdy shoes and carry a rain jacket. Start early for birds.",
    attractions: ["Primary rainforest trails", "Endemic birds", "Waterfalls and streams", "Rare butterflies and reptiles"],
    activities: ["Guided rainforest trek", "Birdwatching", "Nature photography", "Waterfall swimming"],
  },
};

const lines = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

async function main() {
  const dests = await db.destination.findMany();
  const tours = new Map((await db.tourDestination.findMany()).map((t) => [t.slug, t]));
  let n = 0;
  for (const d of dests) {
    const t = tours.get(d.slug);
    const x = info[d.slug];
    const src: Info | null = t
      ? { location: t.location, description: t.intro, history: t.history, bestTime: t.bestTime, tips: t.tips, attractions: lines(t.attractions), activities: lines(t.activities) }
      : x ?? null;
    if (!src) { console.log("no data for", d.slug); continue; }
    const data: Record<string, unknown> = {};
    if (!d.location && src.location) data.location = src.location;
    if (!d.history && src.history) data.history = src.history;
    if (!d.bestTime && src.bestTime) data.bestTime = src.bestTime;
    if (!d.tips && src.tips) data.tips = src.tips;
    if (!lines(d.attractions).length && src.attractions.length) data.attractions = src.attractions;
    if (!lines(d.activities).length && src.activities.length) data.activities = src.activities;
    // a fuller description when the current one is just the short blurb
    if (src.description && src.description.length > d.description.length + 40 && d.description.length < 200) data.description = src.description;
    if (Object.keys(data).length) { await db.destination.update({ where: { id: d.id }, data }); n++; }
  }
  console.log(`Updated ${n} of ${dests.length} destinations.`);
}

main().finally(() => db.$disconnect());
