(function (global) {
  const { escapeHtml, createSlugFromTitle, isImageReference, isSafeUrl } =
    global.CulinaryCanvas.utils;
  const { formatStructuredIngredient, scaleIngredient } =
    global.CulinaryCanvas.scaling;

  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  let lastFocusedElement = null;
  let shareResetTimer = null;
  let activeShareDefaultHtml = "";

  function getBasePathWithQuery() {
    return `${window.location.pathname}${window.location.search}`;
  }

  function updateUrlHash(recipe) {
    if (!recipe) return;
    window.history.replaceState(
      null,
      "",
      `${getBasePathWithQuery()}#${createSlugFromTitle(recipe.title)}`
    );
  }

  function clearUrlHash() {
    if (window.location.hash) {
      window.history.replaceState(null, "", getBasePathWithQuery());
    }
  }

  function getActiveModal() {
    const shortcuts = document.getElementById("shortcutsModal");
    if (shortcuts?.classList.contains("active")) return shortcuts;
    const recipe = document.getElementById("recipeModal");
    if (recipe?.classList.contains("active")) return recipe;
    return null;
  }

  function isModalOpen(id) {
    return Boolean(document.getElementById(id)?.classList.contains("active"));
  }

  function trapFocusInActiveModal(e) {
    if (e.key !== "Tab") return;
    const modal = getActiveModal();
    if (!modal) return;
    const focusables = Array.from(
      modal.querySelectorAll(FOCUSABLE_SELECTOR)
    ).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function rememberFocusAndMoveIn(modalEl) {
    if (!getActiveModal() || lastFocusedElement == null) {
      lastFocusedElement = document.activeElement;
    }
    const closeBtn = modalEl.querySelector(".close-modal");
    if (closeBtn) closeBtn.focus();
  }

  function restoreFocus() {
    const target = lastFocusedElement;
    lastFocusedElement = null;
    if (target && typeof target.focus === "function" && target.isConnected) {
      target.focus();
    }
  }

  function renderReferencesHtml(references) {
    if (!Array.isArray(references) || references.length === 0) return "";
    const safeRefs = references.filter(isSafeUrl);
    if (!safeRefs.length) return "";

    const items = safeRefs
      .map((ref) => {
        const escaped = escapeHtml(ref);
        if (isImageReference(ref)) {
          return `
            <li class="reference-item">
              <a href="${escaped}" target="_blank" rel="noopener noreferrer" class="reference-image-link">
                <img src="${escaped}" alt="Reference image" class="reference-image" loading="lazy" decoding="async" />
              </a>
            </li>`;
        }
        return `
          <li class="reference-item">
            <a href="${escaped}" target="_blank" rel="noopener noreferrer" class="reference-link">
              <svg width="14" height="14" aria-hidden="true"><use href="#icon-share" /></svg>
              <span>${escaped}</span>
            </a>
          </li>`;
      })
      .join("");

    return `
      <div class="references-section">
        <div class="pane-section-label">References</div>
        <ul class="references-list">${items}</ul>
      </div>`;
  }

  function renderIngredientItems(ingredients) {
    return ingredients
      .map((ing) => {
        if (ing && typeof ing === "object") {
          const display = formatStructuredIngredient(ing, 1);
          return `<li>${escapeHtml(display)}</li>`;
        }
        return `<li>${escapeHtml(ing)}</li>`;
      })
      .join("");
  }

  function rescaleIngredients(listEl, ingredients, factor) {
    const items = listEl.children;
    for (let i = 0; i < ingredients.length && i < items.length; i++) {
      const ing = ingredients[i];
      if (ing && typeof ing === "object") {
        items[i].textContent = formatStructuredIngredient(ing, factor);
      } else {
        items[i].textContent = scaleIngredient(ing, factor);
      }
    }
  }

  function handleShareClick(btn, recipe) {
    const url = `${window.location.origin}${getBasePathWithQuery()}#${createSlugFromTitle(recipe.title)}`;

    const showCopied = (label) => {
      if (shareResetTimer) clearTimeout(shareResetTimer);
      btn.textContent = label;
      shareResetTimer = window.setTimeout(() => {
        if (btn.isConnected) btn.innerHTML = activeShareDefaultHtml;
        shareResetTimer = null;
      }, 2000);
    };

    const fallbackCopy = () => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(url)
          .then(() => showCopied("✓ Copied!"))
          .catch(() => showCopied("Copy failed"));
      } else {
        showCopied("Copy unavailable");
      }
    };

    if (navigator.share) {
      navigator.share({ title: recipe.title, url }).catch((err) => {
        if (err?.name !== "AbortError") fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  function openRecipeModal(recipe) {
    if (!recipe) return;
    const modalEl = document.getElementById("recipeModal");
    const modalBody = document.getElementById("modalBody");
    if (!modalEl || !modalBody) return;

    if (shareResetTimer) {
      clearTimeout(shareResetTimer);
      shareResetTimer = null;
    }

    updateUrlHash(recipe);

    const origServings = Math.max(1, Number(recipe.servings) || 1);
    const titleHtml = escapeHtml(recipe.title);
    const timeHtml = escapeHtml(recipe.time);
    const difficultyHtml = escapeHtml(recipe.difficulty);
    const instructionsHtml = (recipe.instructions || [])
      .map((inst) => `<li>${escapeHtml(inst)}</li>`)
      .join("");
    const referencesHtml = renderReferencesHtml(recipe.references);

    modalBody.innerHTML = `
      <div class="modal-header">
        <div class="modal-header-top">
          <h2 id="modalTitle" class="modal-title">${titleHtml}</h2>
          <button type="button" id="shareRecipeBtn" class="share-btn">
            <svg width="16" height="16" aria-hidden="true"><use href="#icon-share" /></svg>
            <span class="share-btn-label">Share</span>
          </button>
        </div>
        <div class="modal-stat-bar">
          <div class="stat-col">
            <span class="stat-label">Time</span>
            <span class="stat-value">${timeHtml}</span>
          </div>
          <div class="stat-divider" aria-hidden="true"></div>
          <div class="stat-col">
            <span class="stat-label">Difficulty</span>
            <span class="stat-value">${difficultyHtml}</span>
          </div>
          <div class="stat-divider" aria-hidden="true"></div>
          <div class="stat-col stat-col-servings">
            <span class="stat-label">Servings</span>
            <div class="stat-servings-controls">
              <div class="stat-servings-stepper">
                <button type="button" class="servings-step-btn" id="servingsDecBtn" aria-label="Decrease servings">−</button>
                <input id="servingsInput" type="number" min="1" step="1" value="${origServings}" class="stat-servings-input" aria-label="Servings" />
                <button type="button" class="servings-step-btn" id="servingsIncBtn" aria-label="Increase servings">+</button>
              </div>
              <button id="resetServingsBtn" type="button" class="reset-btn" hidden>Reset</button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-pane-body">
        <div class="modal-pane pane-ingredients">
          <div class="pane-section-label">Ingredients</div>
          <ul id="ingredientsList">${renderIngredientItems(recipe.ingredients || [])}</ul>
        </div>
        <div class="modal-pane pane-instructions">
          <div class="pane-section-label">Instructions</div>
          <ol>${instructionsHtml}</ol>
          ${referencesHtml}
        </div>
      </div>
    `;

    const servingsInput = document.getElementById("servingsInput");
    const resetBtn = document.getElementById("resetServingsBtn");
    const listEl = document.getElementById("ingredientsList");

    const applyScale = (desired) => {
      const clamped = Math.max(
        1,
        Number.isFinite(desired) ? desired : origServings
      );
      const factor = clamped / origServings;
      if (listEl) rescaleIngredients(listEl, recipe.ingredients || [], factor);
      if (resetBtn) resetBtn.hidden = clamped === origServings;
    };

    servingsInput?.addEventListener("input", () => {
      const raw = servingsInput.value.trim();
      if (!raw) return;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed < 1) {
        applyScale(1);
        return;
      }
      applyScale(parsed);
    });

    servingsInput?.addEventListener("blur", () => {
      const parsed = Math.max(
        1,
        Math.round(Number(servingsInput.value) || origServings)
      );
      servingsInput.value = String(parsed);
      applyScale(parsed);
    });

    document.getElementById("servingsDecBtn")?.addEventListener("click", () => {
      const current = Number(servingsInput.value) || origServings;
      const next = Math.max(1, current - 1);
      servingsInput.value = String(next);
      applyScale(next);
    });

    document.getElementById("servingsIncBtn")?.addEventListener("click", () => {
      const current = Number(servingsInput.value) || origServings;
      const next = Math.max(1, current + 1);
      servingsInput.value = String(next);
      applyScale(next);
    });

    resetBtn?.addEventListener("click", () => {
      servingsInput.value = String(origServings);
      applyScale(origServings);
    });

    const shareBtn = document.getElementById("shareRecipeBtn");
    if (shareBtn) {
      activeShareDefaultHtml = shareBtn.innerHTML;
      shareBtn.addEventListener("click", () =>
        handleShareClick(shareBtn, recipe)
      );
    }

    const wasOpen = modalEl.classList.contains("active");
    modalEl.classList.add("active");
    if (!wasOpen) rememberFocusAndMoveIn(modalEl);
  }

  function closeRecipeModal() {
    const modalEl = document.getElementById("recipeModal");
    if (!modalEl?.classList.contains("active")) return;
    if (shareResetTimer) {
      clearTimeout(shareResetTimer);
      shareResetTimer = null;
    }
    modalEl.classList.remove("active");
    clearUrlHash();
    restoreFocus();
  }

  function closeShortcutsModal() {
    const modalEl = document.getElementById("shortcutsModal");
    if (!modalEl?.classList.contains("active")) return;
    modalEl.classList.remove("active");
    restoreFocus();
  }

  function toggleShortcutsModal() {
    const modalEl = document.getElementById("shortcutsModal");
    if (!modalEl) return;
    if (modalEl.classList.contains("active")) {
      closeShortcutsModal();
    } else {
      modalEl.classList.add("active");
      rememberFocusAndMoveIn(modalEl);
    }
  }

  function wireModalEvents() {
    const recipeModal = document.getElementById("recipeModal");
    recipeModal?.addEventListener("click", (e) => {
      if (e.target === recipeModal) closeRecipeModal();
    });
    recipeModal
      ?.querySelector(".close-modal")
      ?.addEventListener("click", closeRecipeModal);

    const shortcutsModal = document.getElementById("shortcutsModal");
    shortcutsModal?.addEventListener("click", (e) => {
      if (e.target === shortcutsModal) closeShortcutsModal();
    });
    shortcutsModal
      ?.querySelector(".close-modal")
      ?.addEventListener("click", closeShortcutsModal);
  }

  global.CulinaryCanvas = global.CulinaryCanvas || {};
  global.CulinaryCanvas.modal = {
    openRecipeModal,
    closeRecipeModal,
    closeShortcutsModal,
    toggleShortcutsModal,
    isModalOpen,
    trapFocusInActiveModal,
    wireModalEvents,
  };
})(globalThis);
