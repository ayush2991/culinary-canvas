(function () {
    const recipe = {
        id: 7,
        title: "Hot Chocolate",
        description: "Rich, creamy hot chocolate made with real chocolate chips.",
        category: "beverage",
        tags: ["gluten-free", "dairy-free"],
        time: "10 min",
        servings: "2",
        difficulty: "Easy",
        image: "images/homemade-hot-chocolate.png",
        references: ["https://celebratingsweets.com/homemade-hot-chocolate/#recipe"],
        ingredients: [
            { amount: 2, unit: 'cup', rest: 'extra creamy oat milk', note: 'or whole milk' },
            { amount: 2, unit: 'tbsp', rest: 'unsweetened cocoa powder' },
            { amount: 0.5, unit: 'tbsp', rest: 'granulated sugar' },
            { amount: 0.25, unit: 'cup', rest: 'vegan bittersweet or semisweet chocolate chips' },
            { amount: 0.125, unit: 'tsp', rest: 'pure vanilla extract' },
            { amount: null, unit: '', rest: 'pinch of salt' }
        ],
        instructions: [
            "Place milk, cocoa powder and sugar in a small saucepan.",
            "Heat over medium heat, whisking frequently, until warm (but not boiling).",
            "Add chocolate chips and whisk constantly until the chocolate chips melt and distribute evenly into the milk.",
            "Whisk in vanilla extract and a pinch of salt.",
            "Serve hot and let cool for 5 mins before consuming."
        ]
    };

    if (typeof window.registerRecipe === 'function') {
        window.registerRecipe(recipe);
    } else {
        window.__preRegisteredRecipes = window.__preRegisteredRecipes || [];
        window.__preRegisteredRecipes.push(() => recipe);
    }
})();
