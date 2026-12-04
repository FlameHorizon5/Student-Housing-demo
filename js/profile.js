function ageFrom(dateOfBirth) {
    if (!dateOfBirth) {
        return "-";
    }
    const birth = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) {
        age--;
    }
    return age;
}

async function showProfile() {
    const me = await GetMe();
    const rooms = await GetAllRoom();
    const myRoom = rooms.find(r => r.studentId === me.id);

    document.getElementById("profile-avatar").textContent = me.firstName[0] + me.lastName[0];
    document.getElementById("profile-name").textContent = `${me.firstName} ${me.lastName}`;
    document.getElementById("profile-email").textContent = me.email;
    document.getElementById("profile-first-name").textContent = me.firstName;
    document.getElementById("profile-last-name").textContent = me.lastName;
    document.getElementById("profile-age").textContent = ageFrom(me.dateOfBirth);
    document.getElementById("profile-house").textContent = myRoom ? `House ${myRoom.houseId}` : "-";
    document.getElementById("profile-room").textContent = myRoom ? myRoom.roomnumber : "-";
}

document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
});

showProfile();
