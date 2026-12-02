
const STORAGE_KEY = "fullTankRecipes";

const grid = document.getElementById("rc-grid");
const countElement = document.getElementById("rc-count");
const searchForm = document.getElementById("recipe-search-form");

const nameInput = document.getElementById("recipe-name");
const ingredientInput = document.getElementById("ingredient");
const courseInput = document.getElementById("course");
const emptyState = document.getElementById("no-results");

// Get saved recipes
function getSavedRecipes() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Create recipe card
function createRecipeCard(recipe) {
    const article = document.createElement("article");
    article.className = "rc-card";
    article.dataset.customRecipe = "true";
    article.dataset.id = recipe.id;

    const imageLink = document.createElement("a");
    imageLink.className = "rc-card-img";
    imageLink.href = "recipe-details.html?id=" + encodeURIComponent(recipe.id);

    if (recipe.image) {
        const img = document.createElement("img");
        img.src = recipe.image;
        img.alt = recipe.name;
        imageLink.appendChild(img);
    } else {
        const placeholder = document.createElement("div");
        placeholder.textContent = "No image available";
        imageLink.appendChild(placeholder);
    }

    const body = document.createElement("div");
    body.className = "rc-card-body";

    const category = document.createElement("p");
    category.className = "rc-course";
    category.textContent = recipe.course || "Other";

    const title = document.createElement("h2");
    title.textContent = recipe.name;

    const description = document.createElement("p");
    description.className = "rc-rating";
    description.textContent = recipe.description || "";

    const actions = document.createElement("div");
    actions.className = "rc-card-actions";

    const detailsLink = document.createElement("a");
    detailsLink.className = "rc-btn";
    detailsLink.href = "recipe-details.html?id=" + encodeURIComponent(recipe.id);
    detailsLink.textContent = "View Details";

    actions.appendChild(detailsLink);

    body.append(category, title, description, actions);
    article.append(imageLink, body);

    return article;
}

// Add saved recipes to page
function displayRecipes() {
    document.querySelectorAll("[data-custom-recipe='true']")
        .forEach(card => card.remove());

    const recipes = getSavedRecipes();

    recipes.forEach(function (recipe) {
        grid.appendChild(createRecipeCard(recipe));
    });

    applyFilters();
}

// Search and filter
function applyFilters() {
    const nameSearch = nameInput.value.trim().toLowerCase();
    const ingredientSearch = ingredientInput.value.trim().toLowerCase();
    const selectedCourse = courseInput.value.trim().toLowerCase();

    const cards = grid.querySelectorAll(".rc-card");
    let visibleCount = 0;

    cards.forEach(function (card) {
        const title =
            card.querySelector("h2")?.textContent.toLowerCase() || "";

        const category =
            card.querySelector(".rc-course")?.textContent.toLowerCase() || "";

        const description =
            card.querySelector(".rc-rating")?.textContent.toLowerCase() || "";

        const ingredients = card.dataset.customRecipe === "true"
            ? getSavedRecipes()
                .find(recipe => recipe.id === card.dataset.id)
                ?.ingredients?.map(item => item.name.toLowerCase()).join(" ") || ""
            : "";

        const matchesName =
            !nameSearch || title.includes(nameSearch);

        const matchesIngredient =
            !ingredientSearch ||
            ingredients.includes(ingredientSearch) ||
            description.includes(ingredientSearch);

        let matchesCourse = true;

        if (selectedCourse) {
            if (selectedCourse === "main") {
                matchesCourse = category.includes("main course");
            } else {
                matchesCourse = category === selectedCourse;
            }
        }

        const visible =
            matchesName && matchesIngredient && matchesCourse;

        card.style.display = visible ? "" : "none";

        if (visible) visibleCount++;
    });

    countElement.textContent = `Showing ${visibleCount} recipes`;

    emptyState.style.display =
        visibleCount === 0 ? "block" : "none";
}

// Search
searchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    applyFilters();
});

// Reset search
searchForm.addEventListener("reset", function () {
    setTimeout(applyFilters, 0);
});

// Search while typing or changing category
nameInput.addEventListener("input", applyFilters);
ingredientInput.addEventListener("input", applyFilters);
courseInput.addEventListener("change", applyFilters);

// Initial display
displayRecipes();

// Update when returning to page
window.addEventListener("pageshow", displayRecipes);
