import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loadAppModules } from "../scripts/load-modules.mjs";

const { utils, scaling, filters } = loadAppModules();
const {
  escapeHtml,
  createSlugFromTitle,
  getInitials,
  isImageReference,
  isSafeUrl,
} = utils;
const {
  parseMixedNumber,
  formatNumber,
  formatAmount,
  formatStructuredIngredient,
  scaleIngredient,
} = scaling;
const { filterRecipes, groupIntoCollections } = filters;

describe("utils", () => {
  it("escapes HTML special characters", () => {
    assert.equal(
      escapeHtml("<script>\"alert('x')\"&</script>"),
      "&lt;script&gt;&quot;alert(&#39;x&#39;)&quot;&amp;&lt;/script&gt;"
    );
  });

  it("creates clean slugs without leading/trailing hyphens", () => {
    assert.equal(
      createSlugFromTitle("  Sweet Potato Pulusu!  "),
      "sweet-potato-pulusu"
    );
    assert.equal(
      createSlugFromTitle("Ameer's Fish (Spicy)"),
      "ameers-fish-spicy"
    );
    assert.equal(createSlugFromTitle("--Hello World--"), "hello-world");
  });

  it("computes initials from title", () => {
    assert.equal(getInitials("Palak Matar Dal"), "PM");
    assert.equal(getInitials("Rajma"), "R");
  });

  it("validates image and link URLs safely", () => {
    assert.equal(isImageReference("images/foo.jpg"), true);
    assert.equal(isImageReference("https://example.com/a.png"), true);
    assert.equal(isImageReference("https://example.com/recipe"), false);
    assert.equal(isSafeUrl("images/foo.jpg"), true);
    assert.equal(isSafeUrl("images/../secret.txt"), false);
    assert.equal(isSafeUrl("https://example.com/recipe"), true);
    assert.equal(isSafeUrl("javascript:alert(1)"), false);
  });
});

describe("scaling", () => {
  it("parses mixed numbers, fractions, and decimals", () => {
    assert.equal(parseMixedNumber("1 1/2"), 1.5);
    assert.equal(parseMixedNumber("3/4"), 0.75);
    assert.equal(parseMixedNumber("2,5"), 2.5);
    assert.equal(parseMixedNumber("1/0"), null);
    assert.equal(parseMixedNumber("pinch"), null);
  });

  it("formats numbers as clean fractions or decimals", () => {
    assert.equal(formatNumber(2), "2");
    assert.equal(formatNumber(0.5), "1/2");
    assert.equal(formatNumber(1.25), "1 1/4");
    assert.equal(formatNumber(0.333), "1/3");
  });

  it("formats amounts and converts >= 1000g to kg", () => {
    assert.equal(formatAmount(500, "g"), "500 g");
    assert.equal(formatAmount(1500, "g"), "1 1/2 kg");
    assert.equal(formatAmount(10, "%"), "10%");
    assert.equal(formatAmount(null, "tsp"), "");
  });

  it("formats structured ingredients with scaling and notes", () => {
    assert.equal(
      formatStructuredIngredient(
        { amount: 0.5, unit: "cup", rest: "Rice", note: "rinsed" },
        2
      ),
      "1 cup Rice (rinsed)"
    );
    assert.equal(
      formatStructuredIngredient(
        { amount: null, unit: "", rest: "Salt", note: "to taste" },
        3
      ),
      "Salt (to taste)"
    );
  });

  it("scales plain-string ingredients including ranges and prefixes", () => {
    assert.equal(scaleIngredient("1/2 cup milk", 2), "1 cup milk");
    assert.equal(scaleIngredient("1-2 tsp oil", 2), "2-4 tsp oil");
    assert.equal(
      scaleIngredient("about 1 1/2 cups water", 2),
      "about 3 cups water"
    );
    assert.equal(scaleIngredient("(2 tbsp ghee)", 0.5), "(1 tbsp ghee)");
    assert.equal(scaleIngredient("Salt to taste", 2), "Salt to taste");
  });
});

describe("filters", () => {
  const sample = [
    {
      id: 1,
      title: "Palak Dal",
      description: "Spinach lentils",
      category: "curry",
      tags: ["gluten-free", "dairy-free"],
    },
    {
      id: 2,
      title: "Masala Chai",
      description: "Spiced black tea",
      category: "beverage",
      tags: ["gluten-free"],
    },
    {
      id: 3,
      title: "Mystery Dish",
      description: "Special experiment",
      category: "experimental",
      tags: ["dairy-free"],
    },
  ];

  it("intersects search term and active tags", () => {
    const res = filterRecipes(sample, {
      searchTerm: "palak",
      activeTags: new Set(["dairy-free"]),
    });
    assert.deepEqual(
      res.map((r) => r.id),
      [1]
    );

    const none = filterRecipes(sample, {
      searchTerm: "chai",
      activeTags: new Set(["dairy-free"]),
    });
    assert.deepEqual(none, []);
  });

  it("groups recipes into collections and tracks remaining items", () => {
    const { sections, remaining } = groupIntoCollections(sample);
    assert.equal(sections.length, 2);
    assert.equal(sections[0].title, "Indian Homestyle & Curries");
    assert.deepEqual(
      remaining.map((r) => r.id),
      [3]
    );
  });
});
