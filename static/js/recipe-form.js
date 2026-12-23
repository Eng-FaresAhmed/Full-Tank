document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("recipe-form");

    if (!form) return;

    // Stop the browser from restoring old checkbox states after a refresh
    form.setAttribute("autocomplete", "off");

    // Ingredients elements
    const ingredientsContainer = document.getElementById("ingredients-container");
    const addIngredientBtn = document.getElementById("add-ingredient-btn");

    // Get TOTAL_FORMS dynamically (Django formset prefix may differ)
    const totalForms = form.querySelector('input[name$="-TOTAL_FORMS"]');

    // Empty form template
    const emptyFormTemplate = document.getElementById("ingredient-empty-form");

    // Recipe name validation elements
    const recipeNameInput = document.getElementById("id_name");
    const checkUrl = form.dataset.checkUrl;
    const excludeId = form.dataset.excludeId || "";

    // ---------------------------------
    // Helper: mark an ingredient row as deleted
    // ---------------------------------
    function markRowDeleted(row) {
        const deleteCheckbox = row.querySelector('input[name$="-DELETE"]');

        // Tell the Django formset to ignore this row
        if (deleteCheckbox) {
            deleteCheckbox.checked = true;
        }

        // A hidden row must not block the submit: the browser cannot show
        // a validation message on a field the user cannot see.
        row.querySelectorAll("input, select, textarea").forEach(function (field) {
            if (field !== deleteCheckbox) {
                field.required = false;
            }
        });

        row.classList.add("deleted");
        row.style.display = "none";
    }

    // ---------------------------------
    // 1. Initial state of the rows
    // ---------------------------------
    function setupInitialRows() {
        if (!ingredientsContainer) return;

        ingredientsContainer
            .querySelectorAll(".ingredient-row")
            .forEach(function (row) {
                const deleteCheckbox = row.querySelector('input[name$="-DELETE"]');

                if (!deleteCheckbox) return;

                // Undo any state the browser restored on its own,
                // and keep only what the server rendered.
                deleteCheckbox.checked = deleteCheckbox.defaultChecked;

                if (deleteCheckbox.defaultChecked) {
                    markRowDeleted(row);
                }
            });
    }

    // ---------------------------------
    // 2. Add a new ingredient row
    // ---------------------------------
    if (addIngredientBtn && ingredientsContainer && totalForms && emptyFormTemplate) {
        addIngredientBtn.addEventListener("click", function () {
            const formIndex = parseInt(totalForms.value, 10);

            const newFormHTML = emptyFormTemplate.innerHTML.replace(
                /__prefix__/g,
                formIndex
            );

            ingredientsContainer.insertAdjacentHTML("beforeend", newFormHTML);

            totalForms.value = formIndex + 1;

            // Put the cursor in the new row
            const rows = ingredientsContainer.querySelectorAll(".ingredient-row");
            const newRow = rows[rows.length - 1];
            const firstField = newRow && newRow.querySelector(
                "input:not([type=hidden]):not([type=checkbox])"
            );

            if (firstField) {
                firstField.focus();
            }

            updateRemoveButtons();
        });
    }

    // ---------------------------------
    // 3. Remove an ingredient row
    // ---------------------------------
    if (ingredientsContainer) {
        ingredientsContainer.addEventListener("click", function (event) {
            const removeBtn = event.target.closest(".remove-ingredient-btn");

            if (!removeBtn) return;

            const row = removeBtn.closest(".ingredient-row");

            if (!row) return;

            const visibleRows = ingredientsContainer.querySelectorAll(
                ".ingredient-row:not(.deleted)"
            );

            // Keep at least one ingredient
            if (visibleRows.length <= 1) return;

            markRowDeleted(row);

            updateRemoveButtons();
        });
    }

    // ---------------------------------
    // 4. Update remove buttons
    // ---------------------------------
    function updateRemoveButtons() {
        if (!ingredientsContainer) return;

        const visibleRows = ingredientsContainer.querySelectorAll(
            ".ingredient-row:not(.deleted)"
        );

        visibleRows.forEach(function (row) {
            const removeBtn = row.querySelector(".remove-ingredient-btn");

            if (removeBtn) {
                removeBtn.disabled = visibleRows.length <= 1;
            }
        });
    }

    // ---------------------------------
    // 5. Check if recipe name already exists
    // ---------------------------------
    async function checkRecipeName() {
        if (!recipeNameInput || !checkUrl) return;

        const name = recipeNameInput.value.trim();

        recipeNameInput.setCustomValidity("");

        if (!name) return;

        try {
            const params = new URLSearchParams({
                name: name,
                exclude_id: excludeId
            });

            const response = await fetch(`${checkUrl}?${params.toString()}`);

            if (!response.ok) {
                throw new Error("Could not check recipe name.");
            }

            const data = await response.json();

            if (data.taken) {
                recipeNameInput.setCustomValidity(
                    "This recipe name already exists. Please choose another name."
                );
            }

        } catch (error) {
            console.error("Recipe name check failed:", error);
        }
    }

    // Check name when leaving the input
    if (recipeNameInput) {
        recipeNameInput.addEventListener("blur", checkRecipeName);

        // Clear old error when user changes the name
        recipeNameInput.addEventListener("input", function () {
            recipeNameInput.setCustomValidity("");
        });
    }

    // ---------------------------------
    // 6. Validate before submitting
    // ---------------------------------
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        await checkRecipeName();

        if (!form.reportValidity()) {
            return;
        }

        form.submit();
    });

    // Initial setup
    setupInitialRows();
    updateRemoveButtons();
});
