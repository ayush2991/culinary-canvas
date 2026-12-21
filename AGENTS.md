# AGENTS.md

This file provides guidance to AI coding agents working in this repository.

## Running the App

No build step required. Serve files via a local web server (required due to CORS restrictions):

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000`.

## Architecture

This is a static, no-backend recipe gallery. There are three source files:

- **`index.html`** — Shell with SVG sprites, filter buttons, the recipes grid, and modal markup. Also contains the ordered `<script>` tags that load each recipe file before `script.js`.
- **`script.js`** — All application logic: recipe registration shim, rendering (home carousels vs. search/filter flat grid), modal with ingredient scaling, search, tag filtering, URL hash routing, and theme toggle.
- **`styles.css`** — All styling.
- **`recipes/*.js`** — One file per recipe. Each self-registers via `window.registerRecipe`.

### Recipe Registration Flow

Recipe files load before `script.js`. If `registerRecipe` isn't defined yet, recipes push a factory into `window.__preRegisteredRecipes`. When `script.js` loads, it defines `window.registerRecipe` and immediately drains `__preRegisteredRecipes`.

### Home View vs. Search/Filter View

`renderRecipes()` in `script.js` branches on whether a search term or active tag filters exist:
- **No active search/filter**: Renders curated carousel sections defined by the `COLLECTIONS` array (Indian Homestyle & Curries, Everyday Proteins & Bowls, Morning Rituals & Bowls, Air-Fried & Small Bites, The Café: Sips & Sweets), plus a "Fresh Finds" catch-all for uncategorized recipes.
- **Active search/filter**: Renders a flat grid with a result count header.

### Ingredient Scaling

Ingredients can be stored as either plain strings or structured objects `{ amount, unit, rest, note }`. The optional `note` field (e.g. `"to taste"`) is shown in parentheses after the ingredient and is never scaled. If `amount` is `null` or omitted, only `rest` (and `note`) are displayed. The `scaleIngredient()` function handles plain strings (including ranges, fractions, and mixed numbers). Structured objects are scaled directly in `openModal()`. The `data-orig` attribute on each `<li>` stores the original value for rescaling.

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

2. Add a `<script src="recipes/<slug>.js"></script>` tag in `index.html` **before** the `<script src="script.js">` tag.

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

The modal has two layouts driven by `window.innerWidth <= 700`:
- **Desktop (> 700px)**: Two-pane layout — left pane shows the image/stats/ingredients, right pane shows instructions and references.
- **Mobile (≤ 700px)**: Single-column layout with collapsible `<details>` sections for ingredients and instructions.

## Carousel Collapsibility

Each collection section on the home view is a `.carousel-container`. Clicking (or pressing Enter/Space on) the `.section-header` toggles the `collapsed` class on the container, which hides its content. This is purely CSS-driven via the `collapsed` class in `styles.css`.
