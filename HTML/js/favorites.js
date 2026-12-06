
(function () {
  "use strict";

  const user = FullTankAuth.requireAuth("login.html");
  if (!user) return;

  const container = document.querySelector(".favorites-container");
  const emptyState = document.getElementById("favorites-empty");

  function createCard(recipe) {
    const card = document.createElement("div");
    card.className = "recipe-card";

    if (recipe.image) {
      const img = document.createElement("img");
      img.src = recipe.image;
      img.alt = recipe.name;
      card.appendChild(img);
    }

    const info = document.createElement("div");
    info.className = "recipe-info";

    const category = document.createElement("p");
    category.className = "recipe-category";
    category.textContent = String(recipe.course || "Other").toUpperCase();

    const title = document.createElement("h3");
    title.textContent = recipe.name;

    const description = document.createElement("p");
    description.textContent = recipe.description || "";

    const details = document.createElement("div");
    details.className = "recipe-details";
    if (recipe.time) {
      const time = document.createElement("span");
      time.textContent = "⏱ " + recipe.time;
      details.appendChild(time);
    }
    if (recipe.rating) {
      const rating = document.createElement("span");
      rating.textContent = "⭐ " + recipe.rating;
      details.appendChild(rating);
    }

    

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "recipe-btn";
    removeBtn.dataset.remove = recipe.id;
    removeBtn.textContent = "♥ Remove";

    const viewLink = document.createElement("a");
    viewLink.className = "recipe-btn";
    viewLink.href = "recipe-details.html?id=" + encodeURIComponent(recipe.id);
    viewLink.textContent = "View Details";

    const actions = document.createElement("div");
    actions.className = "favorite-actions";
    actions.append(viewLink, removeBtn);

    info.append(category, title, description, details, actions);
    card.appendChild(info);
    return card;

actions.append(viewLink, removeBtn);

info.append(category, title, description, details, actions);
    card.appendChild(info);
    return card;
  }

  function render() {
    // getRecipes() also makes sure the starter recipes exist in storage.
    const allRecipes = FullTankStorage.getRecipes();

    const favorites = FullTankStorage.getFavorites(user.id)
      .map((id) => allRecipes.find((r) => String(r.id) === String(id)))
      .filter(Boolean);

    container.replaceChildren(...favorites.map(createCard));
    if (emptyState) emptyState.style.display = favorites.length ? "none" : "block";
  }

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    FullTankStorage.toggleFavorite(user.id, button.dataset.remove);
    render();
  });

  render();

  // Refresh when coming back to this page with the Back button.
  window.addEventListener("pageshow", render);
})();