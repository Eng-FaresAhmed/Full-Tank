from django.contrib import messages
from django.contrib.auth import logout, update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import PasswordChangeForm
from django.contrib.auth.views import LoginView
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_GET, require_POST

from .forms import LoginForm, ProfileForm, SignUpForm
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

    def form_valid(self, form):
        response = super().form_valid(form)
        if form.cleaned_data.get("remember_me"):
            # Keep the session for 14 days instead of ending it
            # when the browser closes.
            self.request.session.set_expiry(60 * 60 * 24 * 14)
        else:
            self.request.session.set_expiry(0)
        return response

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


@login_required
def profile(request):
    if request.method == "POST":

        if request.POST.get("action") == "change_password":
            password_form = PasswordChangeForm(
                request.user,
                request.POST
            )

            if password_form.is_valid():
                user = password_form.save()

                update_session_auth_hash(request, user)

                messages.success(
                    request,
                    "Your password has been changed successfully."
                )
                return redirect("profile")

            form = ProfileForm(instance=request.user)

        else:
            form = ProfileForm(request.POST, instance=request.user)
            password_form = PasswordChangeForm(request.user)

            if form.is_valid():
                form.save()
                messages.success(
                    request,
                    "Your profile has been updated successfully."
                )
                return redirect("profile")

    else:
        form = ProfileForm(instance=request.user)
        password_form = PasswordChangeForm(request.user)

    context = {
        "form": form,
        "password_form": password_form,
        "favorite_count": request.user.favorites.count(),
    }

    return render(request, "accounts/profile.html", context)