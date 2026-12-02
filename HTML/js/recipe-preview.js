



function migrateOldRecipes() {
    const oldRecipes = JSON.parse(
        localStorage.getItem("fullTankRecipes") || "[]"
    );

    const currentRecipes = FullTankStorage.getRecipes();

    if (currentRecipes.length === 0 && oldRecipes.length > 0) {
        FullTankStorage.saveRecipes(oldRecipes);
    }
}

const data = JSON.parse(sessionStorage.getItem("recipeData") || "null");

if (!data) {
    alert("No recipe data found.");
    window.location.href = "recipe-form.html";
} else {
    document.getElementById("preview-course").textContent =
        (data.course || "").toUpperCase();

    document.getElementById("preview-name").textContent = data.name || "";

    document.getElementById("preview-description").textContent =
        data.description || "";

    const previewImg = document.getElementById("preview-img");

    if (data.image) {
        previewImg.src = data.image;
        previewImg.style.display = "block";
    } else {
        previewImg.style.display = "none";
    }

    const ingredientsList =
        document.getElementById("preview-ingredients");

    ingredientsList.innerHTML = "";

    (data.ingredients || []).forEach(function (ingredient) {
        const li = document.createElement("li");

        const nameSpan = document.createElement("span");
        const quantitySpan = document.createElement("span");

        nameSpan.textContent = ingredient.name;
        quantitySpan.textContent = ingredient.quantity;

        li.append(nameSpan, quantitySpan);
        ingredientsList.appendChild(li);
    });

    const stepsList =
        document.getElementById("preview-instructions");

    stepsList.innerHTML = "";

    (data.instructions || "").split(/\r?\n/).forEach(function (line) {
        line = line.trim();

        if (line) {
            const li = document.createElement("li");
            li.textContent = line;
            stepsList.appendChild(li);
        }
    });
}

document.querySelector(".edit-recipe-btn").addEventListener("click", function (e) {
    e.preventDefault();

    if (data && data.id) {
        window.location.href =
            "recipe-form.html?edit=" + encodeURIComponent(data.id);
    } else {
        window.location.href = "recipe-form.html";
    }
});

document.getElementById("confirm-recipe-btn").addEventListener("click", function () {
    if (!data) return;

    migrateOldRecipes();

    const recipes = FullTankStorage.getRecipes();

    if (data.id) {
        const index = recipes.findIndex(
            recipe => String(recipe.id) === String(data.id)
        );

        if (index !== -1) {
            recipes[index] = data;
        } else {
            recipes.push(data);
        }
    } else {
        data.id = "recipe_" + Date.now();
        recipes.push(data);
    }

    FullTankStorage.saveRecipes(recipes);
    sessionStorage.removeItem("recipeData");

    alert("Recipe saved successfully!");
    window.location.href = "admin-recipes.html";
});