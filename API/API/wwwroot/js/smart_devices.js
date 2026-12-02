async function showLights() {
    const lights = await GetAllLights();

    const list = document.getElementById("common-lights");
    list.innerHTML = "";   
    
    if(lights.length !== 0){
        const card = document.getElementById("common-lights-card");
        card.hidden = false;

        for (const light of lights) {  
    
            list.innerHTML += `
                <li class="list__item">
                    <label for="${light.id}">${light.metadata.name}</label>
                    <span class="switch"><input type="checkbox" id="${light.id}" role="switch" ${light.on.on ? "checked" : ""} data-id="${light.id}"><span class="switch__track"></span></span>
                </li>`;
        }
    }


}

const lightList = document.getElementById("common-lights");
lightList.addEventListener("change", async (event) => {
    const newStatus = event.target.checked;
    const id = event.target.dataset.id;

    const result = await SwitchLight(id, newStatus);
    if(result){
        return;
    }
    else{
        alert("Failed to switch light");
        event.target.checked = !newStatus;
    }
});

showLights();
