# AGENTS.md

This file provides guidance to AI coding agents working in this repository.

## Running the App

No build step required. You can open `index.html` directly in a browser (`file://`), or optionally serve it via a local web server:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000`.

## Architecture

This is a static, zero-build, no-backend recipe gallery using classic browser scripts (compatible with both `file://` and HTTP hosting):

- **`index.html`** — Shell with inline theme bootstrap (prevents light/dark flash), SVG sprites, filter buttons, recipes grid, and modal markup. Loads `recipes/*.js` followed by `js/utils.js`, `js/scaling.js`, `js/filters.js`, `js/modal.js`, and `js/main.js`.
- **`js/main.js`** — Recipe registration shim, rendering (home collections vs. flat search/filter grid), unified `applyFilters()`, keyboard navigation, and theme toggle.
- **`js/modal.js`** — Unified responsive recipe modal and shortcuts modal with focus trapping, backdrop close, servings scaling/reset, share/clipboard handling, and URL hash sync.
- **`js/filters.js`** — `COLLECTIONS` array, combined search + tag intersection (`filterRecipes()`), and collection bucketing (`groupIntoCollections()`).
- **`js/scaling.js`** — Ingredient parsing, formatting, and serving scaling (`parseMixedNumber()`, `formatNumber()`, `formatAmount()`, `formatStructuredIngredient()`, `scaleIngredient()`).
- **`js/utils.js`** — `escapeHtml()`, `getInitials()`, `createSlugFromTitle()`, `isImageReference()`, `isSafeUrl()`, and `isTypingElement()`.
- **`theme.css`** — Single source of truth for all design tokens: light/dark theme colors, surfaces, scrims, shadows/focus rings, typography roles (`--font-*`, `--text-*`, `--weight-*`, `--leading-*`, `--tracking-*`), 4px spacing scale (`--space-*`), radii (`--radius-*`), border widths, icon/control/badge sizes, layout constants, z-index layers, blur, opacity, and motion tokens. Always consume tokens from `theme.css` (and `.icon-sm`/`.icon-md`/`.icon-lg` for SVGs); never hardcode raw hex/`rgba` colors, raw font sizes/line-heights, raw border-radii, inline shadow blocks, or static spacing/radius offsets in `styles.css`, `index.html`, or JS templates.
- **`styles.css`** — Component and layout styling consuming tokens from `theme.css` and responsive breakpoints.
- **`recipes/*.js`** — One file per recipe. Each self-registers via `window.registerRecipe`.
- **`scripts/validate-recipes.mjs`** — Zero-dependency validator for recipe schemas, unique IDs/slugs, categories, tags, images, and `index.html` script references.
- **`tests/app.test.js`** — Unit tests using `node:test` and `node:assert/strict`.

## Verification Commands

```bash
npm run validate      # Validate all recipes, assets, and index.html references
npm test              # Run unit tests
npm run lint          # Run ESLint
npm run format:check  # Check Prettier formatting
```

### Recipe Registration Flow

Recipe files load synchronously before the module `js/main.js` executes, so they push a factory into `window.__preRegisteredRecipes`. When `js/main.js` loads, it defines `window.registerRecipe` and immediately drains `__preRegisteredRecipes`.

### Home View vs. Search/Filter View

`renderRecipes()` in `js/main.js` branches on whether a search term or active tag filters exist:
- **No active search/filter**: Renders curated collection sections defined by `COLLECTIONS` in `js/filters.js` (Indian Homestyle & Curries, Everyday Proteins & Bowls, Morning Rituals & Bowls, Air-Fried & Small Bites, The Café: Sips & Sweets), plus a "Fresh Finds" catch-all for uncategorized recipes.
- **Active search/filter**: Renders a flat grid with a result count header intersecting both search text and active tags.

### Ingredient Scaling

Ingredients can be stored as either plain strings or structured objects `{ amount, unit, rest, note }`. The optional `note` field (e.g. `"to taste"`) is shown in parentheses after the ingredient and is never scaled. If `amount` is `null` or omitted, only `rest` (and `note`) are displayed. `scaleIngredient()` handles plain strings (including ranges, fractions, and mixed numbers), and `formatStructuredIngredient()` handles structured objects. Both live in `js/scaling.js`.

## Adding a New Recipe

1. Create `recipes/<slug>.js` using this pattern (see any existing recipe for reference):

```javascript
(function () {
    const recipe = {
        id: <next available integer>,
        title: "Recipe Name",
        description: "One-line description",
        category: "curry|mains|breakfast|appetizer|side|beverage|dessert",
        tags: ["tag1", "tag2"],   // used for filter buttons
        time: "XX min",
        servings: "X",
        difficulty: "Easy|Medium|Hard",
        image: "images/<slug>.jpg",   // omit if no image
        references: [],               // image paths or URLs
        ingredients: [
            { amount: 1, unit: 'cup', rest: 'water' },
            "plain string ingredient"
        ],
        instructions: ["Step 1", "Step 2"]
    };

    if (typeof window.registerRecipe === 'function') {
        window.registerRecipe(recipe);
    } else {
        window.__preRegisteredRecipes = window.__preRegisteredRecipes || [];
        window.__preRegisteredRecipes.push(() => recipe);
    }
})();
```

