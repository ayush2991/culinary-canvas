(function (global) {
  const {
    escapeHtml,
    getInitials,
    createSlugFromTitle,
    isSafeUrl,
    isTypingElement,
  } = global.CulinaryCanvas.utils;
  const { filterRecipes, groupIntoCollections } = global.CulinaryCanvas.filters;
  const {
    openRecipeModal,
    closeRecipeModal,
    closeShortcutsModal,
    toggleShortcutsModal,
    isModalOpen,
    trapFocusInActiveModal,
    wireModalEvents,
  } = global.CulinaryCanvas.modal;

  // Shim to support static recipe scripts without a backend.
  window.__registeredRecipes = window.__registeredRecipes || [];
  window.registerRecipe = function (recipe) {
    if (typeof recipe === "function") {
      try {
        window.__registeredRecipes.push(recipe());
      } catch (e) {
        console.error(e);
      }
    } else {
      window.__registeredRecipes.push(recipe);
    }
  };

  if (Array.isArray(window.__preRegisteredRecipes)) {
    window.__preRegisteredRecipes.forEach((fn) => {
      try {
        window.registerRecipe(fn);
      } catch (e) {
        console.error(e);
      }
    });
    window.__preRegisteredRecipes.length = 0;
  }

  let recipes = [];
  const activeTags = new Set();
  let selectedResultIndex = -1;

  function createRecipeCardHtml(recipe) {
    const title = escapeHtml(recipe.title);
    const description = escapeHtml(recipe.description);
    const time = escapeHtml(recipe.time);
    const servings = escapeHtml(recipe.servings);
    const initials = escapeHtml(getInitials(recipe.title));

    const imageContent =
      recipe.image && isSafeUrl(recipe.image)
        ? `<img src="${escapeHtml(recipe.image)}" alt="${title}" class="recipe-card-img" loading="lazy" decoding="async" />`
        : `<div class="recipe-initials">${initials}</div>`;

    const tags = Array.isArray(recipe.tags) ? recipe.tags : [];
    const tagsHtml = tags
      .map((t) => `<span class="recipe-tag">${escapeHtml(t)}</span>`)
      .join(" ");

    return `
      <div class="recipe-card" id="recipe-card-${escapeHtml(recipe.id)}" data-id="${escapeHtml(recipe.id)}" role="button" tabindex="0">
        <div class="recipe-image">
          ${imageContent}
          ${tagsHtml ? `<div class="recipe-tags">${tagsHtml}</div>` : ""}
        </div>
        <div class="recipe-content">
          <h3 class="recipe-title">${title}</h3>
          <p class="recipe-description" title="${description}">${description}</p>
          <div class="recipe-meta">
            <div class="meta-item">
              <svg width="14" height="14" aria-hidden="true"><use href="#icon-time" /></svg>
              ${time}
            </div>
            <div class="meta-item">
              <svg width="14" height="14" aria-hidden="true"><use href="#icon-users" /></svg>
              ${servings}
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderSectionHtml(title, items) {
    const label = items.length === 1 ? "recipe" : "recipes";
    return `
      <div class="carousel-container">
        <div class="section-header" role="button" tabindex="0" aria-expanded="true">
          <div class="section-header-title">
            <h2 class="section-title">${escapeHtml(title)}</h2>
            <span class="section-count">${items.length} ${label}</span>
          </div>
          <svg class="section-chevron" width="20" height="20" aria-hidden="true"><use href="#icon-chevron-down" /></svg>
        </div>
        <div class="carousel-track multi-row">
          ${items.map(createRecipeCardHtml).join("")}
        </div>
      </div>`;
  }

  function renderRecipes(recipesToRender, searchTerm) {
    const grid = document.getElementById("recipesGrid");
    if (!grid) return;

    if (searchTerm || activeTags.size > 0) {
      grid.classList.remove("home-sections");
      const heading = searchTerm
        ? `Results for "${escapeHtml(searchTerm)}"`
        : "Filtered Recipes";
      const countLabel = recipesToRender.length === 1 ? "recipe" : "recipes";
      const headerHtml = `
        <div class="results-header">
          <h2 class="section-title">${heading}</h2>
          <div class="results-count">${recipesToRender.length} ${countLabel} found</div>
        </div>`;
      grid.innerHTML =
        headerHtml + recipesToRender.map(createRecipeCardHtml).join("");
      return;
    }

    grid.classList.add("home-sections");
    const { sections, remaining } = groupIntoCollections(recipes);
    let homeHtml = sections
      .map((section) => renderSectionHtml(section.title, section.recipes))
      .join("");

    if (remaining.length > 0) {
      homeHtml += renderSectionHtml("Fresh Finds", remaining);
    }

    grid.innerHTML = homeHtml;
  }

  function syncFilterButtons() {
    const allBtn = document.querySelector('.filter-btn[data-tag="all"]');
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      const tag = btn.getAttribute("data-tag");
      const isActive =
        tag === "all" ? activeTags.size === 0 : activeTags.has(tag);
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
    if (allBtn && activeTags.size === 0) {
      allBtn.classList.add("active");
      allBtn.setAttribute("aria-pressed", "true");
    }
  }

  function getVisibleResultCards() {
    return Array.from(
      document.querySelectorAll("#recipesGrid .recipe-card")
    ).filter((card) => !card.closest(".carousel-container.collapsed"));
  }

  function clearSelectedResult() {
    document
      .querySelectorAll("#recipesGrid .recipe-card.keyboard-selected")
      .forEach((el) => el.classList.remove("keyboard-selected"));
    selectedResultIndex = -1;
    document
      .getElementById("searchInput")
      ?.removeAttribute("aria-activedescendant");
  }

  function selectResultCard(index) {
    const cards = getVisibleResultCards();
    if (!cards.length) {
      clearSelectedResult();
      return;
    }
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    document
      .querySelectorAll("#recipesGrid .recipe-card.keyboard-selected")
      .forEach((el) => el.classList.remove("keyboard-selected"));
    const card = cards[clamped];
    card.classList.add("keyboard-selected");
    selectedResultIndex = clamped;
    document
      .getElementById("searchInput")
      ?.setAttribute("aria-activedescendant", card.id);
    card.scrollIntoView({ block: "nearest" });
  }

  function applyFilters() {
    const searchInput = document.getElementById("searchInput");
    const searchTerm = searchInput ? searchInput.value.trim() : "";
    const matched = filterRecipes(recipes, { searchTerm, activeTags });

    syncFilterButtons();
    renderRecipes(matched, searchTerm);
    clearSelectedResult();

    const countEl = document.getElementById("searchCount");
    if (countEl) {
      if (!searchTerm && activeTags.size === 0) {
        countEl.style.display = "none";
      } else {
        countEl.style.display = "block";
        countEl.textContent = String(matched.length);
      }
    }
  }

  function toggleSectionHeader(header) {
    const container = header.closest(".carousel-container");
    if (!container) return;
    const isCollapsed = container.classList.toggle("collapsed");
    header.setAttribute("aria-expanded", String(!isCollapsed));
  }

  function openRecipeById(id) {
    const recipe = recipes.find((r) => r.id === id);
    if (recipe) openRecipeModal(recipe);
  }

  function handleHashChange() {
    const hash = window.location.hash.substring(1);
    if (!hash) {
      if (isModalOpen("recipeModal")) closeRecipeModal();
      return;
    }
    const recipe = recipes.find((r) => createSlugFromTitle(r.title) === hash);
    if (recipe) openRecipeModal(recipe);
  }

  function loadRecipes() {
    const grid = document.getElementById("recipesGrid");
    try {
      if (window.__registeredRecipes && window.__registeredRecipes.length) {
        recipes = window.__registeredRecipes.slice();
        applyFilters();
        handleHashChange();
      } else if (grid) {
        grid.innerHTML = "<p>No recipes available.</p>";
      }
    } catch (error) {
      console.error("Error loading recipes:", error);
      if (grid) grid.innerHTML = "<p>Error loading recipes.</p>";
    }
  }

  function initThemeToggle() {
    const root = document.documentElement;
    const btn = document.getElementById("themeToggle");
    if (!btn) return;
    const THEME_KEY = "user_theme";

    const applyTheme = (t) => {
      root.setAttribute("data-theme", t);
      btn.innerHTML = `<svg width="20" height="20" aria-hidden="true"><use href="#icon-${t === "dark" ? "sun" : "moon"}" /></svg>`;
      btn.setAttribute(
        "aria-label",
        `Switch to ${t === "dark" ? "light" : "dark"} mode`
      );
    };

    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(THEME_KEY);
    } catch {
      savedTheme = null;
    }

    let theme =
      savedTheme ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    applyTheme(theme);

    btn.addEventListener("click", () => {
      theme = theme === "dark" ? "light" : "dark";
      applyTheme(theme);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // Ignore storage quota/privacy mode errors
      }
    });
  }

  function wireEvents() {
    wireModalEvents();

    const searchInput = document.getElementById("searchInput");
    searchInput?.addEventListener("input", applyFilters);
    searchInput?.addEventListener("blur", clearSelectedResult);

    const filterContainer = document.querySelector(".filter-buttons");
    filterContainer?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      const tag = btn.getAttribute("data-tag");
      if (!tag || tag === "all") {
        activeTags.clear();
      } else if (activeTags.has(tag)) {
        activeTags.delete(tag);
      } else {
        activeTags.add(tag);
      }
      applyFilters();
    });

    document.addEventListener("click", (e) => {
      const header = e.target.closest(".section-header");
      if (header) {
        toggleSectionHeader(header);
        return;
      }

      const card = e.target.closest(".recipe-card");
      if (!card) return;
      const id = Number(card.dataset.id);
      if (!Number.isNaN(id)) openRecipeById(id);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        trapFocusInActiveModal(e);
        return;
      }

      const active = document.activeElement;
      const shortcutsOpen = isModalOpen("shortcutsModal");
      const recipeOpen = isModalOpen("recipeModal");
      const hasModifier = e.metaKey || e.ctrlKey || e.altKey;

      if (e.key === "Escape") {
        if (shortcutsOpen) {
          e.preventDefault();
          closeShortcutsModal();
        } else if (recipeOpen) {
          e.preventDefault();
          closeRecipeModal();
        } else if (selectedResultIndex >= 0) {
          e.preventDefault();
          clearSelectedResult();
        }
        return;
      }

      if (e.key === "?" && !hasModifier && !isTypingElement(active)) {
        e.preventDefault();
        toggleShortcutsModal();
        return;
      }

      if (
        e.key.toLowerCase() === "t" &&
        !hasModifier &&
        !e.shiftKey &&
        !isTypingElement(active)
      ) {
        e.preventDefault();
        document.getElementById("themeToggle")?.click();
        return;
      }

      if (e.key === "/" && !hasModifier) {
        if (
          !isTypingElement(active) &&
          !recipeOpen &&
          !shortcutsOpen &&
          searchInput
        ) {
          e.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
        return;
      }

      if (!recipeOpen && !shortcutsOpen && active === searchInput) {
        if (e.key === "ArrowDown") {
          const cards = getVisibleResultCards();
          if (cards.length) {
            e.preventDefault();
            selectResultCard(
              selectedResultIndex < 0 ? 0 : selectedResultIndex + 1
            );
          }
          return;
        }
        if (e.key === "ArrowUp") {
          if (selectedResultIndex > 0) {
            e.preventDefault();
            selectResultCard(selectedResultIndex - 1);
          } else if (selectedResultIndex === 0) {
            e.preventDefault();
            clearSelectedResult();
          }
          return;
        }
        if (e.key === "Enter" && selectedResultIndex >= 0) {
          const card = getVisibleResultCards()[selectedResultIndex];
          if (card) {
            e.preventDefault();
            const id = Number(card.dataset.id);
            if (!Number.isNaN(id)) openRecipeById(id);
          }
          return;
        }
      }

      if ((e.key !== "Enter" && e.key !== " ") || !active) return;

      if (active.classList.contains("section-header")) {
        e.preventDefault();
        toggleSectionHeader(active);
        return;
      }

      if (active.classList.contains("recipe-card")) {
        e.preventDefault();
        const id = Number(active.dataset.id);
        if (!Number.isNaN(id)) openRecipeById(id);
      }
    });

    window.addEventListener("hashchange", handleHashChange);
  }

  initThemeToggle();
  wireEvents();
  loadRecipes();
})(globalThis);
