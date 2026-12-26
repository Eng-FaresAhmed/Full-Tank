from django.contrib import messages
from django.core.paginator import Paginator
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_GET, require_POST

from accounts.decorators import role_required
from .forms import RecipeSearchForm
from .models import Favorite, Recipe


def filter_recipes(queryset, cleaned_data):
    """Apply optional name, ingredient, and course filters to a Recipe queryset."""
    name = cleaned_data.get("name", "").strip()
    ingredient = cleaned_data.get("ingredient", "").strip()
    course = cleaned_data.get("course", "")

    if name:
        queryset = queryset.filter(name__icontains=name)
    if ingredient:
        queryset = queryset.filter(
            ingredients__name__icontains=ingredient
        ).distinct()
    if course:
        queryset = queryset.filter(course=course)

    return queryset


@role_required("user")
@require_GET
def recipe_list(request):
    form = RecipeSearchForm(request.GET)
    queryset = Recipe.objects.prefetch_related("ingredients")

    if form.is_valid():
        recipes = filter_recipes(queryset, form.cleaned_data)
    else:
        recipes = Recipe.objects.none()

    paginator = Paginator(recipes, 6)
    page_obj = paginator.get_page(request.GET.get("page"))

    # Keep the search filters when moving between pages.
    query_params = request.GET.copy()
    query_params.pop("page", None)

    favorite_ids = set(
        Favorite.objects.filter(user=request.user).values_list(
            "recipe_id", flat=True
        )
    )

    return render(request, "recipes/recipe_list.html", {
        "form": form,
        "recipes": page_obj,
        "page_obj": page_obj,
        "query_string": query_params.urlencode(),
        "recipe_count": paginator.count,
        "favorite_ids": favorite_ids,
    })


@role_required("user")
@require_GET
def recipe_detail(request, pk):
    recipe = get_object_or_404(
        Recipe.objects.prefetch_related("ingredients"),
        pk=pk,
    )
    is_favorite = Favorite.objects.filter(
        user=request.user,
        recipe=recipe,
    ).exists()
    steps = [
        line.strip()
        for line in recipe.instructions.splitlines()
        if line.strip()
    ]

    return render(request, "recipes/recipe_detail.html", {
        "recipe": recipe,
        "is_favorite": is_favorite,
        "steps": steps,
    })


@role_required("user")
@require_POST
def favorite_toggle(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    favorite, created = Favorite.objects.get_or_create(
        user=request.user,
        recipe=recipe,
    )

    if created:
        messages.success(request, f'Added "{recipe.name}" to your favorites.')
    else:
        favorite.delete()
        messages.success(
            request, f'Removed "{recipe.name}" from your favorites.'
        )

    next_url = request.POST.get("next", "")
    if next_url and url_has_allowed_host_and_scheme(
        next_url,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure(),
    ):
        return redirect(next_url)

    return redirect("recipe_detail", pk=recipe.pk)


@role_required("user")
@require_GET
def favorites(request):
    user_favorites = (
        Favorite.objects.filter(user=request.user)
        .select_related("recipe")
        .prefetch_related("recipe__ingredients")
        .order_by("recipe__name")
    )

    return render(request, "recipes/favorites.html", {
        "favorites": user_favorites,
    })