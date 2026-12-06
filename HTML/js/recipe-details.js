/* Recipe details (user only). Reads ?id= from the URL, shows the recipe
   and lets the user add it to / remove it from their favorites. */

const pageContent = document.getElementById("page-content");
const detailsBox = document.getElementById("recipe-details");
const notFound = document.getElementById("not-found");
const favState = document.getElementById("fav-state");
const favMessage = document.getElementById("fav-message");
const favButton = document.getElementById("fav-button");

/* Page guard: guests go to login, admins go to their own home page. */
function runGuard() {
    const user = FullTankAuth.requireAuth("login.html");
    if (!user) return null;
    if (user.role !== "user") {
        window.location.href = FullTankAuth.getHomePage(user.role);
        return null;
    }
    return user;
}

function showNotFound() {
    detailsBox.hidden = true;
    notFound.style.display = "block";
}

function fillRecipe(recipe) {
    document.title = recipe.name + " - FullTank";
    document.getElementById("recipe-course").textContent = recipe.course || "Other";
    document.getElementById("recipe-name").textContent = recipe.name;
    document.getElementById("recipe-description").textContent = recipe.description || "";

    const image = document.getElementById("recipe-image");
    if (recipe.image) {
        image.src = recipe.image;
        image.alt = recipe.name;
    } else {
        document.getElementById("recipe-image-box").hidden = true;
    }

    const ingredientRows = (Array.isArray(recipe.ingredients) ? recipe.ingredients : [])
        .map(item => {
            const row = document.createElement("tr");
            const nameCell = document.createElement("td");
            const quantityCell = document.createElement("td");
            nameCell.textContent = item.name;
            quantityCell.textContent = item.quantity;
            row.append(nameCell, quantityCell);
            return row;
        });
    document.getElementById("recipe-ingredients").replaceChildren(...ingredientRows);

    // Each non-empty line of the instructions becomes one step.
    const steps = String(recipe.instructions || "")
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
        .map(line => {
            const li = document.createElement("li");
            li.textContent = line;
            return li;
        });
    document.getElementById("recipe-instructions").replaceChildren(...steps);
}

/* Updates the Favorite box from what is really stored. */
function updateFavoriteUi(user, recipe) {
    const saved = FullTankStorage.getFavorites(user.id)
        .some(recipeId => String(recipeId) === String(recipe.id));

    favState.classList.toggle("rc-fav-saved", saved);
    favMessage.textContent = saved
        ? "✓ Saved to your favorites"
        : "Not in your favorites yet";
    favButton.textContent = saved
        ? "♥ Remove from Favorites"
        : "♡ Add to Favorites";
    favButton.classList.toggle("rc-btn-lime", !saved);
}

const user = runGuard();
if (user) {
    pageContent.hidden = false;

    const id = new URLSearchParams(window.location.search).get("id");
    const recipe = id === null ? null : FullTankStorage.getRecipes().find(r => String(r.id) === String(id)) || null;
    if (!recipe) {
        showNotFound();
    } else {
        fillRecipe(recipe);
        updateFavoriteUi(user, recipe);

        // toggleFavorite stores one record per user and recipe, so a recipe
        // can only be in one user's favorites once.
        favButton.addEventListener("click", () => {
            FullTankStorage.toggleFavorite(user.id, recipe.id);
            updateFavoriteUi(user, recipe);
        });
    }
}
