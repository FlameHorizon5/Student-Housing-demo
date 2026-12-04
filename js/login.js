// Demo account for the self-contained demo (no backend needed):
// the "Use the demo account" button logs straight in with a fake token;
// Apis.js then answers every API call from its in-memory demo data.
const DEMO_EMAIL = "demo@housemates.nl";

function demoLogin() {
    localStorage.setItem("token", "demo-token");
    localStorage.setItem("role", "Student");
    localStorage.removeItem("mustChangePassword");
    location.href = "my_space.html";
}

const demoButton = document.getElementById("demo-login");
if (demoButton) {
    demoButton.addEventListener("click", () => {
        document.getElementById("user").value = DEMO_EMAIL;
        document.getElementById("login-error").hidden = true;
        demoLogin();
    });
}

const form = document.getElementById("login-form");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("user").value;
    const password = document.getElementById("password").value;

    const result = await Login(email, password);

    if (!result) {
        // no backend reachable (static demo / GitHub Pages): the demo account still works
        if (email === DEMO_EMAIL) {
            demoLogin();
            return;
        }
        document.getElementById("login-error").hidden = false;
        return;
    }

    localStorage.setItem("token", result.token);
    localStorage.setItem("role", result.role);

    if (result.role === "Owner") {
        location.href = "admin.html";
    }
    else if (result.mustChangePassword) {
        // first login with the emailed temporary password
        localStorage.setItem("mustChangePassword", "true");
        location.href = "new_password.html";
    }
    else {
        localStorage.removeItem("mustChangePassword");
        location.href = "my_space.html";
    }
});
