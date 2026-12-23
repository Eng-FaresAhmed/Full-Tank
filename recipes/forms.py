from django import forms
from django.core.exceptions import ValidationError
from django.forms import inlineformset_factory, BaseInlineFormSet

from .models import Recipe, Ingredient


class RecipeForm(forms.ModelForm):

    class Meta:
        model = Recipe
        fields = [
            "name",
            "course",
            "description",
            "instructions",
            "image_url",
        ]

        widgets = {
            "name": forms.TextInput(attrs={
                "placeholder": "Enter recipe name",
                "required": True,
                "minlength": 3,
                "maxlength": 60,
            }),

            "course": forms.Select(attrs={
                "required": True,
            }),

            "description": forms.Textarea(attrs={
                "placeholder": "Describe your recipe",
                "rows": 3,
                "required": True,
            }),

            "instructions": forms.Textarea(attrs={
                "placeholder": "Write recipe instructions",
                "rows": 5,
                "required": True,
            }),

            "image_url": forms.URLInput(attrs={
                "placeholder": "Paste recipe image URL",
            }),
        }


class IngredientForm(forms.ModelForm):

    class Meta:
        model = Ingredient
        fields = ["name", "quantity"]

        widgets = {
            "name": forms.TextInput(attrs={
                "placeholder": "Ingredient name",
                "required": True,
                "minlength": 2,
                "maxlength": 40,
            }),

            "quantity": forms.TextInput(attrs={
                "placeholder": "e.g. 2 cups",
                "required": True,
                "maxlength": 30,
            }),
        }


class BaseIngredientFormSet(BaseInlineFormSet):

    def clean(self):
        super().clean()

        if any(self.errors):
            return

        ingredient_names = []

        for form in self.forms:

            if not form.cleaned_data:
                continue

            if form.cleaned_data.get("DELETE", False):
                continue

            name = form.cleaned_data.get("name")

            if name:
                normalized_name = name.strip().casefold()

                if normalized_name in ingredient_names:
                    raise ValidationError(
                        "You cannot add the same ingredient more than once."
                    )

                ingredient_names.append(normalized_name)


IngredientFormSet = inlineformset_factory(
    Recipe,
    Ingredient,
    form=IngredientForm,
    formset=BaseIngredientFormSet,
    extra=1,
    min_num=1,
    validate_min=True,
    can_delete=True,
)


class RecipeSearchForm(forms.Form):
    name = forms.CharField(
        required=False,
        max_length=60,
        label="Recipe name",
        widget=forms.TextInput(attrs={
            "placeholder": "Search by recipe name",
        }),
    )

    ingredient = forms.CharField(
        required=False,
        max_length=40,
        label="Ingredient",
        widget=forms.TextInput(attrs={
            "placeholder": "Search by ingredient",
        }),
    )

    course = forms.ChoiceField(
        required=False,
        label="Course",
        choices=[("", "All courses"), *Recipe.Course.choices],
    )