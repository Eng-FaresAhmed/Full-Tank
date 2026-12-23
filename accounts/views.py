from django.contrib import messages
from django.contrib.auth import logout
from django.contrib.auth.views import LoginView
from django.http import HttpResponse, JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_GET, require_POST

from .forms import LoginForm, SignUpForm
from .models import User
from .utils import home_url_name


def signup(request):
    if request.user.is_authenticated:
        return redirect(home_url_name(request.user))

    if request.method == "POST":
        form = SignUpForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Account created successfully. Please log in.")
            return redirect("login")
    else:
        form = SignUpForm()
    return render(request, "accounts/signup.html", {"form": form})


class RoleLoginView(LoginView):
    """Login page. Sends each role to its own main page afterwards."""

    template_name = "accounts/login.html"
    authentication_form = LoginForm
    redirect_authenticated_user = True

    def get_success_url(self):
        return self.get_redirect_url() or reverse(home_url_name(self.request.user))


@require_POST
def logout_view(request):
    logout(request)
    messages.success(request, "You have been logged out.")
    return redirect("login")


@require_GET
def check_username(request):
    value = request.GET.get("username", "").strip()
    taken = bool(value) and User.objects.filter(username__iexact=value).exists()
    return JsonResponse({"taken": taken})


@require_GET
def check_email(request):
    value = request.GET.get("email", "").strip()
    taken = bool(value) and User.objects.filter(email__iexact=value).exists()
    return JsonResponse({"taken": taken})


# Temporary view: the profile page is not one of the eight pages of the project.
def profile(request):
    return HttpResponse("Profile page (coming soon)")
