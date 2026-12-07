/**
 * Fills in history, best time to visit and a visitor tip for every tour destination.
 * Only fills fields that are still empty, so text edited in Admin is never overwritten.
 * Run: npx tsx scripts/add-destination-history.ts   (safe to re-run)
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

type Info = { history: string; bestTime: string; tips: string };

const info: Record<string, Info> = {
  anuradhapura: {
    history: "Anuradhapura was the first capital of Sri Lanka, founded in the 4th century BC and ruled by kings for well over a thousand years. Buddhism arrived here in the 3rd century BC, and the sacred Sri Maha Bodhi, a sapling of the tree under which the Buddha was enlightened, was planted in the city. The great dagobas, monasteries and reservoirs built by its kings made it one of the major cities of the ancient world. It is now a UNESCO World Heritage Site.",
    bestTime: "January to September (the dry season in the north)",
    tips: "Dress modestly and remove shoes and hats at sacred sites. Hire a bicycle or tuk-tuk to cover the large site.",
  },
  "arugam-bay": {
    history: "Arugam Bay is a small fishing village on the east coast that grew into one of Asia's best-known surf spots from the 1960s, when travellers discovered its long right-hand point break. Civil conflict slowed visitors for many years, and the village rebuilt after the 2004 tsunami. Today fishing and surf tourism sit side by side, and the nearby Kumana National Park and ancient Buddhist sites give the area its heritage.",
    bestTime: "May to September (surf season and the east coast dry months)",
    tips: "Book accommodation early in July and August. Carry cash, as ATMs are few.",
  },
  bentota: {
    history: "Bentota sits where the Bentota River meets the sea on the south-west coast. The name is linked to an old legend of a demon king named Bhem. Its long golden beach and calm river made it one of the island's first beach resort areas in the 1960s and 1970s, and it is still known for water sports, Ayurveda and the Brief Garden created by the landscape architect Bevis Bawa.",
    bestTime: "November to April",
    tips: "River safaris and water sports are best in the morning when the water is calm.",
  },
  colombo: {
    history: "Colombo grew from an ancient trading port visited by Arab, Persian and Chinese merchants. The Portuguese arrived in 1517, the Dutch took the city in 1656 and the British in 1796, and each left its mark on the forts, churches and street plan. Colombo became the capital of British Ceylon and is still Sri Lanka's commercial centre, while Sri Jayawardenepura Kotte is the legislative capital.",
    bestTime: "December to March",
    tips: "Traffic is heavy at rush hour, so plan transfers outside 7 to 9am and 4 to 7pm.",
  },
  dambulla: {
    history: "The Dambulla cave temple is a Buddhist monastery that has been in use for over 2,000 years. Tradition says King Valagamba took refuge in the caves in the 1st century BC and later built a temple there in thanks. Later kings, including Nissanka Malla, added statues and painted the ceilings, and the five caves now hold around 150 Buddha statues and painted murals. It is a UNESCO World Heritage Site.",
    bestTime: "January to September",
    tips: "The climb takes about 15 minutes. Remove shoes at the entrance, and carry a scarf to cover shoulders and knees.",
  },
  ella: {
    history: "Ella is a small hill village in the Badulla district, set above a gap in the mountains with views across the plains to the south. Its fame is recent: it began as a quiet tea and railway village and became a travellers' favourite for its walks, waterfalls and the Nine Arch Bridge. This stone viaduct was completed in 1921 during British rule and is built without steel, using local stone and brick.",
    bestTime: "January to April (clearest views, least rain)",
    tips: "Check train times for the Nine Arch Bridge and book scenic train seats well ahead.",
  },
  galle: {
    history: "Galle was a major port long before Europeans arrived. The Portuguese built a first fort here in 1588, and the Dutch captured it in 1640 and rebuilt it with the bastions and ramparts seen today. The British took over in 1796. The Galle Fort remained a living town, with houses, churches and mosques inside its walls, and it is a UNESCO World Heritage Site, though its lighthouse and ramparts now face the sea rather than a battlefield.",
    bestTime: "November to April",
    tips: "Walk the ramparts at sunset, and wear a hat, as there is little shade.",
  },
  haputale: {
    history: "Haputale is a hill town on the southern edge of the central highlands, where the mountains drop sharply to the plains. British planters opened tea estates here in the 19th century, and the railway reached the town in 1893. Thomas Lipton, the tea merchant, established his estates nearby, and the viewpoint now called Lipton's Seat looks out over the tea hills and down to the southern plains on clear mornings.",
    bestTime: "January to April",
    tips: "Go to Lipton's Seat early, before the cloud rolls in, and bring a warm layer.",
  },
  hikkaduwa: {
    history: "Hikkaduwa began as a fishing village on the south-west coast and became one of the island's first backpacker and surf destinations in the 1970s, drawn by its coral reef close to the beach. The 2004 tsunami hit the coast hard and the town was rebuilt. The reef area is now a marine sanctuary where visitors can see turtles and tropical fish.",
    bestTime: "November to April",
    tips: "Use reef-safe sunscreen and never stand on or touch the coral.",
  },
  hiriketiya: {
    history: "Hiriketiya is a small horseshoe-shaped bay near Dickwella on the southern coast. For many years it was a quiet fishing cove, and its gentle waves made it popular first with local surfers and then with travellers from the 2010s. It remains small and relaxed, with cafes and guesthouses around the beach rather than large hotels.",
    bestTime: "November to April",
    tips: "The bay is small and gets busy at midday, so go early for the best conditions.",
  },
  "horton-plains": {
    history: "Horton Plains is a high plateau about 2,100 metres above sea level, named after Sir Robert Wilmot-Horton, a British governor of Ceylon in the 1830s. It was declared a nature reserve in 1969 and a national park in 1988, and is part of the UNESCO-listed Central Highlands. The park protects montane grassland and cloud forest, including endemic wildlife, and the famous World's End cliff drops about 870 metres.",
    bestTime: "January to March, starting early in the morning",
    tips: "Arrive by 6am before the mist covers the viewpoints, and dress warmly. Plastic bags are not allowed.",
  },
  kandy: {
    history: "Kandy was the last capital of the Sri Lankan kings, ruling from the 16th century until the British took the city in 1815, and it stayed free of European rule longer than any other part of the island. The Temple of the Tooth holds what is believed to be a relic of the Buddha's tooth, brought to the island in the 4th century. Kandy is a UNESCO World Heritage Site and hosts the Esala Perahera pageant each year.",
    bestTime: "January to April, with the Esala Perahera in July or August",
    tips: "The Temple of the Tooth is busiest in the evening puja. Dress modestly and remove shoes.",
  },
  kataragama: {
    history: "Kataragama is a sacred town shared by Buddhists, Hindus and the island's Muslims and Vedda people, and its main shrine is dedicated to the deity Skanda, also called Murugan. Pilgrims have travelled here for over two thousand years. The yearly Esala festival draws devotees who walk long distances, and daily puja ceremonies take place at the shrine beside the Menik Ganga river.",
    bestTime: "December to April, with the main festival in July",
    tips: "Offerings are usually made at the evening puja. Dress modestly and remove shoes.",
  },
  kitulgala: {
    history: "Kitulgala sits on the Kelani River in the wet zone, and is well known as the filming location for the 1957 film The Bridge on the River Kwai. Its rainforest, caves and rapids have since made it the island's main centre for white-water rafting and canopy walks. The Belilena cave nearby holds evidence of human habitation going back some 37,000 years.",
    bestTime: "December to April for rafting",
    tips: "Bring a change of clothes and quick-drying shoes for rafting and river activities.",
  },
  laxapana: {
    history: "Laxapana is a waterfall region of the central highlands near Maskeliya. The Laxapana falls feed the Kehelgamu Oya, and the area became the site of the island's first large hydropower station in the 1950s, which supplied electricity to Colombo. The falls, tea estates and views over the Castlereigh and Maussakelle reservoirs make this a scenic stop in tea country.",
    bestTime: "January to April, or after rain for the biggest water flow",
    tips: "Paths can be slippery. Wear shoes with grip and keep to marked trails.",
  },
  maskeliya: {
    history: "Maskeliya is a tea-growing town in the Nuwara Eliya district beneath Adam's Peak. British planters cleared the forest for coffee in the 1800s and replanted with tea after the coffee blight, bringing Tamil workers from southern India whose families still work the estates. The Maussakelle and Castlereigh reservoirs, built in the 20th century, now give the town its famous lake views.",
    bestTime: "January to April",
    tips: "Early morning gives the clearest views over the lakes and tea hills.",
  },
  matale: {
    history: "Matale lies in the central hills and was once a key point on the road between the Kandyan kingdom and the lowlands. Its Aluvihara rock temple is where the Pali scriptures of Theravada Buddhism were first written down on palm leaves around the 1st century BC. Matale is also known for its spice gardens, and the British later developed plantations across the valley.",
    bestTime: "December to April",
    tips: "Visit a spice garden for a short guided tour, and watch the palm-leaf manuscript demonstrations at Aluvihara.",
  },
  mirissa: {
    history: "Mirissa was a small fishing village on the south coast with a crescent beach, a palm-covered headland known as Coconut Tree Hill and a harbour where traditional stilt fishermen worked. It has grown into a popular beach town, known above all for whale watching. Blue whales and sperm whales feed offshore in the deep water close to the coast.",
    bestTime: "November to April (whale season)",
    tips: "Take a seasickness tablet before whale watching and choose a responsible operator that keeps a safe distance.",
  },
  negombo: {
    history: "Negombo is a fishing town on the west coast near the airport. It was an important cinnamon trading port in the era of the Portuguese and Dutch, and the Dutch built a fort here in 1672. Portuguese influence is still seen in the town's many churches, and Negombo has a large Catholic community. The lagoon and the fish market are still busy with fishermen using traditional outrigger boats.",
    bestTime: "December to March",
    tips: "Go to the fish market at dawn to see the catch come in, and bring cash.",
  },
  "nuwara-eliya": {
    history: "Nuwara Eliya, often called Little England, was founded in the 1840s when the British explorer Samuel Baker established a hill station here in the cool climate of the central highlands. The British built a golf club, a racecourse, Tudor-style villas and later the Grand Hotel. Tea planting spread across the hills, and Nuwara Eliya is still among the island's best-known tea districts.",
    bestTime: "April for the spring season, or January to March for dry weather",
    tips: "It is much cooler than the coast, so pack warm clothes, especially for the evening.",
  },
  ohiya: {
    history: "Ohiya is a tiny railway station and village at about 1,800 metres on the line through the central highlands, where trains climb through tea country and cloud forest. It is the gateway to Horton Plains, and the railway through here, opened in the late 19th century, is regarded as one of the most scenic in the world.",
    bestTime: "January to March",
    tips: "Leave early for the plains, and bring a rain jacket since the weather can change fast.",
  },
  pinnawala: {
    history: "The Pinnawala Elephant Orphanage was founded in 1975 by the Department of Wildlife Conservation to care for orphaned and injured wild elephants found in the forest. It started with a few calves and has since become a breeding centre with a large herd. Visitors can watch the herd bathe in the Maha Oya river in the daytime.",
    bestTime: "Year-round; the river bathing times are usually mid-morning and mid-afternoon",
    tips: "Check the feeding and bathing times in advance, and keep a respectful distance from the animals.",
  },
  polonnaruwa: {
    history: "Polonnaruwa became the capital of Sri Lanka in the 11th century after the Chola invasion of Anuradhapura, and flourished under kings such as Parakramabahu I, who built the great Parakrama Samudra reservoir. The city held its place until the 13th century, when it was abandoned. Its ruins, including the rock-cut Gal Vihara Buddha statues and the Royal Palace, are well preserved and the site is a UNESCO World Heritage Site.",
    bestTime: "January to September",
    tips: "Hire a bicycle to explore the site, and start early to avoid midday heat.",
  },
  sigiriya: {
    history: "Sigiriya is a rock fortress rising about 200 metres from the central plain. In the 5th century King Kashyapa made it his capital and built a palace on the summit, with gardens, ponds and the mirror wall at its base. After his death it became a Buddhist monastery and was later abandoned. The famous frescoes of the maidens are still seen in a sheltered pocket of the rock, and the site is a UNESCO World Heritage Site.",
    bestTime: "January to September",
    tips: "Climb at opening time to avoid the heat and the crowds. There are about 1,200 steps, so wear sturdy shoes.",
  },
  talpe: {
    history: "Talpe is a quiet stretch of the south coast between Galle and Koggala. It has long been home to fishing communities, and the area is known for the traditional stilt fishermen who sit on poles over the surf. It is less developed than nearby Unawatuna, which gives it long, uncrowded beaches.",
    bestTime: "November to April",
    tips: "Stilt fishermen often ask for a tip after a photo, so keep small notes handy.",
  },
  tangalle: {
    history: "Tangalle is an old port on the south-east coast that was a trading post for the Dutch, who used it as a regional centre in the 17th century. Today it is a quiet fishing town surrounded by secluded beaches and lagoons. Nearby Rekawa Beach is one of the island's main nesting sites for green turtles.",
    bestTime: "November to April",
    tips: "Turtle nesting visits are at night with a local guide. Do not use flash or torches.",
  },
  trincomalee: {
    history: "Trincomalee has one of the finest natural deepwater harbours in the world, and has been a port for over two thousand years. The Koneswaram Temple on Swami Rock is one of the island's ancient Hindu temples, and the Portuguese destroyed it in 1622 when they built Fort Frederick, which the Dutch and British later held. Trincomalee drew great-power rivalry because of its harbour, and it has some of the island's best beaches nearby.",
    bestTime: "May to September (east coast dry season)",
    tips: "Whale watching and snorkelling at Pigeon Island are best in the morning when the sea is calm.",
  },
  udawalawe: {
    history: "Udawalawe National Park was created in 1972 to protect the catchment of the Udawalawe reservoir, which was built on the Walawe River in the 1960s and displaced farmland and wildlife. The park is a grassland and scrub landscape and is one of the best places on the island to see wild elephants all year. The Elephant Transit Home nearby cares for orphaned calves and returns them to the wild.",
    bestTime: "May to September, though elephants can be seen year-round",
    tips: "Take an early-morning or late-afternoon safari for the best wildlife viewing, and bring a hat and water.",
  },
  unawatuna: {
    history: "Unawatuna is a sheltered bay near Galle, and local tradition says the name comes from the Sinhala words meaning 'it just fell', linked to the Ramayana story of a piece of the Himalayas falling here. The bay was a quiet fishing village for centuries and has been a beach resort since the 1980s. The Japanese Peace Pagoda on the hill above has views over the coast.",
    bestTime: "November to April",
    tips: "Swim only in the sheltered parts of the bay, as currents can be strong outside it.",
  },
  weligama: {
    history: "Weligama means 'sandy village', named for its wide bay on the south coast. Its small island, Taprobane, was owned by the Count de Mauny, whose villa was built in the 1920s and later bought by the writer Paul Bowles. The bay is known for its gentle waves, and the stilt fishermen and the ancient Kushtarajagala statue nearby add to the area's heritage.",
    bestTime: "November to April",
    tips: "Beginners should book a surf lesson on the sandy bay, where waves are small and forgiving.",
  },
  yala: {
    history: "Yala was set aside as a wildlife sanctuary in 1900 and became a national park in 1938, making it one of Sri Lanka's oldest protected areas. It is a mix of scrub, lagoons and rocky outcrops, and it has one of the highest leopard densities in the world. The park also holds elephants, sloth bears and ancient ruins from the Kingdom of Ruhuna, and part of it was closed during the conflict years.",
    bestTime: "February to July, with the park closed in September and October",
    tips: "Book a jeep for the early morning safari, and wear neutral colours. Keep quiet near wildlife.",
  },
};

async function main() {
  const rows = await db.tourDestination.findMany();
  let done = 0;
  for (const r of rows) {
    const i = info[r.slug];
    if (!i) { console.log(`No text written for ${r.slug}`); continue; }
    await db.tourDestination.update({
      where: { id: r.id },
      data: { history: r.history || i.history, bestTime: r.bestTime || i.bestTime, tips: r.tips || i.tips },
    });
    done++;
  }
  console.log(`Updated ${done} destination(s)`);
}

main().finally(() => db.$disconnect());
