/* JavaScript-only validation helpers shared by forms. */
const FullTankValidation = (() => {
    function isUsernameAvailable(username) {
        const value = String(username || "").trim().toLowerCase();
        return !FullTankStorage.getUsers().some(user =>
            String(user.username || "").trim().toLowerCase() === value
        );
    }

    function isEmailAvailable(email) {
        const value = String(email || "").trim().toLowerCase();
        return !FullTankStorage.getUsers().some(user =>
            String(user.email || "").trim().toLowerCase() === value
        );
    }

    function passwordsMatch(password, confirmPassword) {
        return password === confirmPassword;
    }

    return { isUsernameAvailable, isEmailAvailable, passwordsMatch };
})();
