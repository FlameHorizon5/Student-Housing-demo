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
    const me = await GetMe();
    const rooms = await GetAllRoom();
    const students = await GetAllStudent();
    const assignments = await GetAllAssignment();

    const table = document.getElementById("people-table");
    table.innerHTML = "";

    const myRoom = rooms.find(r => r.studentId === me.id);
    if (!myRoom) {
        return;
    }

    document.getElementById("house-address").textContent = `House ${myRoom.houseId}: the people you live with.`;

    const houseRooms = rooms.filter(r => r.houseId === myRoom.houseId && r.studentId !== null);

    for (const room of houseRooms) {
        const student = students.find(s => s.id === room.studentId);
        if (!student) {
            continue;
        }
        const todo = assignments.filter(a => a.studentId === student.id && !a.done).length;

        // streak and points are not in the API yet
        table.innerHTML += `
            <tr>
                <td><i class="who" aria-hidden="true"></i>${student.firstName}</td>
                <td>${student.lastName}</td>
                <td>${ageFrom(student.dateOfBirth)}</td>
                <td>-</td>
                <td>-</td>
                <td>${todo}</td>
                <td>${room.roomnumber ?? "-"}</td>
            </tr>`;
    }
}

showHouse();
