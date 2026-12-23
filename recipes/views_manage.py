from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods, require_GET, require_POST
from django.db.models import Count, Q

from accounts.decorators import role_required
from .models import Recipe
from .forms import RecipeForm, IngredientFormSet


# 1. Display all recipes
@role_required("admin")
def manage_recipes(request):
    recipes = Recipe.objects.all().order_by("name")

    stats = Recipe.objects.aggregate(
        total_count=Count("id"),
        breakfast_count=Count("id", filter=Q(course="Breakfast")),
        appetizer_count=Count("id", filter=Q(course="Appetizer")),
        main_course_count=Count("id", filter=Q(course="Main Course")),
        dessert_count=Count("id", filter=Q(course="Dessert")),
        drink_count=Count("id", filter=Q(course="Drink")),
    )

    return render(request, "manage/manage_recipes.html", {
        "recipes": recipes,
        **stats,
    })


# 2. Create a new recipe
@role_required("admin")
@require_http_methods(["GET", "POST"])
def recipe_create(request):

    recipe_form = RecipeForm(request.POST or None)
    ingredient_formset = IngredientFormSet(
        request.POST or None,
        instance=Recipe()
    )

    if request.method == "POST":

        if recipe_form.is_valid() and ingredient_formset.is_valid():

            recipe = recipe_form.save(commit=False)
            recipe.created_by = request.user
            recipe.save()

            ingredient_formset.instance = recipe
            ingredient_formset.save()

            messages.success(request, "Recipe added successfully!")
            return redirect("manage_recipes")

    return render(request, "manage/recipe_form.html", {
        "form": recipe_form,
        "ingredient_formset": ingredient_formset,
        "page_title": "Add Recipe",
    })


# 3. Edit an existing recipe
@role_required("admin")
@require_http_methods(["GET", "POST"])
def recipe_edit(request, pk):

    recipe = get_object_or_404(Recipe, pk=pk)

    recipe_form = RecipeForm(
        request.POST or None,
        instance=recipe
    )

    ingredient_formset = IngredientFormSet(
        request.POST or None,
        instance=recipe
    )

    if request.method == "POST":

        if recipe_form.is_valid() and ingredient_formset.is_valid():

            updated_recipe = recipe_form.save(commit=False)
            updated_recipe.created_by = recipe.created_by
            updated_recipe.save()

            ingredient_formset.instance = updated_recipe
            ingredient_formset.save()

            messages.success(request, "Recipe updated successfully!")
            return redirect("manage_recipes")

    return render(request, "manage/recipe_form.html", {
        "form": recipe_form,
        "ingredient_formset": ingredient_formset,
        "page_title": "Edit Recipe",
        "recipe": recipe,
    })


# 4. Delete a recipe
@role_required("admin")
@require_POST
def recipe_delete(request, pk):

    recipe = get_object_or_404(Recipe, pk=pk)

    recipe_name = recipe.name
    recipe.delete()

    messages.success(
        request,
        f'"{recipe_name}" was deleted successfully.'
    )

    return redirect("manage_recipes")


# 5. Check if recipe name already exists
@role_required("admin")
@require_GET
def check_recipe_name(request):

    name = request.GET.get("name", "").strip()
    exclude_id = request.GET.get("exclude_id")

    if not name:
        return JsonResponse({"taken": False})

    recipes = Recipe.objects.filter(name__iexact=name)

    if exclude_id and exclude_id.isdigit():
        recipes = recipes.exclude(pk=exclude_id)

    return JsonResponse({
        "taken": recipes.exists()
    })