2. Add a `<script src="recipes/<slug>.js"></script>` tag in `index.html` **before** the `<script src="js/utils.js"></script>` tag.

3. Place the image (if any) in `images/` (see [Generating Recipe Images](#generating-recipe-images) below).

### Writing Descriptions

- Keep `description` short and punchy (under ~65 characters) so it fits within the recipe card's 2-line clamp (`.recipe-description` in `styles.css`) without truncating.

### Writing Instructions

- Keep steps brief, direct, and unlabeled—avoid `"Label: ..."` prefixes (for example, prefer shorter individual steps like in `recipes/egg-curry.js` over fewer verbose ones).
- Keep steps non-verbose and skip obvious appliance or prep mechanics (for example, don't explain how to seal or open an Instant Pot, or how to rinse rice until the water runs clear).

### Recipe IDs

IDs must be unique integers. Find the current highest with:
```bash
grep -h "id:" recipes/*.js | grep -o '[0-9]*' | sort -n | tail -1
```

### Tags vs. Category

- `category` controls which **carousel section** a recipe appears in on the home view.
- `tags` controls which **filter buttons** match the recipe. Tags and category are independent; a recipe should have both.

### Valid filter tags (defined in `index.html` filter buttons)
`caffeine-free`, `gluten-free`, `dairy-free`

### The `references` field

Each entry in `references` is either an image path (matched by extension or `images/` prefix — rendered inline) or a URL (rendered as a link). References appear in a collapsible section at the bottom of the modal.

## Generating Recipe Images

When generating hero images for recipes, follow the editorial food-blog aesthetic established in `images/` (for example, `images/sweet-potato-pulusu.jpg`, `images/egg-curry.png`, and `images/palak-matar-dal.jpg`).

### Style Guidelines

- **Orientation:** Portrait (`3:4` or `4:5` aspect ratio).
- **Photography style:** High-quality, rich editorial food blog photography with warm natural window side-lighting and a shallow depth of field.
- **Dish presentation (foreground):**
  - Serve in a rustic speckled stoneware ceramic bowl or deep earthenware dish.
  - Depict the dish accurately using the recipe's actual ingredients, textures, cuts, and colors (e.g., exact vegetable shapes, skin colors, broth glossiness, and visible tempering/garnishes).
  - Add subtle wisps of steam for hot dishes.
- **Setting & props:**
  - Dark, rustic weathered wooden table.
  - Optionally include a small complementary side (such as steamed white rice) or a rustic spoon partially visible at the edge.
- **Background raw ingredients:**
  - Softly out of focus, but clearly recognizable raw ingredients from the recipe arranged naturally behind the hero bowl (whole produce, halved aromatics, small stoneware dishes of spices/pastes, fresh herbs).
- **Clean output:** No text, watermarks, or logos.

### Prompt Template

```text
Generate a single high-quality food photography image for a recipe blog in portrait orientation (3:4 or 4:5 aspect ratio).

Subject: <Recipe Name> (<short dish description>).
- Hero dish in the foreground: A rustic speckled stoneware ceramic bowl or deep earthenware serving bowl filled with <exact description of dish texture, broth/sauce color, main ingredients, and cuts>.
- Visible finishing touches on top: <tempering, spices, herbs, garnishes>. Subtle wisps of steam rising from the hot dish (if served hot).
- Surface & mood: Dark rustic weathered wooden table, warm natural window side-lighting, shallow depth of field, rich editorial food blog photography style.
- Background (softly out of focus, clearly recognizable raw ingredients): <list key raw ingredients, produce, spices, pastes, and herbs from the recipe>. Optionally include a small side bowl (e.g., rice) or rustic spoon partially visible at the edge.

Do not include any text, watermarks, or logos.
```

### Saving & Linking

1. Save the generated image in `images/<slug>.<ext>` (matching the file's actual extension, e.g., `.jpg` or `.png`).
2. Inspect the generated image before finishing to confirm accuracy against the recipe ingredients and style.
3. Link it via `image: "images/<slug>.<ext>"` in `recipes/<slug>.js`.

## Modal Layout

The recipe modal uses a single DOM structure styled responsively at the `768px` breakpoint:
- **Desktop (> 768px)**: Two-pane grid — ingredients on the left, instructions and references on the right, each independently scrollable.
- **Mobile (≤ 768px)**: Bottom-sheet dialog with a single vertically scrollable column.

## Carousel Collapsibility

Each collection section on the home view is a `.carousel-container`. Clicking (or pressing Enter/Space on) the `.section-header` toggles the `collapsed` class on the container, which hides its content. This is purely CSS-driven via the `collapsed` class in `styles.css`.
