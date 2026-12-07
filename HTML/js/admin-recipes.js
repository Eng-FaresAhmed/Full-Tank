

const dashboard = document.getElementById("dashboard");
const tableBody = document.getElementById("recipe-table-body");
const tableWrapper = document.getElementById("table-wrapper");
const emptyMessage = document.getElementById("empty-message");
const resultCount = document.getElementById("result-count");
const statusMessage = document.getElementById("status-message");

const searchInput = document.getElementById("recipe-search");
const courseFilter = document.getElementById("course-filter");
const clearButton = document.getElementById("clear-filters");

const totalCount = document.getElementById("recipe-count");
const mainCount = document.getElementById("main-count");
const dessertCount = document.getElementById("dessert-count");

const deleteDialog = document.getElementById("delete-dialog");
const deleteName = document.getElementById("delete-name");
const deleteFavorites = document.getElementById("delete-favorites");
const cancelDeleteButton = document.getElementById("cancel-delete");
const confirmDeleteButton = document.getElementById("confirm-delete");

let recipePendingDelete = null;

// Keep compatibility with recipes saved by the older form scripts
function migrateOldRecipes() {
    const oldRecipes = JSON.parse(
        localStorage.getItem("fullTankRecipes") || "[]"
    );

    const currentRecipes = FullTankStorage.getRecipes();

    if (currentRecipes.length === 0 && oldRecipes.length > 0) {
        FullTankStorage.saveRecipes(oldRecipes);
    }
}

function getRecipes() {
    migrateOldRecipes();
    return FullTankStorage.getRecipes();
}

// Admin access check
function startPage() {
    const user = FullTankAuth.requireAuth();

    if (!user) return;

    if (user.role !== "admin") {
        alert("Access denied. Admins only.");
        window.location.href = "index.html";
        return;
    }

    dashboard.hidden = false;

    render();

    searchInput.addEventListener("input", render);
    courseFilter.addEventListener("change", render);
    clearButton.addEventListener("click", clearFilters);

    tableBody.addEventListener("click", handleTableClick);
    cancelDeleteButton.addEventListener("click", closeDeleteDialog);
    confirmDeleteButton.addEventListener("click", confirmDelete);
}

function courseClass(course) {
    if (course === "Main Course") return "main-course";
    if (course === "Dessert") return "dessert";
    return "appetizer";
}

const EXTRA_COURSES = ["Appetizer", "Breakfast", "Lunch", "Drink"];

function updateStats(recipes) {
    totalCount.textContent = recipes.length;

    mainCount.textContent = recipes.filter(
        recipe => recipe.course === "Main Course"
    ).length;

    dessertCount.textContent = recipes.filter(
        recipe => recipe.course === "Dessert"
    ).length;

    const statsBox = document.querySelector(".dashboard-stats");
    statsBox.querySelectorAll(".extra-stat").forEach(card => card.remove());

    EXTRA_COURSES.forEach(function (course) {
        const count = recipes.filter(recipe => recipe.course === course).length;
        if (count === 0) return;

        const card = document.createElement("div");
        card.className = "stat-card extra-stat";

        const label = document.createElement("span");
        label.className = "stat-label";
        label.textContent = course;

        const number = document.createElement("strong");
        number.textContent = count;

        card.append(label, number);
        statsBox.appendChild(card);
    });
}

function filterRecipes(recipes) {
    const search = searchInput.value.trim().toLowerCase();
    const selectedCourse = courseFilter.value;

    return recipes.filter(function (recipe) {
        const name = String(recipe.name || "").toLowerCase();
        const id = String(recipe.id || "").toLowerCase();

        const matchesSearch =
            !search ||
            name.includes(search) ||
            id.includes(search);

        const matchesCourse =
            selectedCourse === "all" ||
            recipe.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });
}

