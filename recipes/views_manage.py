from django.http import HttpResponse, JsonResponse


# Temporary views: the admin-pages owner replaces these with the real ones.
def manage_recipes(request):
    return HttpResponse("Admin recipe list (coming soon)")


def recipe_create(request):
    return HttpResponse("Add recipe (coming soon)")


def recipe_edit(request, pk):
    return HttpResponse(f"Edit recipe {pk} (coming soon)")


def recipe_delete(request, pk):
    return HttpResponse(f"Delete recipe {pk} (coming soon)")


def check_recipe_name(request):
    return JsonResponse({"taken": False})