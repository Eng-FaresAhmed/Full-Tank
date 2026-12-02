
const STORAGE_KEY = "fullTankRecipes";

const tableBody = document.getElementById("recipe-table-body");
const searchInput = document.getElementById("recipe-search");
const courseFilter = document.getElementById("course-filter");
const emptyMessage = document.getElementById("empty-message");

// Get saved recipes
function getSavedRecipes() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Update dashboard statistics
function updateStatistics() {
    const recipes = getSavedRecipes();

    // Include existing demo rows
    const demoRows = tableBody.querySelectorAll(
        "tr:not([data-custom-recipe='true'])"
    );

    const demoCount = demoRows.length;

    const demoMain = [...demoRows].filter(row =>
        row.dataset.course === "Main Course"
    ).length;

    const demoDessert = [...demoRows].filter(row =>
        row.dataset.course === "Dessert"
    ).length;

    document.getElementById("recipe-count").textContent =
        demoCount + recipes.length;

    document.getElementById("main-count").textContent =
        demoMain + recipes.filter(recipe =>
            recipe.course === "Main Course"
        ).length;

    document.getElementById("dessert-count").textContent =
        demoDessert + recipes.filter(recipe =>
            recipe.course === "Dessert"
        ).length;
}

// Create dashboard row
function createRecipeRow(recipe) {
    const row = document.createElement("tr");

    row.dataset.customRecipe = "true";
    row.dataset.id = recipe.id;
    row.dataset.course = recipe.course;
    row.dataset.name = recipe.name.toLowerCase();

    const nameCell = document.createElement("td");

    const name = document.createElement("div");
    name.className = "recipe-name";
    name.textContent = recipe.name;

    const description = document.createElement("div");
    description.className = "recipe-description";
    description.textContent = recipe.description || "";

    nameCell.append(name, description);

    const idCell = document.createElement("td");
    idCell.textContent = recipe.id;

    const courseCell = document.createElement("td");

    const courseTag = document.createElement("span");
    courseTag.className = "course-tag";

    if (recipe.course === "Main Course") {
        courseTag.classList.add("main-course");
    } else if (recipe.course === "Dessert") {
        courseTag.classList.add("dessert");
    } else {
        courseTag.classList.add("appetizer");
    }

    courseTag.textContent = recipe.course;
    courseCell.appendChild(courseTag);

    const ingredientsCell = document.createElement("td");

    ingredientsCell.textContent =
        (recipe.ingredients || [])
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
    deleteButton.dataset.action = "delete";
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

// Display recipes
function displayRecipes() {
    tableBody.querySelectorAll("[data-custom-recipe='true']")
        .forEach(row => row.remove());

    const recipes = getSavedRecipes();

    recipes.forEach(function (recipe) {
        tableBody.appendChild(createRecipeRow(recipe));
    });

    updateStatistics();
    applyFilters();
}

// Search and filter
function applyFilters() {
    const search = searchInput.value.trim().toLowerCase();
    const selectedCourse = courseFilter.value;

    const rows = tableBody.querySelectorAll("tr");

    let visibleCount = 0;

    rows.forEach(function (row) {
        const name = row.dataset.name ||
            row.querySelector(".recipe-name")?.textContent.toLowerCase() || "";

        const id = row.dataset.id || "";

        const course = row.dataset.course || "";

        const matchesSearch =
            !search ||
            name.includes(search) ||
            id.toLowerCase().includes(search);

        const matchesCourse =
            selectedCourse === "all" ||
            course === selectedCourse;

        const visible = matchesSearch && matchesCourse;

        row.style.display = visible ? "" : "none";

        if (visible) visibleCount++;
    });

    emptyMessage.hidden = visibleCount !== 0;
}

// Delete recipe
tableBody.addEventListener("click", function (e) {
    const button = e.target.closest("[data-action='delete']");

    if (!button) return;

    const id = button.dataset.id;

    if (!confirm("Are you sure you want to delete this recipe?")) {
        return;
    }

    const recipes = getSavedRecipes();

    const updatedRecipes = recipes.filter(recipe => recipe.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecipes));

    displayRecipes();

    alert("Recipe deleted successfully!");
});

// Search events
searchInput.addEventListener("input", applyFilters);
courseFilter.addEventListener("change", applyFilters);

// Initial display
displayRecipes();

// Refresh when returning to dashboard
window.addEventListener("pageshow", displayRecipes);
