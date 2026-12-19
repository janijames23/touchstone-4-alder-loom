js_content = """const BLEND_CATALOG = [
  {
    id: "chamomile-haze",
    name: "Evening Chamomile & Oatstraw",
    category: "calming",
    notes: "Whole chamomile blossoms, milky oatstraw, lemon balm",
    price: 14
  },
  {
    id: "ginger-spark",
    name: "Roasted Ginger & Hibiscus",
    category: "energizing",
    notes: "Sun-dried hibiscus, ginger root, cardamom pod",
    price: 16
  },
  {
    id: "tulsi-meadow",
    name: "Holy Basil & Linden Leaf",
    category: "calming",
    notes: "Krishna tulsi, silver linden, rosehip peel",
    price: 15
  },
  {
    id: "matcha-citrus",
    name: "Ceremonial Green & Yuzu Peel",
    category: "energizing",
    notes: "Shade-grown green leaf, dried yuzu zest, lemongrass",
    price: 19
  }
];

const STORAGE_KEYS = {
  favorites: "alderLoom_favorites_v1",
  filter: "alderLoom_activeFilter_v1",
  visitorName: "alderLoom_visitorName_v1"
};

const appState = {
  activeFilter: "all",
  favoriteIds: []
};

function loadStoredState() {
  try {
    const savedFilter = localStorage.getItem(STORAGE_KEYS.filter);
    const savedFavorites = JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || "[]");
    const savedName = localStorage.getItem(STORAGE_KEYS.visitorName) || "";

    if (savedFilter) {
      appState.activeFilter = savedFilter;
    }
    if (Array.isArray(savedFavorites)) {
      appState.favoriteIds = savedFavorites;
    }

    const nameInput = document.querySelector("#inquiry-name");
    if (nameInput && savedName && !nameInput.value) {
      nameInput.value = savedName;
    }
  } catch (err) {
    console.warn("Could not read localStorage:", err);
  }
}

function persistPreferences() {
  try {
    localStorage.setItem(STORAGE_KEYS.filter, appState.activeFilter);
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(appState.favoriteIds));
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
  }
}

function getVisibleBlends() {
  if (appState.activeFilter === "all") {
    return BLEND_CATALOG;
  }
  return BLEND_CATALOG.filter((item) => item.category === appState.activeFilter);
}

function toggleFavorite(blendId) {
  const exists = appState.favoriteIds.includes(blendId);
  appState.favoriteIds = exists
    ? appState.favoriteIds.filter((id) => id !== blendId)
    : [...appState.favoriteIds, blendId];

  persistPreferences();
  renderBlendList();
  renderFavoritesSummary();
}

function setActiveFilter(category) {
  appState.activeFilter = category;
  persistPreferences();
  updateFilterButtons();
  renderBlendList();
}

function updateFilterButtons() {
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    const isSelected = btn.dataset.filter === appState.activeFilter;
    btn.setAttribute("aria-pressed", String(isSelected));
    btn.classList.toggle("is-active", isSelected);
  });
}

function renderBlendList() {
  const container = document.querySelector("#blend-list");
  if (!container) return;

  const items = getVisibleBlends();
  container.innerHTML = "";

  items.forEach((blend) => {
    const isFav = appState.favoriteIds.includes(blend.id);
    const card = document.createElement("article");
    card.className = "blend-card";

    card.innerHTML = `
      <h3>${blend.name}</h3>
      <p class="blend-notes">${blend.notes}</p>
      <p class="blend-price">$${blend.price}</p>
      <button type="button" class="fav-btn" data-fav-id="${blend.id}" aria-pressed="${isFav}">
        ${isFav ? "Saved in Favorites" : "Save to Favorites"}
      </button>
    `;

    card.querySelector("[data-fav-id]").addEventListener("click", () => {
      toggleFavorite(blend.id);
    });

    container.appendChild(card);
  });
}

function renderFavoritesSummary() {
  const summaryEl = document.querySelector("#favorites-summary");
  if (!summaryEl) return;

  const chosenNames = BLEND_CATALOG
    .filter((item) => appState.favoriteIds.includes(item.id))
    .map((item) => item.name);

  summaryEl.textContent =
    chosenNames.length > 0
      ? `Saved blends (${chosenNames.length}): ${chosenNames.join(", ")}`
      : "No saved blends yet. Select any blend to keep it handy.";
}

function setFieldError(inputEl, message) {
  const errorId = `${inputEl.id}-error`;
  let errorEl = document.querySelector(`#${errorId}`);
  if (!errorEl) {
    errorEl = document.createElement("span");
    errorEl.id = errorId;
    errorEl.className = "field-error";
    errorEl.setAttribute("role", "alert");
    inputEl.insertAdjacentElement("afterend", errorEl);
  }

  errorEl.textContent = message;
  inputEl.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateInquiryForm(formEl) {
  const nameInput = formEl.querySelector("#inquiry-name");
  const emailInput = formEl.querySelector("#inquiry-email");
  const notesInput = formEl.querySelector("#inquiry-notes");

  let isValid = true;

  const nameVal = nameInput.value.trim();
  if (nameVal.length < 2) {
    setFieldError(nameInput, "Please enter your name (at least 2 characters).");
    isValid = false;
  } else {
    setFieldError(nameInput, "");
  }

  const emailVal = emailInput.value.trim();
  const emailPattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  if (!emailVal || !emailPattern.test(emailVal)) {
    setFieldError(emailInput, "Please enter a valid email address (such as alex@example.com).");
    isValid = false;
  } else {
    setFieldError(emailInput, "");
  }

  const notesVal = notesInput.value.trim();
  if (notesVal.length < 15) {
    setFieldError(notesInput, "Please share at least 15 characters about what you are looking for.");
    isValid = false;
  } else {
    setFieldError(notesInput, "");
  }

  return isValid;
}

function handleFormSubmit(event) {
  event.preventDefault();
  const formEl = event.currentTarget;
  const statusBanner = document.querySelector("#form-status");

  if (!validateInquiryForm(formEl)) {
    if (statusBanner) {
      statusBanner.textContent = "Please fix the highlighted fields above before submitting.";
    }
    return;
  }

  const nameInput = formEl.querySelector("#inquiry-name");
  try {
    localStorage.setItem(STORAGE_KEYS.visitorName, nameInput.value.trim());
  } catch (err) {
    console.warn("Could not store visitor name:", err);
  }

  if (statusBanner) {
    statusBanner.textContent = `Thanks, ${nameInput.value.trim()}! Your custom blend inquiry is ready.`;
  }
}

function bindEvents() {
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => setActiveFilter(btn.dataset.filter));
  });

  const formEl = document.querySelector("#custom-blend-form");
  if (formEl) {
    formEl.addEventListener("submit", handleFormSubmit);
    formEl.querySelectorAll("input, textarea").forEach((field) => {
      field.addEventListener("input", () => setFieldError(field, ""));
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadStoredState();
  bindEvents();
  updateFilterButtons();
  renderBlendList();
  renderFavoritesSummary();
});
"""

with open("app.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print("app.js created successfully.")
