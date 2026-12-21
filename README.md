# Culinary Canvas

A static, zero-build recipe gallery built with vanilla HTML, CSS, and classic JavaScript (works over both `file://` and HTTP).

## Project Structure

```
.
├── index.html                  # App shell, SVG sprites, filters, modals, recipe scripts
├── styles.css                  # Light/dark theme tokens, grid layout, responsive modal
├── js/
│   ├── main.js                 # Bootstrap, registration shim, keyboard nav, theme toggle
│   ├── modal.js                # Accessible responsive modal, focus trap, share, URL hash
│   ├── filters.js              # Collections, unified search + tag filtering
│   ├── scaling.js              # Ingredient parsing, formatting, and serving scaling
│   └── utils.js                # Escaping, slug generation, URL validation
├── recipes/                    # One self-registering JS file per recipe
├── images/                     # Hero and reference photography
├── scripts/
│   └── validate-recipes.mjs    # Zero-dependency recipe & asset validator
└── tests/
    └── app.test.js             # Unit tests using Node's built-in test runner
```

## Features

- **Single-Source Recipes**: Each recipe lives in one JS file and self-registers via `window.registerRecipe`.
- **Zero-Build Static Hosting**: Works directly on GitHub Pages or any local static server.
- **Curated Home Collections**: Groups recipes by category with collapsible sections.
- **Combined Search & Dietary Filtering**: Intersects live search with `dairy-free`, `gluten-free`, and `caffeine-free` filters.
- **Responsive Recipe Modal**: Two-pane layout on desktop (`> 768px`), bottom sheet on mobile (`<= 768px`), with ingredient scaling, reset button, share link, and deep-linking via URL hash (`#<slug>`).
- **Keyboard Navigation & Themes**: Full keyboard shortcuts (`/` search, `↑`/`↓` navigate, `Enter` open, `T` toggle theme, `?` shortcuts help, `Esc` close) plus flash-free light/dark mode.

## Running Locally

Open `index.html` directly in your browser, or optionally serve the repository over HTTP:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000`.

## Validation & Tests

```bash
npm run validate      # Check recipe schemas, IDs, slugs, tags, images, and index.html
npm test              # Run unit tests (node:test)
npm run lint          # Run ESLint across app, recipes, scripts, and tests
npm run format:check  # Check Prettier formatting
```

## Adding a New Recipe

1. Create `recipes/<slug>.js` (see [AGENTS.md](AGENTS.md) for schema and writing conventions).
2. Add `<script src="recipes/<slug>.js"></script>` in `index.html` **before** `<script src="js/utils.js"></script>`.
3. Save the recipe image in `images/` and reference it from `recipes/<slug>.js`.
4. Run `npm run validate` to verify everything matches.
