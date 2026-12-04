async function showOwnerProfile() {
    const me = await GetOwnerMe();

    document.getElementById("profile-avatar").textContent = me.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();
    document.getElementById("profile-name").textContent = me.name;
    document.getElementById("profile-email").textContent = me.email;
    document.getElementById("profile-full-name").textContent = me.name;
    document.getElementById("profile-email-detail").textContent = me.email;
}

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
});

showOwnerProfile();
