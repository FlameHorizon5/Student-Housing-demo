async function showHouses() {
    const houses = await GetAllHouse();
    const locations = await GetAllLocation();
    const rooms = await GetAllRoom();

    const table = document.getElementById("houses-table");
    table.innerHTML = "";

    if (houses.length === 0) {
        table.innerHTML = `<tr><td colspan="4" class="empty">No houses yet.</td></tr>`;
        return;
    }

    for (const house of houses) {
        const location = locations.find(l => l.id === house.locationId);
        const houseRooms = rooms.filter(r => r.houseId === house.id);
        const tenants = houseRooms.filter(r => r.studentId !== null).length;
        const free = houseRooms.filter(r => r.available).length;

        table.innerHTML += `
            <tr>
                <td><a class="row-link" href="house_detail.html?id=${house.id}">House ${house.id}</a></td>
                <td>${location ? location.city : "-"}</td>
                <td>${tenants}</td>
                <td>${free}</td>
            </tr>`;
    }
}

const dialog = document.getElementById("add-house-dialog");

document.getElementById("add-house-open").addEventListener("click", () => {
    document.getElementById("add-house-error").hidden = true;
    dialog.showModal();
});

document.getElementById("add-house-cancel").addEventListener("click", () => {
    dialog.close();
});

// clicking the dark area around the box closes it
dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
});

document.getElementById("add-house-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.getElementById("add-house-error");
    const done = document.getElementById("add-house-done");
    error.hidden = true;
    done.hidden = true;

    const postcode = document.getElementById("house-postcode").value;
    const result = await AddHouse({
        city: document.getElementById("house-city").value,
        street: document.getElementById("house-street").value,
        houseNumber: Number(document.getElementById("house-number").value),
        postCode: postcode === "" ? null : Number(postcode),
        totalSquareMeter: Number(document.getElementById("house-size").value),
        pricePerRoom: Number(document.getElementById("house-price").value),
        rooms: Number(document.getElementById("house-rooms").value)
    });

    if (!result) {
        error.hidden = false;
        return;
    }

    done.innerHTML = `House added. <a href="house_detail.html?id=${result.id}">Open House ${result.id}</a> to add students.`;
    done.hidden = false;
    event.target.reset();
    dialog.close();
    await showHouses();
});

showHouses();
