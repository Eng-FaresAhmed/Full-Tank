from django.http import HttpResponse


# Temporary views: the user-pages owner replaces these with the real ones.
def recipe_list(request):
    return HttpResponse("Recipe browse page (coming soon)")


def recipe_detail(request, pk):
    return HttpResponse(f"Recipe {pk} details (coming soon)")


def favorite_toggle(request, pk):
    return HttpResponse(f"Favorite toggle for recipe {pk} (coming soon)")


def favorites(request):
    return HttpResponse("My favorites page (coming soon)")