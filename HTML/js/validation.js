const FullTankValidation = (() => {
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function validateSignup({ name, email, password }) {
    const errors = {};
    if (!name || String(name).trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }
    if (!isValidEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password || String(password).length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    return { valid: Object.keys(errors).length === 0, errors };
  }

  function validateLogin({ email, password }) {
    const errors = {};
    if (!isValidEmail(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password) {
      errors.password = "Please enter your password.";
    }
    return { valid: Object.keys(errors).length === 0, errors };
  }

  function validateRecipe({ title, ingredients, steps }) {
    const errors = {};
    if (!title || String(title).trim().length < 2) {
      errors.title = "Recipe title is required.";
    }
    if (!ingredients || String(ingredients).trim().length < 3) {
      errors.ingredients = "Ingredients are required.";
    }
    if (!steps || String(steps).trim().length < 5) {
      errors.steps = "Preparation steps are required.";
    }
    return { valid: Object.keys(errors).length === 0, errors };
  }

  return {
    isValidEmail,
    validateSignup,
    validateLogin,
    validateRecipe
  };
})();