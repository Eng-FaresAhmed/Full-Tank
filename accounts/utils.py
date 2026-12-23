from .models import User


def home_url_name(user):
    """Name of the page a user lands on after login, chosen by role."""
    if user.is_authenticated and user.role == User.Role.ADMIN:
        return "manage_recipes"
    return "recipe_list"
