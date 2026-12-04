const form = document.getElementById("register-form");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const token = await RegisterOwner(name, email, password);

    if (!token) {
        document.getElementById("register-error").hidden = false;
        return;
    }

    localStorage.setItem("token", token);
    localStorage.setItem("role", "Owner");

    location.href = "admin.html";
});
