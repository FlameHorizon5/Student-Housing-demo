const form = document.getElementById("new-password-form");

// First login: the student has to set a password before going anywhere, so no Cancel.
if (localStorage.getItem("mustChangePassword")) {
    document.getElementById("cancel-link").hidden = true;
}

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
        localStorage.removeItem("mustChangePassword");
        location.href = "my_space.html";
    }
    else {
        alert("Saving the password failed, try again.");
    }
});
