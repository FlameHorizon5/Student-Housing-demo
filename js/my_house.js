// House League colours for the little avatar square next to each name
const houseColors = ["var(--yellow)", "var(--purple)", "var(--ink)", "var(--lilac)"];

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

    let rank = 0;
    for (const room of houseRooms) {

        const student = students.find(s => s.id === room.studentId);
        if (!student) {

            continue;

        }
        const todo = assignments.filter(a => a.studentId === student.id && !a.done).length;

        rank++;
        const color = houseColors[(rank - 1) % houseColors.length];

        // streak and points are not in the API yet
        table.innerHTML += `
            <tr${student.id === me.id ? ' class="me"' : ""}>
                <td class="rk">${rank}</td>
                <td><span class="who"><i style="background:${color};outline:1px solid var(--bd)" aria-hidden="true"></i><b>${student.firstName}</b></span></td>
                <td>${student.lastName}</td>
                <td class="num">${ageFrom(student.dateOfBirth)}</td>
                <td class="num">-</td>
                <td><span class="pts">-</span></td>
                <td>${todo > 0 ? `<span class="chip wait">${todo}</span>` : `<span class="chip done">0</span>`}</td>
                <td class="num">${room.roomnumber ?? "-"}</td>
            </tr>`;
    }
}

showHouse();