function buildRow(recipe) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");

    const nameBox = document.createElement("div");
    nameBox.className = "recipe-name";
    nameBox.textContent = recipe.name || "";

    const descriptionBox = document.createElement("div");
    descriptionBox.className = "recipe-description";
    descriptionBox.textContent = recipe.description || "";

    nameCell.append(nameBox, descriptionBox);

    const idCell = document.createElement("td");
    idCell.textContent = recipe.id;

    const courseCell = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = "course-tag " + courseClass(recipe.course);
    tag.textContent = recipe.course || "";
    courseCell.appendChild(tag);

    const ingredientsCell = document.createElement("td");
    ingredientsCell.textContent = (recipe.ingredients || [])
        .map(item => item.name + " (" + item.quantity + ")")
        .join(", ");

    const actionsCell = document.createElement("td");
    actionsCell.className = "actions";

    const editLink = document.createElement("a");
    editLink.className = "action-link edit-link";
    editLink.href =
        "recipe-form.html?edit=" + encodeURIComponent(recipe.id);
    editLink.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.className = "action-link delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.id = recipe.id;
    deleteButton.textContent = "Delete";

    actionsCell.append(editLink, deleteButton);

    row.append(
        nameCell,
        idCell,
        courseCell,
        ingredientsCell,
        actionsCell
    );

    return row;
}

function render() {
    const allRecipes = getRecipes();
    const shownRecipes = filterRecipes(allRecipes);

    updateStats(allRecipes);

    tableBody.replaceChildren(
        ...shownRecipes.map(buildRow)
    );

    resultCount.textContent =
        "Showing " + shownRecipes.length + " of " +
        allRecipes.length + " recipes";

    const noResults = shownRecipes.length === 0;

    emptyMessage.textContent = allRecipes.length === 0
        ? 'No recipes yet. Click "Add New Recipe" to create the first one.'
        : "No recipes found. Try another search or course.";

    emptyMessage.hidden = !noResults;
    tableWrapper.hidden = noResults;
}

function clearFilters() {
    searchInput.value = "";
    courseFilter.value = "all";
    render();
}

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.className = isError
        ? "status-message error"
        : "status-message success";

    statusMessage.hidden = false;
}

function handleTableClick(event) {
    const button = event.target.closest(".delete-button");

    if (!button) return;

    openDeleteDialog(button.dataset.id);
}

function openDeleteDialog(recipeId) {
    const recipe = getRecipes().find(
        item => String(item.id) === String(recipeId)
    );

    if (!recipe) {
        showStatus("This recipe no longer exists.", true);
        render();
        return;
    }

    recipePendingDelete = recipeId;

    deleteName.textContent = '"' + recipe.name + '"';

    const users = FullTankStorage.getUsers();
    let favoritesCount = 0;

    users.forEach(function (user) {
        const favorites = FullTankStorage.getFavorites(user.id);

        if (favorites.some(id => String(id) === String(recipeId))) {
            favoritesCount++;
        }
    });

    deleteFavorites.textContent = favoritesCount === 0
        ? "Nobody has saved this recipe to their favorites."
        : "It is currently in " + favoritesCount +
          (favoritesCount === 1 ? " user's favorites." : " users' favorites.");

    deleteDialog.showModal();
}

function closeDeleteDialog() {
    deleteDialog.close();
    recipePendingDelete = null;
}

function confirmDelete() {
    if (recipePendingDelete === null) return;

    const user = FullTankStorage.getCurrentUser();

    if (!user || user.role !== "admin") {
        showStatus("Only administrators can delete recipes.", true);
        closeDeleteDialog();
        return;
    }

    const recipeId = recipePendingDelete;
    const recipes = getRecipes();

    const updatedRecipes = recipes.filter(
        recipe => String(recipe.id) !== String(recipeId)
    );

    // Remove this recipe from every user's favorites
    FullTankStorage.getUsers().forEach(function (user) {
        const favorites = FullTankStorage.getFavorites(user.id);

        if (favorites.some(id => String(id) === String(recipeId))) {
            FullTankStorage.toggleFavorite(user.id, recipeId);
        }
    });

    FullTankStorage.saveRecipes(updatedRecipes);

    closeDeleteDialog();

    showStatus("Recipe deleted successfully!");
    render();
}

startPage();