const houseId = Number(new URLSearchParams(location.search).get("id"));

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

async function showHouse() {
    const houses = await GetAllHouse();
    const locations = await GetAllLocation();
    const rooms = await GetAllRoom();
    const students = await GetAllStudent();

    const house = houses.find(h => h.id === houseId);
    const place = locations.find(l => l.id === house.locationId);

    document.getElementById("breadcrumb-house").textContent = `House ${house.id}`;
    document.getElementById("house-title").textContent = `House ${house.id}`;
    document.getElementById("house-address").textContent = place ? `${place.street} ${place.houseNumber}, ${place.city}` : "";

    const houseRooms = rooms
        .filter(r => r.houseId === house.id)
        .sort((a, b) => a.roomnumber - b.roomnumber);

    // People
    const table = document.getElementById("house-people-table");
    table.innerHTML = "";
    for (const room of houseRooms.filter(r => r.studentId !== null)) {
        const student = students.find(s => s.id === room.studentId);
        if (!student) {
            continue;
        }
        table.innerHTML += `
            <tr>
                <td><b>${student.firstName}</b></td>
                <td>${student.lastName}</td>
                <td class="num">${ageFrom(student.dateOfBirth)}</td>
                <td class="num">€ ${house.pricePerRoom}</td>
                <td class="num">${room.roomnumber}</td>
            </tr>`;
    }
    if (table.innerHTML === "") {
        table.innerHTML = '<tr><td colspan="5" class="hint">Nobody lives here yet.</td></tr>';
    }

    // Free rooms: the form only shows when there is a room to put a student in
    const freeRooms = houseRooms.filter(r => r.available);
    const select = document.getElementById("student-room");
    select.innerHTML = freeRooms.map(r => `<option value="${r.id}">Room ${r.roomnumber}</option>`).join("");
    document.getElementById("add-student-form").hidden = freeRooms.length === 0;
    document.getElementById("no-free-rooms").hidden = freeRooms.length > 0;
}

document.getElementById("add-student-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.getElementById("add-student-error");
    const done = document.getElementById("add-student-done");
    error.hidden = true;
    done.hidden = true;

    const email = document.getElementById("student-email").value;
    const result = await CreateStudent({
        roomId: Number(document.getElementById("student-room").value),
        firstName: document.getElementById("student-first-name").value,
        lastName: document.getElementById("student-last-name").value,
        email: email,
        phoneNumber: document.getElementById("student-phone").value,
        dateOfBirth: document.getElementById("student-birth").value,
        nationality: document.getElementById("student-nationality").value
    });

    if (!result) {
        error.hidden = false;
        return;
    }

    done.textContent = result.emailSent
        ? `Account created. The temporary password was sent to ${email}.`
        : `Account created, but the email to ${email} could not be sent. The password is in Created-Students.csv.`;
    done.hidden = false;
    event.target.reset();
    await showHouse();
});

// crumb "Houses" button -> back to the houses list
document.querySelectorAll(".crumb [data-back]").forEach((b) => {
    b.addEventListener("click", () => { location.href = b.dataset.back; });
});

showHouse();
