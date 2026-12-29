# New Sri Balaji Bhavan

A vegetarian restaurant in Mangadu, Chennai. The main Vite site keeps its original layout and combines photography and motion from Filter Coffee Nights and Chennai Street Poster. The three standalone designs remain available for comparison. Online ordering is pending.

## Open the previews

Open [designs.html](../designs.html) in a browser and select a photo. No install, build or server is required. Keep the sibling folders together so relative image paths work on disk.

- [Banana Leaf Heritage](../designs/design-1.html) frames idli in a brass arch. Kolam lines and a rotating plate on a banana leaf carry the story through the green and cream layout.
- [Filter Coffee Nights](../designs/design-2.html) uses a dark, warm palette, a manually controlled hero, full-bleed dissolves and rising coffee steam.
- [Chennai Street Poster](../designs/design-3.html) uses tilted photographs, oversized lettering, a moving type strip and a sideways menu with arrow controls.

Scroll on a desktop to progress through the three signature dishes. Small or short screens and reduced-motion mode show the sequence in normal document order. Use the footer motion control to pause automatic motion. Open a gallery image with Enter, navigate with the arrow keys and close with Escape.

GSAP and ScrollTrigger 3.13.0 load from jsDelivr when motion is enabled. Local CSS and browser animations provide an offline fallback. The embedded Google map and external directions need internet access. With scripts disabled, the full menu remains readable and gallery links open the photos directly.

## Folder structure

```text
designs.html                    Preview chooser
designs/
  design-1.html … design-3.html  Complete pages with static fallback content
  shared/
    site.css                    Layout, theme variables and CSS motion
    site.js                     Navigation, filters, ordering and lightbox
    motion.js                   Scroll effects, GSAP and native fallback
    menu.js                     Shared dish data, renderer and order URL
    kolam.svg, leaf.svg, grain.svg
balaji-bhavan/
  README.md                     This guide
  index.html                    Main Vite homepage
  public/menu-photos/           Shared local photographs
  src/                          App, styles, menu and photo metadata
    photo-motion.js             Scroll progress and one-time entrances
    photo-motion.css            Image treatments and transitions
```

## Edit the previews

- **Dishes** — Edit the rows in [menu.js](../designs/shared/menu.js). Each row contains a photo ID, name, category, short description and alt text. Categories create their own filter buttons. The pages use all entries for the menu. Change the space-separated IDs on the signature and gallery `data-dishes` attributes to adjust their selections. Keep referenced IDs in the list, including the Nights hero choices in `site.js`.
- **Photos** — Put approved JPEGs in [public/menu-photos](public/menu-photos) with names matching the IDs plus `.jpg`. For a hero or story change, update the image and alt text in the page, the preview chooser, social metadata and JSON-LD. Update the photo credits in each footer. Existing credits come from `src/photo-catalog.json` and the photos are cropped in CSS.
- **Static fallback** — Changes to menu data appear on reload with JavaScript. After editing dishes or selections, run `node designs/shared/menu.js` from the workspace root to refresh the embedded HTML for visitors without scripts. This maintenance step is optional for viewing.
- **Contact** — Update all three HTML files. Search for `+919150047779`, `+91 91500 47779`, `68 Main Road` and `68+Main+Road`. Keep the mobile links, visible address, map, directions URL and Restaurant JSON-LD consistent.
- **Ordering** — Set `ORDER_APP_URL` in `designs/shared/menu.js` to the verified HTTPS checkout URL. Until then the banner says “Coming soon” and the mobile Order action jumps to that notice. When configured, both links open the external checkout. No payment details are collected on these pages.
- **Styling** — Edit the variables at the top of `site.css`. The body classes are `leaf`, `night` and `poster`.

## Main Vite site

The main website uses Vite and vanilla JavaScript. From the `balaji-bhavan` directory, run:

```sh
npm install
npm run dev
```

For a production build and local preview:

```sh
npm run build
npm run preview
```

The production base path is `/balaji-bhavan/`. Deploy the generated `dist` directory to that path. The standalone design studies are outside this build.

Restaurant name, address and printed telephone number come from the supplied receipt. The site includes meal tabs, a searchable menu dialog, photo lightboxes, mobile navigation, phone links and map directions. It uses Google Fonts with local fallbacks. Its menu lives in `src/menu.js`, with behaviour in `src/main.js`, content in `index.html` and styles in `src/*.css`. It includes no backend or payment processing.

The hero changes from palak paneer to masala dosa as you scroll. The coffee photo has a brief steam effect, and the meal and gallery images slide into position. GSAP and ScrollTrigger 3.13.0 enhance the scroll effects when available. Local JavaScript handles the same scroll ranges without the CDN. Reduced-motion mode keeps the photos still and skips loading the animation libraries.

Use local photos from `public/menu-photos/`. Update hero, story and gallery images and alt text in `index.html`. Set meal card images through `categorySubjects` in `src/main.js`. Keep attribution in `src/photo-catalog.json` so the Photo credits dialog includes the featured photos. Individual dish overrides live in `src/dish-photos.json`.

## Pending before launch

- TODO: Confirm dish availability and descriptions. The proposed menu includes South Indian, North Indian, Indo-Chinese and other vegetarian dishes.
- TODO: Prices and opening hours have not been supplied. They are omitted.
- TODO: Supply and test the online order URL, delivery and payment flow.
- TODO: Confirm the exact restaurant map pin, address and telephone with the owner.
- TODO: Approve the illustrative project photos and attribution, or replace them with restaurant photography.
- TODO: Once the deployment domain is known, set absolute public image URLs for social cards and JSON-LD and add the production canonical and Open Graph page URLs.
