//THIS IS A DRAFT - not working yet
async function showChores() {
    const lights = await GetAllLights();

    //console.log(chores);
    const list = document.getElementById("lights-title");
    list.innerHTML = "";                       

    for (const light of lights) {  

        list.innerHTML += `
            <li class="list__item">
                <label for="${light}">Something</label>
                <span class="switch"><input type="checkbox" id="${light}" role="switch" checked><span class="switch__track"></span></span>
            </li>`;
    }

}
