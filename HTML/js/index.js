document.addEventListener("DOMContentLoaded", () => {
    const recipeContainer = document.getElementById("home-recipes");
    const emptyMessage = document.getElementById("home-empty-state");
    if (!recipeContainer || !emptyMessage) return;

    function createRecipeCard(recipe) {
        const card = document.createElement("div");
        card.className = "recipe-card";

        const image = document.createElement("img");
        image.src = recipe.image || "";
        image.alt = recipe.name || "Recipe";

        const info = document.createElement("div");
        info.className = "recipe-info";

        const category = document.createElement("p");
        category.className = "recipe-category";
        category.textContent = String(recipe.course || "Recipe").toUpperCase();

        const title = document.createElement("h3");
        title.textContent = recipe.name || "Untitled recipe";

        const description = document.createElement("p");
        description.textContent = recipe.description || "";

        const details = document.createElement("div");
        details.className = "recipe-details";
        const time = document.createElement("span");
        time.textContent = "⏱ " + (recipe.time || "See details");
        const rating = document.createElement("span");
        rating.textContent = recipe.rating ? "⭐ " + recipe.rating : (recipe.ingredients || []).length + " ingredients";
        details.append(time, rating);

        const link = document.createElement("a");
        link.href = "recipe-details.html?id=" + encodeURIComponent(recipe.id);
        link.className = "recipe-btn";
        link.textContent = "View Recipe";

        info.append(category, title, description, details, link);
        card.append(image, info);
        return card;
    }

    function renderHomeRecipes() {
        const recipes = FullTankStorage.getRecipes();
        recipeContainer.replaceChildren();
        recipes.slice(-4).reverse().forEach(recipe => recipeContainer.appendChild(createRecipeCard(recipe)));
        emptyMessage.hidden = recipes.length > 0;
    }

    renderHomeRecipes();
    window.addEventListener("pageshow", renderHomeRecipes);
    window.addEventListener("storage", renderHomeRecipes);
});
