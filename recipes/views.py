from django.shortcuts import render

from .models import Recipe


def home(request):
    featured = Recipe.objects.order_by("-id")[:4]
    return render(request, "home.html", {"featured": featured})