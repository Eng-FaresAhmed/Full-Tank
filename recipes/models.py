from django.conf import settings
from django.core.validators import MinLengthValidator
from django.db import models
from django.db.models.functions import Lower


class Recipe(models.Model):
    class Course(models.TextChoices):
        BREAKFAST = "Breakfast", "Breakfast"
        APPETIZER = "Appetizer", "Appetizer"
        MAIN_COURSE = "Main Course", "Main Course"
        DESSERT = "Dessert", "Dessert"
        DRINK = "Drink", "Drink"

    name = models.CharField(
        max_length=60,
        validators=[MinLengthValidator(3)],
    )
    course = models.CharField(max_length=20, choices=Course.choices)
    description = models.TextField(validators=[MinLengthValidator(20)])
    image_url = models.URLField(
    blank=True,
    null=True,
)
    instructions = models.TextField(validators=[MinLengthValidator(20)])
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recipes",
    )

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                Lower("name"),
                name="unique_recipe_name_ci",
                violation_error_message="A recipe with this name already exists.",
            )
        ]

    def __str__(self):
        return self.name


class Ingredient(models.Model):
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.CASCADE,
        related_name="ingredients",
    )
    name = models.CharField(
        max_length=40,
        validators=[MinLengthValidator(2)],
    )
    quantity = models.CharField(max_length=30)

    def __str__(self):
        return f"{self.name} ({self.quantity})"


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.CASCADE,
        related_name="favorites",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "recipe"],
                name="unique_favorite_per_user_recipe",
            )
        ]

    def __str__(self):
        return f"{self.user} - {self.recipe}"