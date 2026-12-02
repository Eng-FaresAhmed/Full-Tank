



const STORAGE_KEY = "fullTankRecipes";

const data = JSON.parse(sessionStorage.getItem("recipeData"));

// Return to form if no recipe data exists
if (!data) {
    alert("No recipe data found.");
    window.location.href = "recipe-form.html";
} else {

    // Display category
    document.getElementById("preview-course").textContent =
        (data.course || "").toUpperCase();

    // Display name
    document.getElementById("preview-name").textContent =
        data.name || "";

    // Display description
    document.getElementById("preview-description").textContent =
        data.description || "";

    // Display image
    const previewImg = document.getElementById("preview-img");

    if (data.image) {
        previewImg.src = data.image;
        previewImg.style.display = "block";
    } else {
        previewImg.style.display = "none";
    }

    // Display ingredients
    const ingredientsList =
        document.getElementById("preview-ingredients");

    ingredientsList.innerHTML = "";

    const ingredients = Array.isArray(data.ingredients)
        ? data.ingredients
        : [];

    ingredients.forEach(function (ingredient) {
        const li = document.createElement("li");

        const nameSpan = document.createElement("span");
        const quantitySpan = document.createElement("span");

        nameSpan.textContent = ingredient.name;
        quantitySpan.textContent = ingredient.quantity;

        li.append(nameSpan, quantitySpan);
        ingredientsList.appendChild(li);
    });

    // Display instructions
    const stepsList =
        document.getElementById("preview-instructions");

    stepsList.innerHTML = "";

    (data.instructions || "")
        .split(/\r?\n/)
        .forEach(function (line) {
            line = line.trim();

            if (line) {
                const li = document.createElement("li");
                li.textContent = line;
                stepsList.appendChild(li);
            }
        });
}

// Edit recipe
document.querySelector(".edit-recipe-btn")
    .addEventListener("click", function (e) {
        e.preventDefault();

        if (data && data.id) {
            window.location.href =
                "recipe-form.html?edit=" + encodeURIComponent(data.id);
        } else {
            window.location.href = "recipe-form.html";
        }
    });

// Confirm and save recipe
document.getElementById("confirm-recipe-btn")
    .addEventListener("click", function () {

        if (!data) return;

        const recipes =
            JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

        if (data.id) {
            const index = recipes.findIndex(recipe => recipe.id === data.id);

            if (index !== -1) {
                recipes[index] = data;
            } else {
                recipes.push(data);
            }
        } else {
            data.id = Date.now().toString();
            recipes.push(data);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));

        sessionStorage.removeItem("recipeData");

        alert("Recipe saved successfully!");

        window.location.href = "admin-recipes.html";
    });
