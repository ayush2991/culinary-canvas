(function () {
  const recipe = {
    id: 38,
    title: "Paravannam",
    description:
      "Creamy Instant Pot South Indian rice pudding made with extra creamy oat milk, jaggery, and ghee-sautéed cashews.",
    category: "dessert",
    tags: ["gluten-free", "caffeine-free"],
    time: "30 min",
    servings: "3",
    difficulty: "Easy",
    image: "images/paravannam.jpg",
    references: [],
    ingredients: [
      { amount: 0.5, unit: "cup", rest: "Rice", note: "rinsed well" },
      { amount: 2, unit: "cups", rest: "Extra creamy oat milk" },
      { amount: 0.5, unit: "cup", rest: "Water" },
      { amount: null, unit: "", rest: "Jaggery", note: "to taste" },
      {
        amount: 0.25,
        unit: "tsp",
        rest: "Cardamom powder",
        note: "optional",
      },
      {
        amount: 1,
        unit: "handful",
        rest: "Roasted unsalted cashew pieces",
      },
      {
        amount: 0.5,
        unit: "tbsp",
        rest: "Ghee",
        note: "for sautéing the cashews",
      },
    ],
    instructions: [
      "Rinse and drain the rice.",
      "Add the rice, water, and oat milk to the Instant Pot.",
      "Cook on High Pressure for 12 minutes, then allow a natural pressure release.",
      "Meanwhile, sauté the cashews in ghee over medium heat until lightly golden and fragrant.",
      "Once pressure has released, stir in jaggery to taste (and cardamom powder, if using) until dissolved.",
      "Fold in the roasted cashews and serve warm or chilled.",
    ],
  };

  if (typeof window.registerRecipe === "function") {
    window.registerRecipe(recipe);
  } else {
    window.__preRegisteredRecipes = window.__preRegisteredRecipes || [];
    window.__preRegisteredRecipes.push(() => recipe);
  }
})();
