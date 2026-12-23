from django.contrib import admin

from .models import Favorite, Ingredient, Recipe


class IngredientInline(admin.TabularInline):
    model = Ingredient
    extra = 1


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = ("name", "course", "created_by")
    list_filter = ("course",)
    search_fields = ("name",)
    inlines = [IngredientInline]

    fields = (
        "name",
        "course",
        "description",
        "instructions",
        "image_url",
        "created_by",
    )


@admin.register(Ingredient)
class IngredientAdmin(admin.ModelAdmin):
    list_display = ("name", "quantity", "recipe")


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("user", "recipe")