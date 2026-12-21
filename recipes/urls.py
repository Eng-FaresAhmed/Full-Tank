from django.urls import path

from . import views, views_manage, views_user

urlpatterns = [
    path("", views.home, name="home"),
    path("recipes/", views_user.recipe_list, name="recipe_list"),
    path("recipes/<int:pk>/", views_user.recipe_detail, name="recipe_detail"),
    path("recipes/<int:pk>/favorite/", views_user.favorite_toggle, name="favorite_toggle"),
    path("favorites/", views_user.favorites, name="favorites"),
    path("manage/recipes/", views_manage.manage_recipes, name="manage_recipes"),
    path("manage/recipes/new/", views_manage.recipe_create, name="recipe_create"),
    path("manage/recipes/<int:pk>/edit/", views_manage.recipe_edit, name="recipe_edit"),
    path("manage/recipes/<int:pk>/delete/", views_manage.recipe_delete, name="recipe_delete"),
    path("manage/check-recipe-name/", views_manage.check_recipe_name, name="check_recipe_name"),
]