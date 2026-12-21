# Cafe Milano — Immersive 3D Coffee Brand Experience

A full MERN website for **Cafe Milano (100% Nepalese Coffee)**: an immersive, 3D, scroll-animated public site plus a secure admin dashboard.

- **Frontend:** React 19 + Vite, JavaScript, Tailwind CSS v4, React Router, Axios, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger, Motion for React, Lenis, Lucide React
- **Backend:** Node.js, Express 5 (REST), MongoDB + Mongoose, JWT (httpOnly cookie) + bcrypt, express-validator, helmet, CORS, rate limiting, multer uploads

## Quick start

Requirements: Node 20+ and a MongoDB database (local `mongod`, Docker `docker run -d -p 27017:27017 mongo:7`, or MongoDB Atlas).

```bash
npm install            # root tools (concurrently)
npm run install:all    # server + client dependencies

cp server/.env.example server/.env   # then set MONGODB_URI and a long random JWT_SECRET
cp client/.env.example client/.env   # optional: set VITE_SITE_URL to the real domain

npm run seed           # demo products, gallery renders and editable copy (safe to re-run)
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='ChooseAStrongPass1' npm run create-admin

npm run dev            # API on :5000, site on http://localhost:5173 (Vite proxies /api)
```

Admin dashboard: `http://localhost:5173/admin` (not linked from the public site, `noindex`, and every admin API route requires a valid session).

### Production

```bash
npm run build          # builds client/dist and writes sitemap.xml + robots.txt
npm start              # NODE_ENV=production: Express serves the API and the built site on one origin
```

Set `CLIENT_ORIGIN` (comma-separated) if the frontend is served from a different origin, and `VITE_SITE_URL` before building so canonical URLs, Open Graph tags and the sitemap use the real domain.

## Project structure

```
client/
  public/brand/        Cafe Milano logo (transparent-background version of the original) + favicons + OG image
  public/media/        Pre-rendered stills of the 3D scenes (WebGL fallbacks, gallery + story demo images)
  render.html          Dev-only render studio used to regenerate those stills (not part of the build)
  src/
    animations/        GSAP setup, Lenis smooth scroll, split-text reveal, image mask reveal
    components/
      navigation/      Navbar (animated indicators), mobile menu (focus-trapped), footer
      layout/          Layout + page transitions, preloader, custom cursor, SEO, page hero
      sections/        Homepage sections (Hero, Manifesto, Coffee Universe, Bean Journey, Products, Story, Experience, Why, Gallery, Enquiry)
      three/           Procedural 3D objects (bean, cup, bag, grinder, espresso station), scenes and the shared lazy Canvas
      admin/           Dashboard layout and UI kit
      ui/              Buttons (magnetic), forms, lightbox, marquee, labels…
    context/ hooks/ services/ config/ utils/ pages/
server/
  config/ controllers/ middleware/ models/ routes/ utils/  app.js  server.js
brand-assets/          The logo exactly as uploaded
```

## Pages

Home · About Us · Our Coffee · Product Details (`/coffee/:slug`) · Experience Center · Gallery · Contact Us · Admin Login · Admin Dashboard (overview, products, gallery, enquiries, subscribers, website content, account) · 404.

## API

Public

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/products` | Published products (`?featured=true`) |
| GET | `/api/products/:slug` | Product + related |
| GET | `/api/gallery` | Published gallery items (`?category=`) |
| GET | `/api/content` | All editable website copy, keyed by block (see `server/utils/contentSchema.js`) |
| POST | `/api/enquiries` | Contact or business enquiry (category routes it to `ContactEnquiry` or `BusinessEnquiry`) |
| POST | `/api/newsletter` | Newsletter subscription |
| POST | `/api/launch-notifications` | Experience Center launch list |
| POST | `/api/auth/login` · `/logout` · GET `/me` · PATCH `/password` | Admin auth |

Admin (session required): `/api/admin/overview`, `/products`, `/gallery`, `/enquiries/:type` (+ `/export` CSV), `/subscribers/:list` (+ `/export`), `/content/:key`, `/uploads`. Delete actions require the `admin` role; `editor` accounts can edit.

Security: bcrypt (12 rounds), JWT in an httpOnly `SameSite=Strict` cookie, login lockout after 5 failures, rate limits on forms and login, honeypot + timing spam guard, helmet headers (CSP in production), strict CORS allow-list, validated and length-limited input, centralised error handler, upload type/size limits. No secrets reach the frontend.

## Troubleshooting: the site only shows grey placeholders

The site shows skeletons when it can't load content from the API. Check in this order:

1. Open `http://localhost:<client port>/api/health` (for example `http://localhost:5174/api/health`). It should show `"app":"cafe-milano"` and `"db":"connected"`.
   - **Page not found, or JSON without `"app":"cafe-milano"`:** the dev proxy is reaching a different app. Another project is probably using port 5000. Set `PORT=5050` (any free port) in `server/.env`, then restart **both** the API and the client. The Vite proxy reads that port automatically (look for `[vite] proxying /api ... to` in the client terminal).
   - **`"db":"disconnected"`:** start MongoDB and check `MONGODB_URI` in `server/.env`. The API reconnects on its own.
   - **Nothing loads:** the API isn't running. Run `npm run dev` from the project root, or `npm run dev --prefix server`.
2. If you set `VITE_API_URL` in `client/.env`, remove it for local development. Then restart the client.

## Editing website content

All website copy (navigation, footer, every home section, page heroes, SEO titles and descriptions, contact details, form labels shown to visitors, 404 page) lives in MongoDB and is edited under **Admin › Website content**. Nothing needs a code change.

- `server/utils/contentSchema.js` describes every block and field. The admin editor is generated from it, saves are validated against it, and its defaults seed the database (`npm run seed` adds new blocks and fields without overwriting edits).
- To add a new editable field: add it to the schema, read it with `useContent('<block>')` in the component, then run `npm run seed`.
- Kept in code on purpose: routes, images and icons, 3D scenes, and small form microcopy (field labels, validation messages).

### When the database is unavailable

The API keeps running and answers `503` while MongoDB is down, and reconnects automatically. The site has no hardcoded fallback copy: it shows skeleton placeholders (and hides forms) instead of possibly outdated text, retries every 15 seconds and fills in as soon as the database is back.

## Content rules (important)

- **Demo content is clearly marked.** All seeded products and gallery images have `isDemo: true` and show a "Demo" badge. Replace them in the admin dashboard with confirmed products and approved photography, then untick "Demonstration content".
- No founding dates, partnerships, certifications, origins or opening dates are invented. Product origins are seeded as "to be confirmed".
- Contact details are empty until filled in under **Admin › Website content**; empty fields are hidden on the site.
- The Experience Center visuals are labelled as a concept visualisation, with no opening date.

## 3D, motion and performance

- All 3D objects are procedural (no model downloads) and share cached geometry/materials. Scenes are code-split, mount only when near the viewport, pause rendering offscreen, adapt pixel ratio to the device and measured FPS, and reduce particle/bean counts on mobile.
- If WebGL is unavailable, each scene shows a pre-rendered still of itself.
- `prefers-reduced-motion` disables smooth scrolling, the scroll-pinned sequence (replaced by a static list), parallax and heavy transitions.
- Custom cursor and magnetic buttons only run on fine-pointer devices.

## Logo

`brand-assets/cafe-milano-logo-original.png` is the uploaded file. `client/public/brand/logo*.png|webp` is the same artwork, cropped to its bounds with the white background made transparent so it sits on dark sections. Colours and proportions are unchanged.
