(function (global) {
  const COLLECTIONS = [
    { title: "Indian Homestyle & Curries", categories: ["curry", "curries"] },
    { title: "Everyday Proteins & Bowls", categories: ["mains", "bowls"] },
    { title: "Morning Rituals & Bowls", categories: ["breakfast"] },
    {
      title: "Air-Fried & Small Bites",
      categories: ["appetizer", "side", "sides", "dip"],
    },
    { title: "The Café: Sips & Sweets", categories: ["beverage", "dessert"] },
  ];

  function filterRecipes(
    recipes,
    { searchTerm = "", activeTags = new Set() } = {}
  ) {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const tagsArray = Array.from(activeTags, (t) => t.toLowerCase());

    return recipes.filter((recipe) => {
      if (normalizedSearch) {
        const title = (recipe.title || "").toLowerCase();
        const description = (recipe.description || "").toLowerCase();
        if (
          !title.includes(normalizedSearch) &&
          !description.includes(normalizedSearch)
        ) {
          return false;
        }
      }

      if (tagsArray.length > 0) {
        const recipeTags = Array.isArray(recipe.tags)
          ? recipe.tags.map((t) => t.toLowerCase())
          : [];
        if (recipeTags.length === 0 && recipe.category) {
          recipeTags.push(recipe.category.toLowerCase());
        }
        if (!tagsArray.every((tag) => recipeTags.includes(tag))) {
          return false;
        }
      }

      return true;
    });
  }

  function groupIntoCollections(recipes, collections = COLLECTIONS) {
    const categorizedIds = new Set();
    const sections = [];

    for (const collection of collections) {
      const items = recipes.filter((r) =>
        collection.categories.includes((r.category || "").toLowerCase())
      );
      if (items.length > 0) {
        items.forEach((r) => categorizedIds.add(r.id));
        sections.push({ title: collection.title, recipes: items });
      }
    }

    const remaining = recipes.filter((r) => !categorizedIds.has(r.id));
    return { sections, remaining };
  }

  global.CulinaryCanvas = global.CulinaryCanvas || {};
  global.CulinaryCanvas.filters = {
    COLLECTIONS,
    filterRecipes,
    groupIntoCollections,
  };
})(globalThis);
