from django import forms
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.core.validators import MinLengthValidator, RegexValidator

from .models import User

USERNAME_PATTERN = r"^[A-Za-z0-9_]+$"
PASSWORD_PATTERN = r"(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"


class SignUpForm(UserCreationForm):
    username = forms.CharField(
        label="Username",
        max_length=20,
        validators=[
            MinLengthValidator(3),
            RegexValidator(
                USERNAME_PATTERN,
                "Use letters, digits and underscores only.",
            ),
        ],
        widget=forms.TextInput(attrs={
            "placeholder": "Choose a username",
            "minlength": "3",
            "pattern": "[A-Za-z0-9_]+",
            "title": "Use letters, digits and underscores only.",
            "autocomplete": "username",
        }),
    )
    email = forms.EmailField(
        label="Email Address",
        max_length=254,
        widget=forms.EmailInput(attrs={
            "placeholder": "Enter your email",
            "autocomplete": "email",
        }),
    )
    role = forms.ChoiceField(
        label="Account Role",
        choices=[("", "Select your role")] + User.Role.choices,
    )

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "email")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["password1"].label = "Password"
        self.fields["password1"].help_text = ""
        self.fields["password1"].widget.attrs.update({
            "placeholder": "Create a password",
            "minlength": "8",
            "pattern": PASSWORD_PATTERN,
            "title": "Use at least 8 characters, including uppercase, lowercase and a number.",
        })
        self.fields["password2"].label = "Confirm Password"
        self.fields["password2"].help_text = ""
        self.fields["password2"].widget.attrs.update({
            "placeholder": "Confirm your password",
        })

    def clean_username(self):
        username = self.cleaned_data["username"]
        if User.objects.filter(username__iexact=username).exists():
            raise forms.ValidationError(
                "This username is already taken.", code="duplicate_username")
        return username

    def clean_email(self):
        email = self.cleaned_data["email"]
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError(
                "An account with this email already exists.", code="duplicate_email")
        return email

    def save(self, commit=True):
        user = super().save(commit=False)
        # The view decides these values, never the posted data.
        user.role = self.cleaned_data["role"]
        user.is_staff = False
        user.is_superuser = False
        if commit:
            user.save()
        return user


class LoginForm(AuthenticationForm):
    remember_me = forms.BooleanField(
        label="Remember me",
        required=False,
    )

    error_messages = {
        **AuthenticationForm.error_messages,
        "invalid_login": "Invalid username or password.",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["username"].widget.attrs.update({
            "placeholder": "Enter your username",
            "autocomplete": "username",
        })
        self.fields["password"].widget.attrs.update({
            "placeholder": "Enter your password",
        })

class ProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "username",
            "email",
            "bio",
            "preferred_course",
            "email_updates",
        ]

        widgets = {
            "first_name": forms.TextInput(attrs={"placeholder": "First Name"}),
            "last_name": forms.TextInput(attrs={"placeholder": "Last Name"}),
            "username": forms.TextInput(attrs={"placeholder": "Username"}),
            "email": forms.EmailInput(attrs={"placeholder": "Email Address"}),
            "bio": forms.Textarea(attrs={
                "rows": 4,
                "placeholder": "Tell us about your cooking interests...",
            }),
        }

    def clean_username(self):
        username = self.cleaned_data["username"]

        if User.objects.filter(
            username__iexact=username
        ).exclude(pk=self.instance.pk).exists():
            raise forms.ValidationError("This username is already taken.")

        return username

    def clean_email(self):
        email = self.cleaned_data["email"]

        if User.objects.filter(
            email__iexact=email
        ).exclude(pk=self.instance.pk).exists():
            raise forms.ValidationError("This email is already registered.")

        return email
