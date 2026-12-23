from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.test import TestCase
from django.urls import reverse

from .models import User

GOOD = {
    "username": "sara_1",
    "email": "sara@example.com",
    "password1": "Tomato123",
    "password2": "Tomato123",
    "role": "user",
}


class SignUpTests(TestCase):
    def post(self, **changes):
        return self.client.post(reverse("signup"), {**GOOD, **changes})

    def test_valid_signup_saves_user_and_redirects_to_login(self):
        response = self.post()
        self.assertRedirects(response, reverse("login"), fetch_redirect_response=False)
        user = User.objects.get(username="sara_1")
        self.assertEqual(user.role, "user")
        self.assertNotEqual(user.password, "Tomato123")  # hashed
        self.assertFalse(user.is_staff or user.is_superuser)

    def test_admin_role_is_allowed_but_never_staff(self):
        self.post(role="admin", is_staff="on", is_superuser="on")
        user = User.objects.get(username="sara_1")
        self.assertEqual(user.role, "admin")
        self.assertFalse(user.is_staff or user.is_superuser)

    def test_bad_inputs_are_rejected_and_nothing_is_saved(self):
        bad = [
            {"username": "ab"},
            {"username": "a" * 21},
            {"username": "bad name!"},
            {"email": "not-an-email"},
            {"email": ""},
            {"password1": "short1A", "password2": "short1A"},
            {"password1": "alllowercase1", "password2": "alllowercase1"},
            {"password1": "ALLUPPERCASE1", "password2": "ALLUPPERCASE1"},
            {"password1": "NoDigitsHere", "password2": "NoDigitsHere"},
            {"password2": "Different123"},
            {"role": ""},
            {"role": "superuser"},
        ]
        for changes in bad:
            with self.subTest(changes=changes):
                response = self.post(**changes)
                self.assertEqual(response.status_code, 200)
                self.assertFalse(User.objects.exists())

    def test_duplicate_username_and_email_ignore_case(self):
        self.post()
        response = self.post(username="SARA_1", email="x@example.com")
        self.assertContains(response, "already taken")
        response = self.post(username="other", email="SARA@EXAMPLE.COM")
        self.assertContains(response, "already exists")
        self.assertEqual(User.objects.count(), 1)

    def test_typed_values_are_kept_after_an_error(self):
        response = self.post(password2="Different123")
        self.assertContains(response, 'value="sara_1"')

    def test_logged_in_user_is_redirected_away(self):
        User.objects.create_user("u1", "u1@example.com", "Tomato123")
        self.client.login(username="u1", password="Tomato123")
        for name in ("signup", "login"):
            response = self.client.get(reverse(name))
            self.assertEqual(response.status_code, 302)


class LoginLogoutTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("u1", "u1@example.com", "Tomato123", role="user")
        self.admin = User.objects.create_user("a1", "a1@example.com", "Tomato123", role="admin")

    def test_redirect_by_role(self):
        r = self.client.post(reverse("login"), {"username": "u1", "password": "Tomato123"})
        self.assertRedirects(r, reverse("recipe_list"), fetch_redirect_response=False)
        self.client.post(reverse("logout"))
        r = self.client.post(reverse("login"), {"username": "a1", "password": "Tomato123"})
        self.assertRedirects(r, reverse("manage_recipes"), fetch_redirect_response=False)

    def test_wrong_username_and_wrong_password_give_the_same_message(self):
        wrong_user = self.client.post(reverse("login"), {"username": "nobody", "password": "Tomato123"})
        wrong_pass = self.client.post(reverse("login"), {"username": "u1", "password": "Wrong12345"})
        self.assertContains(wrong_user, "Invalid username or password.")
        self.assertContains(wrong_pass, "Invalid username or password.")

    def test_logout_needs_post(self):
        self.client.login(username="u1", password="Tomato123")
        self.assertEqual(self.client.get(reverse("logout")).status_code, 405)
        self.assertIn("_auth_user_id", self.client.session)
        response = self.client.post(reverse("logout"))
        self.assertRedirects(response, reverse("login"), fetch_redirect_response=False)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_wrong_role_gets_403_and_guest_goes_to_login(self):
        guest = self.client.get(reverse("manage_recipes"))
        self.assertEqual(guest.status_code, 302)
        self.client.login(username="u1", password="Tomato123")
        self.assertEqual(self.client.get(reverse("manage_recipes")).status_code, 403)


class AvailabilityEndpointTests(TestCase):
    def setUp(self):
        User.objects.create_user("Sara_1", "Sara@Example.com", "Tomato123")

    def test_username_and_email_checks(self):
        r = self.client.get(reverse("check_username"), {"username": "sara_1"})
        self.assertEqual(r.json(), {"taken": True})
        r = self.client.get(reverse("check_username"), {"username": "free_name"})
        self.assertEqual(r.json(), {"taken": False})
        r = self.client.get(reverse("check_email"), {"email": "SARA@example.com"})
        self.assertEqual(r.json(), {"taken": True})
        r = self.client.get(reverse("check_email"), {"email": "new@example.com"})
        self.assertEqual(r.json(), {"taken": False})

    def test_empty_value_is_not_taken(self):
        self.assertEqual(self.client.get(reverse("check_username")).json(), {"taken": False})


class StrongPasswordValidatorTests(TestCase):
    def test_rules(self):
        for password in ("Tomato123", "Zebra4567x"):
            validate_password(password)
        for password in ("Short1A", "nouppercase1", "NOLOWERCASE1", "NoDigitsHere"):
            with self.subTest(password=password):
                with self.assertRaises(ValidationError):
                    validate_password(password)
