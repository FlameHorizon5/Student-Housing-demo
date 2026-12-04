async function showLights() {
    const lights = await GetAllLights();

    const list = document.getElementById("common-lights");
    list.innerHTML = "";

    if (lights.length !== 0) {
        const card = document.getElementById("common-lights-card");
        card.hidden = false;

        for (const light of lights) {
            list.innerHTML += `
                <div class="row"><b><i class="lc-dot" aria-hidden="true"></i>${light.metadata.name}</b><span class="sw${light.on.on ? " on" : ""}"><input type="checkbox" id="${light.id}" role="switch" ${light.on.on ? "checked" : ""} data-id="${light.id}"></span></div>`;
        }
    }
}

const lightList = document.getElementById("common-lights");
lightList.addEventListener("change", async (event) => {

    const newStatus = event.target.checked;
    const id = event.target.dataset.id;

    // keep the switch track in sync with the checkbox
    event.target.closest(".sw").classList.toggle("on", event.target.checked);

    const result = await SwitchLight(id, newStatus);
    if (result) {

        return;
    }
    else {
        alert("Failed to switch light");
        event.target.checked = !newStatus;
        event.target.closest(".sw").classList.toggle("on", event.target.checked);
    }
});

showLights();

async function showTemperatures() {

    const temperatures = await GetAllTemperatures();

    const list = document.getElementById("common-temperature");
    list.innerHTML = "";

    if (temperatures.length !== 0) {
        const card = document.getElementById("common-temperature-card");
        card.hidden = false;

        for (const temperature of temperatures) {
            let temp = temperature.temperature;
            temp = temp.toFixed(1);

            list.innerHTML += `
                <div class="row"><b>${temperature.name}</b><strong>${temp}°C</strong></div>`;
        }
    }
}

showTemperatures();

function showResponse(text) {
    const message = document.getElementById("response-message");
    message.querySelector(".b-t").textContent = text;
    message.hidden = false;
}

const params = new URLSearchParams(location.search);
const hue = params.get("hue");
if (hue === "denied") {
    showResponse(`Connection denied.`);
}
else if (hue === "connected") {
    showResponse(`Connected.`);
}
else if (hue === "error") {
    showResponse(`Error in connection.`);
}
