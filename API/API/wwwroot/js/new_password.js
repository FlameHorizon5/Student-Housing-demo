const form = document.getElementById("new-password-form");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;
    const error = document.getElementById("password-error");

    if (password !== confirmPassword) {
        error.hidden = false;
        return;
    }

    const saved = await ChangePassword(password);

    if (saved) {
        location.href = "my_space.html";
    }
    else {
        alert("Saving the password failed, try again.");
    }
});
