# 👗 StyleCast

**A wardrobe for the route — plotted, layered, packed.**

StyleCast is a fashion-travel app that generates outfit suggestions, packing lists, and local etiquette notes for multi-city itineraries — all based on real climate data.

> 🤖 **This was my first experiment with [Claude](https://claude.ai) as a design & coding partner.** The entire app — architecture, logic, UI, SVG illustrations — was built in conversation with Claude, iterating from a blank file to a working product.

---

## 🌤️ Demo

Serve the folder locally and open `StyleCast.html`:

```bash
npx serve .
# → http://localhost:3000/StyleCast.html
```

Or with Python:

```bash
python -m http.server 8080
# → http://localhost:8080/StyleCast.html
```

> Opening `StyleCast.html` directly via `file://` won't work — browsers block ES module loading from the filesystem.

---

## 🧵 Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | React 18 via CDN (UMD) — no build step, no bundler |
| **JSX** | Babel Standalone 7 — in-browser transpilation |
| **Styling** | Vanilla CSS — editorial typographic grid, dark mode |
| **Maps** | Hand-crafted SVG world map with geographic zoom/pan |
| **Illustrations** | ~60 inline SVG garment silhouettes with pattern overlays (stripe, check, dot, floral, geo, houndstooth, plaid, abstract, animal, paisley, colorblock) |
| **Weather** | Open-Meteo Forecast API (live 16-day) + Geocoding API (city search) + built-in climate normals as fallback |
| **Persistence** | localStorage for route, preferences, and dynamic cities |
| **Hosting** | Any static file server — zero dependencies, zero build |

The whole app runs from a single HTML file that loads `.jsx` and `.js` sources from `src/`. No `package.json`, no `node_modules`, no CI pipeline.

---

## ✨ Features

- 🗺️ **Route editor** — add, remove, and reorder city stops with date + nights
- 🔍 **City search** — find any city worldwide via Open-Meteo geocoding
- 🌡️ **Live weather** — real 16-day forecasts from Open-Meteo for near-future trips, climate normals as silent fallback
- 👔 **Generative outfit engine** — thousands of unique looks from 67 archetypes × 23 fabrics × 11 cuts × 12 patterns × 35 colors, shaped by 18 style profiles
- 👗 **Dress & skirt support** — dresses replace base+bottom as a single hero piece in warm weather
- 🌸 **Pattern system** — garments carry print types (stripe, check, dot, floral, geo, houndstooth, plaid, abstract, animal, paisley, colorblock) rendered as SVG pattern fills
- ✏️ **SVG moodboard** — fashion illustration silhouettes instead of stock photos
- 🧳 **Packing list** — deduplicated across all stops, annotated with quantities and categories
- 🛍️ **Shop links** — click any garment to search Zalando, ASOS, or Uniqlo
- 🎌 **Local etiquette** — shoulders, necklines, dress codes, and cultural notes per country
- 📤 **Export / Import** — save and load routes as JSON or CSV
- 🔗 **Shareable links** — encode the full route + settings into a URL
- 🌙 **Dark mode** — toggle via the Tweaks panel
- 💾 **Persistence** — route and preferences survive page reloads via localStorage
- 🌐 **i18n** — English and German

---

## 📂 Project Structure

```
StyleCast.html        Entry point — loads React + Babel via CDN
src/
  engine.js           Pure logic: weather, wardrobe, outfit scoring, packing, shop URLs
  geo.js              Low-poly world map geometry for the SVG route map
  cityApi.js          City search via Open-Meteo geocoding + climate synthesis
  i18n.js             Translation strings (EN / DE)
  App.jsx             Root component, state management, localStorage, routing
  Controls.jsx        Route editor, mood slider, style & scheme pickers, import/export
  Map.jsx             Interactive SVG map with geographic zoom & pan
  Outfits.jsx         Outfit cards, SVG garment illustrations, pattern overlays, shop rows
  Sections.jsx        Share bar, etiquette, packing list, colophon
  styles.css          All styles — editorial grid, moodboard, dark mode
```

---

## 🧥 Style Profiles

18 styles in four groups:

| Group | Styles |
|---|---|
| **CLASSIC** | minimalist · parisienne · preppy · old-money · scandi |
| **EXPRESSIVE** | kawaii · romantic · bohemian · cottagecore · maximalist |
| **EDGE** | avantgarde · grunge · streetwear · dark-academia · art-deco |
| **FUNCTIONAL** | utility · athleisure · coastal |

Each style shapes fabric choices, cuts, patterns, color palettes, layering, and outfit naming.

---

## ☁️ No API Keys Required

City search uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) and live weather uses the [Open-Meteo Forecast API](https://open-meteo.com/en/docs) — both free, no registration, open CORS. Climate normals are built-in for 12 curated cities; dynamic profiles are synthesised from latitude for all others. If the forecast API is unreachable, the app falls back silently to climate normals.
