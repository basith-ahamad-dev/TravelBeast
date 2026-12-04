# Images

| Folder | What goes here |
|---|---|
| `images/brand/` | Logos (`logo.jpg` is also the browser tab icon) |
| `images/hero/` | Large panoramas for the top of the home page |
| `images/places/` | One photo per place, used by the home map and activity cards (`sigiriya.jpg`) |
| `images/tours/` | Tour package photos and default page banners (`TP-1.jpg` …) |
| `images/map/` | Illustrated Sri Lanka map and the van that drives on it |
| `images/icons/` | Small interface marks (Google logo, verified tick) |
| `images/decor/` | Decorative artwork (see `src/components/ui/Art.tsx`) |
| `brochure/` | Everything from the printed brochure, sorted by section, plus the PDF |

`brochure/places/` files are named `<place-slug>-<number>.jpg`.

## Rules
- New files: lowercase names with hyphens, in the folder matching their use.
- Image paths are also saved in the database. If you move or rename a file, add a
  migration in `prisma/migrations/` (see `0005_image_folders`).
- Photos uploaded in the admin panel are not stored here (Cloudinary, or `/uploads` in development).
- Original design files (not served by the website) are in `design-source/` at the project root.
