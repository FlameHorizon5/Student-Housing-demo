async function showMySpace() {
    const me = await GetMe();
    const assignments = await GetAllAssignment();
    const chores = await GetAllChore();

    document.getElementById("welcome-name").textContent = `, ${me.firstName}`;

    const myTodo = assignments.filter(a => a.studentId === me.id && !a.done);

    const list = document.getElementById("todo-list");
    list.innerHTML = "";

    if (myTodo.length === 0) {
        list.innerHTML = `<li class="list__item"><div class="list__main"><div class="list__title">Nothing to do</div></div></li>`;
    }

    for (const assignment of myTodo) {
        const chore = chores.find(c => c.id === assignment.choreId);

        list.innerHTML += `
            <li class="list__item">
                <div class="list__main">
                    <div class="list__title">${chore.name} <span class="pts">+${chore.point}</span></div>
                    <div class="list__meta">${chore.description}</div>
                </div>
                <button class="btn btn--sm" type="button" data-id="${assignment.id}">Done</button>
            </li>`;
    }
}

const todoList = document.getElementById("todo-list");
todoList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) {
        return;
    }

    const assignments = await GetAllAssignment();
    const assignment = assignments.find(a => a.id === Number(button.dataset.id));

    const saved = await UpdateAssignment({
        id: assignment.id,
        choreId: assignment.choreId,
        studentId: assignment.studentId,
        done: true,
    });

    if (saved) {
        showMySpace();
    }
    else {
        alert("Saving failed, try again.");
    }
});

showMySpace();
