from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        USER = "user", "User"
        ADMIN = "admin", "Administrator"

    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.USER,
    )

    # Profile fields
    bio = models.TextField(blank=True)

    preferred_course = models.CharField(
        max_length=20,
        blank=True,
        choices=[
            ("Breakfast", "Breakfast"),
            ("Appetizer", "Appetizer"),
            ("Main Course", "Main Course"),
            ("Dessert", "Dessert"),
            ("Drink", "Drink"),
        ],
    )

    email_updates = models.BooleanField(default=True)

    def __str__(self):
        return self.username