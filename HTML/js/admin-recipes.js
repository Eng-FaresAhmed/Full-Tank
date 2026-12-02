// admin-recipes.js
// Admin dashboard: lists every recipe from storage, lets the admin search and
// filter them, and delete a recipe (plus its favorites) after a confirmation.
//
// Uses the shared files: storage.js (getAll, remove) and auth.js (requireRole, getSession).

const RECIPES_TABLE = 'recipes';
const FAVORITES_TABLE = 'favorites';

const dashboard = document.getElementById('dashboard');
const tableBody = document.getElementById('recipe-table-body');
const tableWrapper = document.getElementById('table-wrapper');
const emptyMessage = document.getElementById('empty-message');
const resultCount = document.getElementById('result-count');
const statusMessage = document.getElementById('status-message');

const searchInput = document.getElementById('recipe-search');
const courseFilter = document.getElementById('course-filter');
const clearButton = document.getElementById('clear-filters');

const totalCount = document.getElementById('recipe-count');
const mainCount = document.getElementById('main-count');
const dessertCount = document.getElementById('dessert-count');

const deleteDialog = document.getElementById('delete-dialog');
const deleteName = document.getElementById('delete-name');
const deleteFavorites = document.getElementById('delete-favorites');
const cancelDeleteButton = document.getElementById('cancel-delete');
const confirmDeleteButton = document.getElementById('confirm-delete');

// id of the recipe the admin clicked Delete on (waiting for confirmation)
let recipePendingDelete = null;


// ---------- Guard ----------

function isAdmin() {
    const session = getSession();
    return Boolean(session) && session.role === 'admin';
}

function startPage() {
    // auth.js sends guests to login and normal users away from admin pages.
    requireRole('admin');

    // Double check, so the page stays hidden even if the redirect is slow.
    if (!isAdmin()) {
        return;
    }

    dashboard.hidden = false;
    render();

    searchInput.addEventListener('input', render);
    courseFilter.addEventListener('change', render);
    clearButton.addEventListener('click', clearFilters);
    tableBody.addEventListener('click', handleTableClick);
    cancelDeleteButton.addEventListener('click', closeDeleteDialog);
    confirmDeleteButton.addEventListener('click', confirmDelete);
    deleteDialog.addEventListener('close', function () {
        recipePendingDelete = null;
    });
}


// ---------- Showing the recipes ----------

function courseClass(course) {
    if (course === 'Main Course') return 'main-course';
    if (course === 'Dessert') return 'dessert';
    return 'appetizer';
}

function ingredientNames(recipe) {
    if (!Array.isArray(recipe.ingredients)) return '';
    return recipe.ingredients.map(function (item) { return item.name; }).join(', ');
}

function shorten(text, maxLength) {
    const value = String(text || '');
    if (value.length <= maxLength) return value;
    return value.slice(0, maxLength).trim() + '...';
}

function updateStats(recipes) {
    totalCount.textContent = recipes.length;
    mainCount.textContent = recipes.filter(function (r) { return r.course === 'Main Course'; }).length;
    dessertCount.textContent = recipes.filter(function (r) { return r.course === 'Dessert'; }).length;
}

// Name/ID search and course filter work together: a recipe must match both.
// An empty search box means "no search", so every recipe is shown.
function filterRecipes(recipes) {
    const text = searchInput.value.trim().toLowerCase();
    const course = courseFilter.value;

    return recipes.filter(function (recipe) {
        const name = String(recipe.name || '').toLowerCase();
        const matchesText = text === '' || name.includes(text) || String(recipe.id) === text;
        const matchesCourse = course === 'all' || recipe.course === course;
        return matchesText && matchesCourse;
    });
}

