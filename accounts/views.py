from django.http import HttpResponse, JsonResponse


# Temporary views: the accounts owner replaces these with the real ones.
def signup(request):
    return HttpResponse("Sign up page (coming soon)")


def login_view(request):
    return HttpResponse("Login page (coming soon)")


def logout_view(request):
    return HttpResponse("Logout (coming soon)")


def check_username(request):
    return JsonResponse({"taken": False})


def check_email(request):
    return JsonResponse({"taken": False})

def profile(request):
    return HttpResponse("Profile page (coming soon)")