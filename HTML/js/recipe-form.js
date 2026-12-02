



const form = document.getElementById("recipe-form");
const ingredientsContainer = document.getElementById("ingredients-container");
const addIngredientBtn = document.getElementById("add-ingredient-btn");
const imageInput = document.getElementById("recipe-image");

const STORAGE_KEY = "fullTankRecipes";

const params = new URLSearchParams(window.location.search);
const editId = params.get("edit");

let savedRecipe = null;
let currentImage = "";

// Load existing recipe or edited draft
if (editId) {
    const recipes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const originalRecipe = recipes.find(recipe => recipe.id === editId);
    const draft = JSON.parse(sessionStorage.getItem("recipeData"));

    savedRecipe = (draft && draft.id === editId)
        ? draft
        : originalRecipe;

    if (!savedRecipe) {
        alert("Recipe not found.");
        window.location.href = "admin-recipes.html";
    }
} else {
    savedRecipe = JSON.parse(sessionStorage.getItem("recipeData"));
}

// Create ingredient row
function createIngredientRow(name = "", quantity = "") {
    const row = document.createElement("div");
    row.className = "ingredient-row";

    const ingredientDiv = document.createElement("div");
    ingredientDiv.className = "ingredient-input";

    const ingredientLabel = document.createElement("label");
    ingredientLabel.textContent = "Ingredient Name";

    const ingredientInput = document.createElement("input");
    ingredientInput.type = "text";
    ingredientInput.className = "ingredient-name";
    ingredientInput.placeholder = "e.g. Flour";
    ingredientInput.value = name;

    ingredientDiv.append(ingredientLabel, ingredientInput);

    const quantityDiv = document.createElement("div");
    quantityDiv.className = "quantity-input";

    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity";

    const quantityInput = document.createElement("input");
    quantityInput.type = "text";
    quantityInput.className = "ingredient-quantity";
    quantityInput.placeholder = "e.g. 2 cups";
    quantityInput.value = quantity;

    quantityDiv.append(quantityLabel, quantityInput);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-ingredient-btn";
    removeBtn.textContent = "Remove";

    row.append(ingredientDiv, quantityDiv, removeBtn);

    return row;
}

// Add first ingredient
function addFirstIngredient() {
    if (ingredientsContainer.children.length === 0) {
        ingredientsContainer.appendChild(createIngredientRow());
    }
}

// Add another ingredient
addIngredientBtn.addEventListener("click", function () {
    ingredientsContainer.appendChild(createIngredientRow());
});

// Remove ingredient
ingredientsContainer.addEventListener("click", function (e) {
    if (e.target.classList.contains("remove-ingredient-btn")) {
        const rows = ingredientsContainer.querySelectorAll(".ingredient-row");

        if (rows.length > 1) {
            e.target.closest(".ingredient-row").remove();
        } else {
            alert("At least one ingredient row must remain.");
        }
    }
});

// Load recipe into form
function loadRecipe(recipe) {
    if (!recipe) return;

    document.getElementById("recipe-name").value =
        recipe.name || recipe["recipe-name"] || "";

    document.getElementById("course").value = recipe.course || "";
    document.getElementById("description").value = recipe.description || "";
    document.getElementById("instructions").value = recipe.instructions || "";

    currentImage = recipe.image || "";

    document.getElementById("form-title").textContent = "Edit Recipe";

    document.getElementById("image-status").textContent =
        currentImage ? "Current recipe image is saved." : "";

    ingredientsContainer.innerHTML = "";

    if (Array.isArray(recipe.ingredients)) {
        recipe.ingredients.forEach(function (ingredient) {
            ingredientsContainer.appendChild(
                createIngredientRow(ingredient.name, ingredient.quantity)
            );
        });
    } else if (recipe["ingredient-1"] !== undefined) {
        let i = 1;

        while (recipe["ingredient-" + i] !== undefined) {
            ingredientsContainer.appendChild(
                createIngredientRow(
                    recipe["ingredient-" + i],
                    recipe["quantity-" + i] || ""
                )
            );
            i++;
        }
    }

    addFirstIngredient();
}

// Read and resize image
function readImage(file) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();

        reader.onload = function () {
            const img = new Image();

            img.onload = function () {
                const scale = Math.min(1, 900 / img.width);
                const canvas = document.createElement("canvas");

                canvas.width = img.width * scale;
                canvas.height = img.height * scale;

                const context = canvas.getContext("2d");
                context.drawImage(img, 0, 0, canvas.width, canvas.height);

                resolve(canvas.toDataURL("image/jpeg", 0.8));
            };

            img.onerror = reject;
            img.src = reader.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Collect recipe data
function collectRecipeData() {
    const ingredients = [];
    const rows = ingredientsContainer.querySelectorAll(".ingredient-row");

    for (const row of rows) {
        const name = row.querySelector(".ingredient-name").value.trim();
        const quantity = row.querySelector(".ingredient-quantity").value.trim();

        if (!name && !quantity) continue;

        if (!name || !quantity) {
            alert("Please enter both ingredient name and quantity.");
            return null;
        }

        ingredients.push({ name, quantity });
    }

    if (ingredients.length === 0) {
        alert("Please add at least one ingredient.");
        return null;
    }

    return {
        id: savedRecipe?.id || null,
        name: document.getElementById("recipe-name").value.trim(),
        course: document.getElementById("course").value,
        description: document.getElementById("description").value.trim(),
        instructions: document.getElementById("instructions").value.trim(),
        ingredients,
        image: currentImage
    };
}

// Submit form
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (!form.reportValidity()) return;

    const data = collectRecipeData();
    if (!data) return;

    const file = imageInput.files[0];

    if (file && !file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    if (file) {
        try {
            data.image = await readImage(file);
        } catch (error) {
            alert("Unable to read image.");
            return;
        }
    }

    sessionStorage.setItem("recipeData", JSON.stringify(data));

    window.location.href = "recipe-preview.html";
});

// Clear form
form.addEventListener("reset", function () {
    sessionStorage.removeItem("recipeData");

    savedRecipe = null;
    currentImage = "";

    setTimeout(function () {
        ingredientsContainer.innerHTML = "";
        addFirstIngredient();

        document.getElementById("image-status").textContent = "";
        document.getElementById("form-title").textContent = "Add a New Recipe";
    }, 0);
});

// Initialize form
if (savedRecipe) {
    loadRecipe(savedRecipe);
} else {
    addFirstIngredient();
}