function buildRow(recipe) {
    const row = document.createElement('tr');

    // Name + short description
    const nameCell = document.createElement('td');
    const nameBox = document.createElement('div');
    nameBox.className = 'recipe-name';
    nameBox.textContent = recipe.name;
    const descriptionBox = document.createElement('div');
    descriptionBox.className = 'recipe-description';
    descriptionBox.textContent = shorten(recipe.description, 80);
    nameCell.append(nameBox, descriptionBox);

    // ID
    const idCell = document.createElement('td');
    idCell.textContent = recipe.id;

    // Course tag
    const courseCell = document.createElement('td');
    const tag = document.createElement('span');
    tag.className = 'course-tag ' + courseClass(recipe.course);
    tag.textContent = recipe.course;
    courseCell.append(tag);

    // Ingredients
    const ingredientsCell = document.createElement('td');
    ingredientsCell.textContent = ingredientNames(recipe);

    // Edit + Delete
    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    const editLink = document.createElement('a');
    editLink.className = 'action-link edit-link';
    editLink.href = 'recipe-form.html?id=' + encodeURIComponent(recipe.id);
    editLink.textContent = 'Edit';

    const deleteButton = document.createElement('button');
    deleteButton.className = 'action-link delete-button';
    deleteButton.type = 'button';
    deleteButton.dataset.id = recipe.id;
    deleteButton.textContent = 'Delete';

    actionsCell.append(editLink, deleteButton);

    row.append(nameCell, idCell, courseCell, ingredientsCell, actionsCell);
    return row;
}

function render() {
    const allRecipes = getAll(RECIPES_TABLE);
    const shown = filterRecipes(allRecipes);

    updateStats(allRecipes);
    tableBody.replaceChildren(...shown.map(buildRow));

    if (allRecipes.length === 0) {
        resultCount.textContent = '';
        emptyMessage.textContent = 'No recipes yet. Click "Add New Recipe" to create the first one.';
    } else {
        resultCount.textContent = 'Showing ' + shown.length + ' of ' + allRecipes.length + ' recipes';
        emptyMessage.textContent = 'No recipes found. Try another search or course.';
    }

    const nothingToShow = shown.length === 0;
    emptyMessage.hidden = !nothingToShow;
    tableWrapper.hidden = nothingToShow;
}

function clearFilters() {
    searchInput.value = '';
    courseFilter.value = 'all';
    render();
}

function showStatus(text, isError) {
    statusMessage.textContent = text;
    statusMessage.className = isError ? 'status-message error' : 'status-message success';
    statusMessage.hidden = false;
}


// ---------- Deleting ----------

function handleTableClick(event) {
    const button = event.target.closest('.delete-button');
    if (!button) return;
    openDeleteDialog(Number(button.dataset.id));
}

function openDeleteDialog(recipeId) {
    const recipe = getAll(RECIPES_TABLE).find(function (r) { return r.id === recipeId; });

    // The recipe might already be gone (deleted from another tab).
    if (!recipe) {
        showStatus('That recipe no longer exists.', true);
        render();
        return;
    }

    const savedCount = getAll(FAVORITES_TABLE).filter(function (f) { return f.recipeId === recipeId; }).length;

    recipePendingDelete = recipeId;
    deleteName.textContent = '"' + recipe.name + '"';
    deleteFavorites.textContent = savedCount === 0
        ? 'Nobody has saved this recipe to their favorites.'
        : 'It is currently in ' + savedCount + (savedCount === 1 ? ' favorite.' : ' favorites.');
    deleteDialog.showModal();
}

function closeDeleteDialog() {
    deleteDialog.close();
}

// The permission check lives here (not only in the UI), so a hidden or
// re-enabled button can't be used by a normal user to delete recipes.
function deleteRecipe(recipeId) {
    if (!isAdmin()) {
        return { ok: false, message: 'Only administrators can delete recipes.' };
    }

    const recipe = getAll(RECIPES_TABLE).find(function (r) { return r.id === recipeId; });
    if (!recipe) {
        return { ok: false, message: 'That recipe no longer exists.' };
    }

    // Remove the favorites first so nothing is left pointing at a missing recipe.
    getAll(FAVORITES_TABLE)
        .filter(function (f) { return f.recipeId === recipeId; })
        .forEach(function (f) { remove(FAVORITES_TABLE, f.id); });

    remove(RECIPES_TABLE, recipeId);
    return { ok: true, message: 'Recipe "' + recipe.name + '" was deleted.' };
}

function confirmDelete() {
    const recipeId = recipePendingDelete;
    closeDeleteDialog();
    if (recipeId === null) return;

    const result = deleteRecipe(recipeId);
    showStatus(result.message, !result.ok);
    render();
}


startPage();
