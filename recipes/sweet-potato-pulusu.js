(function () {
  const recipe = {
    id: 37,
    title: "Sweet Potato Pulusu",
    description:
      "Tangy, lightly sweet South Indian stew of tender sweet potatoes simmered with tamarind, jaggery, and aromatic tempering.",
    category: "mains",
    tags: ["dairy-free", "gluten-free"],
    time: "30 min",
    servings: "4",
    difficulty: "Easy",
    image: "images/sweet-potato-pulusu.jpg",
    references: ["images/pulusu-source.png"],
    ingredients: [
      {
        amount: 4,
        unit: "",
        rest: "Indian sweet potatoes",
        note: "cut into 1/2-inch rounds",
      },
      {
        amount: 0.333,
        unit: "",
        rest: "Large onion",
        note: "1/4 to 1/3, cut into large chunks; adjust to taste and amount of sweet potatoes",
      },
      { amount: 0.125, unit: "tsp", rest: "Turmeric powder" },
      { amount: 0.5, unit: "tsp", rest: "Salt", note: "for pressure cooking" },
      { amount: 0.5, unit: "tsp", rest: "Red chilli powder" },
      { amount: 2.5, unit: "tsp", rest: "Jaggery" },
      { amount: 1, unit: "tbsp", rest: "Tamarind paste", note: "heaping" },
      {
        amount: null,
        unit: "",
        rest: "Water",
        note: "for pressure cooking",
      },
      { amount: 1, unit: "tsp", rest: "Coriander powder" },
      { amount: 1, unit: "tbsp", rest: "Rice flour" },
      {
        amount: 1,
        unit: "rice cup",
        rest: "Water",
        note: "for mixing the rice flour slurry",
      },
      {
        amount: 1.5,
        unit: "rice cups",
        rest: "Water",
        note: "adjust to reach desired consistency",
      },
      { amount: 0.5, unit: "tbsp", rest: "Cooking oil", note: "for tempering" },
      { amount: 1, unit: "tsp", rest: "Urad dal", note: "for tempering" },
      {
        amount: 0.25,
        unit: "tsp",
        rest: "Fenugreek seeds",
        note: "for tempering",
      },
      {
        amount: 1,
        unit: "tsp",
        rest: "Cumin seeds (jeera)",
        note: "for tempering",
      },
      { amount: 1, unit: "tsp", rest: "Mustard seeds", note: "for tempering" },
      {
        amount: 2,
        unit: "",
        rest: "Dried red chillies",
        note: "1 to 2, broken in half, for tempering",
      },
      {
        amount: 0.125,
        unit: "tsp",
        rest: "Hing (asafoetida)",
        note: "for tempering",
      },
      {
        amount: 0.333,
        unit: "tsp",
        rest: "Salt",
        note: "for finishing; adjust to taste",
      },
      {
        amount: 2,
        unit: "tbsp",
        rest: "Fresh coriander leaves (cilantro)",
        note: "optional, for garnish",
      },
    ],
    instructions: [
      "Add the sweet potatoes, onion, turmeric, salt, chilli powder, jaggery, and tamarind paste directly to a 3L pressure cooker.",
      "Add water to submerge the sweet potatoes about 75%.",
      "Pressure cook for 1 whistle on medium heat, then let the pressure release.",
      "Add the coriander powder to the cooked mixture.",
      "Mix the rice flour thoroughly in 1 rice cup of water until lump-free and add it to the pulusu.",
      "Add more water if needed to reach your desired consistency. Simmer on low heat.",
      "In a small non-stick pan, heat the oil on medium heat and add the urad dal and fenugreek seeds.",
      "Once the urad dal turns slightly brown, add the cumin seeds, mustard seeds, broken dried red chillies, and hing.",
      "Pour the tempering into the pulusu and add the optional fresh coriander leaves.",
      "Bring to a boil on medium heat, add the remaining 1/3 tsp salt (adjusting to taste), and turn off the heat after 2 minutes.",
    ],
  };

  if (typeof window.registerRecipe === "function") {
    window.registerRecipe(recipe);
  } else {
    window.__preRegisteredRecipes = window.__preRegisteredRecipes || [];
    window.__preRegisteredRecipes.push(() => recipe);
  }
})();
