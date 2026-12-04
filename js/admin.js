async function showHouses() {
    const houses = await GetAllHouse();
    const locations = await GetAllLocation();
    const rooms = await GetAllRoom();

    const table = document.getElementById("houses-table");
    table.innerHTML = "";

    if (houses.length === 0) {
        table.innerHTML = '<tr><td colspan="6" class="hint">No houses yet.</td></tr>';
        return;
    }

    for (const house of houses) {
        const location = locations.find(l => l.id === house.locationId);
        const houseRooms = rooms.filter(r => r.houseId === house.id);
        const tenants = houseRooms.filter(r => r.studentId !== null).length;
        const free = houseRooms.filter(r => r.available).length;

        table.innerHTML += `
            <tr class="click" data-id="${house.id}">
                <td><b>House ${house.id}</b></td>
                <td>${location ? location.city : "-"}</td>
                <td class="num">${tenants}</td>
                <td class="num">${free}</td>
                <td class="num">—</td>
                <td class="chev">›</td>
            </tr>`;
    }
}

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

    done.innerHTML = `House added. <a class="link" href="house_detail.html?id=${result.id}">Open House ${result.id}</a> to add students.`;
    done.hidden = false;
    event.target.reset();
    await showHouses();
});

// Clicking a house row opens its detail page (rows carry data-id -> house_detail.html?id=..)
document.getElementById("houses-table").addEventListener("click", (event) => {
    const tr = event.target.closest("tr.click");
    if (tr && tr.dataset.id) {
        location.href = "house_detail.html?id=" + tr.dataset.id;
    }
});

showHouses();
