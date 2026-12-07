// Removes the "DEMO" test records. Usage: node scripts/remove-demo-data.cjs [path-to-db]
const { createClient } = require("@libsql/client");
const db = createClient({ url: "file:" + (process.argv[2] || "./dev.db") });

(async () => {
  const media = (await db.execute("select imageUrl u from TourDestination where name = 'DEMO Tour Place'")).rows.map((r) => String(r.u).replace("/media/", ""));
  const tour = "(select id from TourPackage where title = 'DEMO Tour Package')";
  const statements = [
    "delete from Inquiry where email in ('demo.contact@example.com', 'demo.tour@example.com')",
    "delete from Review where customerName = 'DEMO Reviewer'",
    "delete from GalleryImage where title = 'DEMO Gallery Photo'",
    ...["TourStop", "TourItineraryDay", "PackagePricing", "PackageInclusion", "PackageExclusion", "TourImage"].map((t) => `delete from ${t} where tourId in ${tour}`),
    "delete from TourPackage where title = 'DEMO Tour Package'",
    "delete from TourDestination where name = 'DEMO Tour Place'",
    "delete from Destination where name = 'DEMO Destination'",
    ...media.map((name) => ({ sql: "delete from MediaFile where name = ?", args: [name] })),
  ];
  const results = await db.batch(statements, "write");
  console.log("Removed rows:", results.reduce((n, r) => n + r.rowsAffected, 0));
})();
