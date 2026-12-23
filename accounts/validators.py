import re

from django.core.exceptions import ValidationError


class StrongPasswordValidator:
    """At least 8 characters with an uppercase letter, a lowercase letter and a digit."""

    def validate(self, password, user=None):
        errors = []
        if len(password) < 8:
            errors.append(ValidationError(
                "Password must be at least 8 characters long.", code="password_too_short"))
        if not re.search(r"[A-Z]", password):
            errors.append(ValidationError(
                "Password must contain an uppercase letter.", code="password_no_upper"))
        if not re.search(r"[a-z]", password):
            errors.append(ValidationError(
                "Password must contain a lowercase letter.", code="password_no_lower"))
        if not re.search(r"[0-9]", password):
            errors.append(ValidationError(
                "Password must contain a digit.", code="password_no_digit"))
        if errors:
            raise ValidationError(errors)

    def get_help_text(self):
        return "Use at least 8 characters, including an uppercase letter, a lowercase letter and a digit."
