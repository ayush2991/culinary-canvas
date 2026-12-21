import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { loadAppModules } from "./load-modules.mjs";

const { filters, utils } = loadAppModules(["utils.js", "filters.js"]);
const { COLLECTIONS } = filters;
const { createSlugFromTitle, isImageReference } = utils;

const ROOT = process.cwd();
const RECIPES_DIR = path.join(ROOT, "recipes");
const IMAGES_DIR = path.join(ROOT, "images");
const INDEX_HTML_PATH = path.join(ROOT, "index.html");

const REQUIRED_FIELDS = [
  "id",
  "title",
  "description",
  "category",
  "tags",
  "time",
  "servings",
  "difficulty",
  "ingredients",
  "instructions",
];
const MAX_DESCRIPTION_LENGTH = 65;

const errors = [];
const warnings = [];

const html = fs.readFileSync(INDEX_HTML_PATH, "utf8");
const htmlNoComments = html.replace(/<!--[\s\S]*?-->/g, "");

const scriptRefs = [
  ...htmlNoComments.matchAll(/<script\s+src="recipes\/([^"]+)"/g),
].map((m) => m[1]);
const scriptRefSet = new Set(scriptRefs);

const validFilterTags = new Set(
  [...htmlNoComments.matchAll(/data-tag="([^"]+)"/g)]
    .map((m) => m[1].toLowerCase())
    .filter((tag) => tag !== "all")
);

const validCategories = new Set(
  COLLECTIONS.flatMap((c) => c.categories.map((cat) => cat.toLowerCase()))
);

const recipeFiles = fs
  .readdirSync(RECIPES_DIR)
  .filter((f) => f.endsWith(".js"))
  .sort();

const seenIds = new Map();
const seenSlugs = new Map();
const referencedImages = new Set();

for (const file of recipeFiles) {
  if (!scriptRefSet.has(file)) {
    errors.push(
      `recipes/${file}: not included as a <script> tag in index.html`
    );
  }

  const fullPath = path.join(RECIPES_DIR, file);
  const code = fs.readFileSync(fullPath, "utf8");
  const registered = [];
  const sandbox = {
    window: {
      registerRecipe: (r) => registered.push(typeof r === "function" ? r() : r),
    },
    console,
  };

  try {
    vm.runInNewContext(code, sandbox, { filename: file });
  } catch (err) {
    errors.push(`recipes/${file}: failed to execute (${err.message})`);
    continue;
  }

  if (registered.length !== 1) {
    errors.push(
      `recipes/${file}: expected 1 registered recipe, got ${registered.length}`
    );
    continue;
  }

  const recipe = registered[0];
  for (const field of REQUIRED_FIELDS) {
    if (recipe[field] === undefined || recipe[field] === null) {
      errors.push(`recipes/${file}: missing required field "${field}"`);
    }
  }

  if (!Number.isInteger(recipe.id) || recipe.id <= 0) {
    errors.push(
      `recipes/${file}: id must be a positive integer (got ${recipe.id})`
    );
  } else if (seenIds.has(recipe.id)) {
    errors.push(
      `recipes/${file}: duplicate id ${recipe.id} (also in ${seenIds.get(recipe.id)})`
    );
  } else {
    seenIds.set(recipe.id, file);
  }

  const slug = createSlugFromTitle(recipe.title);
  if (!slug) {
    errors.push(`recipes/${file}: title produces empty URL slug`);
  } else if (seenSlugs.has(slug)) {
    errors.push(
      `recipes/${file}: duplicate slug "${slug}" (also in ${seenSlugs.get(slug)})`
    );
  } else {
    seenSlugs.set(slug, file);
  }

  if (
    typeof recipe.description === "string" &&
    recipe.description.length > MAX_DESCRIPTION_LENGTH
  ) {
    warnings.push(
      `recipes/${file}: description is ${recipe.description.length} chars (recommended <= ${MAX_DESCRIPTION_LENGTH})`
    );
  }

  if (
    typeof recipe.category === "string" &&
    !validCategories.has(recipe.category.toLowerCase())
  ) {
    warnings.push(
      `recipes/${file}: category "${recipe.category}" is not mapped to any home collection`
    );
  }

  if (Array.isArray(recipe.tags)) {
    for (const tag of recipe.tags) {
      if (!validFilterTags.has(String(tag).toLowerCase())) {
        warnings.push(
          `recipes/${file}: tag "${tag}" does not match any filter button in index.html`
        );
      }
    }
  } else {
    errors.push(`recipes/${file}: tags must be an array`);
  }

  const servingsNum = Number(recipe.servings);
  if (!Number.isFinite(servingsNum) || servingsNum <= 0) {
    errors.push(
      `recipes/${file}: servings must be a positive number (got "${recipe.servings}")`
    );
  }

  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    errors.push(`recipes/${file}: ingredients must be a non-empty array`);
  }

  if (!Array.isArray(recipe.instructions) || recipe.instructions.length === 0) {
    errors.push(`recipes/${file}: instructions must be a non-empty array`);
  }

  if (recipe.image) {
    const imgPath = path.join(ROOT, recipe.image);
    if (!fs.existsSync(imgPath)) {
      errors.push(`recipes/${file}: image not found at "${recipe.image}"`);
    } else {
      referencedImages.add(path.basename(recipe.image));
    }
  }

  if (Array.isArray(recipe.references)) {
    for (const ref of recipe.references) {
      if (isImageReference(ref)) {
        const refPath = path.join(ROOT, ref);
        if (!fs.existsSync(refPath)) {
          errors.push(`recipes/${file}: reference image not found at "${ref}"`);
        } else {
          referencedImages.add(path.basename(ref));
        }
      }
    }
  }
}

for (const scriptFile of scriptRefs) {
  if (!fs.existsSync(path.join(RECIPES_DIR, scriptFile))) {
    errors.push(
      `index.html: references missing recipe file "recipes/${scriptFile}"`
    );
  }
}

const imageFiles = fs
  .readdirSync(IMAGES_DIR)
  .filter((f) => !f.startsWith("."))
  .sort();

for (const imgFile of imageFiles) {
  if (!referencedImages.has(imgFile)) {
    warnings.push(`images/${imgFile}: not referenced by any recipe`);
  }
}

if (warnings.length > 0) {
  console.warn("Warnings:");
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error("Validation failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Validated ${recipeFiles.length} recipes and ${imageFiles.length} images (${warnings.length} warnings).`
);
