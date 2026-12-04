// Prefix relative API URLs with HM_API_BASE when set (GitHub Pages hosting).
function apiUrl(url) {
    const base = (window.HM_API_BASE || "").replace(/\/$/, "");
    return base && url.startsWith("/") ? base + url : url;
}


// ---------------------------------------------------------------------------
// DEMO MODE - self-contained demo, no backend needed (like the lo2 HTML mockup).
// The login page's "Use the demo account" button stores token "demo-token";
// then every API call below is answered from the in-memory DEMO_DB instead of
// the .NET API, so the whole UI works offline / on GitHub Pages.
const DEMO_TOKEN = "demo-token";
function isDemo() {
    try { return localStorage.getItem("token") === DEMO_TOKEN; } catch (e) { return false; }
}

const DEMO_DB = {
    me: { id: 1, firstName: "Sam", lastName: "Visser", email: "demo@housemates.nl", dateOfBirth: "2004-05-12", nationality: "Dutch", phoneNumber: "0612345678", startDate: "2026-09-01", endDate: "2027-06-30" },
    owner: { id: 1, name: "Demo Owner", email: "owner@housemates.nl" },
    students: [
        { id: 1, firstName: "Sam", lastName: "Visser", email: "demo@housemates.nl", dateOfBirth: "2004-05-12", nationality: "Dutch", phoneNumber: "0612345678" },
        { id: 2, firstName: "Noor", lastName: "Bakker", email: "noor@housemates.nl", dateOfBirth: "2003-02-20", nationality: "Dutch", phoneNumber: "0600000002" },
        { id: 3, firstName: "Jesse", lastName: "Janssen", email: "jesse@housemates.nl", dateOfBirth: "2002-11-03", nationality: "Dutch", phoneNumber: "0600000003" },
        { id: 4, firstName: "Mila", lastName: "de Wit", email: "mila@housemates.nl", dateOfBirth: "2005-07-28", nationality: "Dutch", phoneNumber: "0600000004" }
    ],
    chores: [
        { id: 1, name: "Take out the trash", description: "Kitchen and bathroom bins, every Thursday.", howOften: 7, point: 10, studentId: 2, createdAt: "2026-11-18" },
        { id: 2, name: "Clean the kitchen", description: "Counters, stove and sink after dinner.", howOften: 1, point: 20, studentId: 1, createdAt: "2026-11-10" },
        { id: 3, name: "Vacuum the hallway", description: "Hallway and living room floor.", howOften: 14, point: 15, studentId: 3, createdAt: "2026-11-05" },
        { id: 4, name: "Water the plants", description: "Living room and kitchen window sill.", howOften: 3, point: 10, studentId: 4, createdAt: "2026-11-25" }
    ],
    assignments: [
        { id: 1, choreId: 1, studentId: 1, done: false },
        { id: 2, choreId: 2, studentId: 1, done: false },
        { id: 3, choreId: 3, studentId: 2, done: true },
        { id: 4, choreId: 4, studentId: 3, done: false }
    ],
    houses: [ { id: 1, locationId: 1, roomsAvailable: 0, totalSquareMeter: 86, pricePerRoom: 520 } ],
    locations: [ { id: 1, county: "Netherlands", city: "Eindhoven", street: "Strijp", postCode: 5622, houseNumber: 12 } ],
    rooms: [
        { id: 1, houseId: 1, roomnumber: 1, available: false, squareMeter: 16, price: 545, studentId: 3 },
        { id: 2, houseId: 1, roomnumber: 2, available: false, squareMeter: 18, price: 520, studentId: 1 },
        { id: 3, houseId: 1, roomnumber: 3, available: false, squareMeter: 14, price: 580, studentId: 2 },
        { id: 4, houseId: 1, roomnumber: 4, available: false, squareMeter: 15, price: 495, studentId: 4 }
    ],
    scores: [ { id: 1, amount: 240, studentId: 1 } ],
    lights: [
        { id: "room2", metadata: { name: "Ceiling light" }, on: { on: true } },
        { id: "desk2", metadata: { name: "Desk lamp" }, on: { on: false } },
        { id: "living", metadata: { name: "Living room" }, on: { on: true } },
        { id: "kitchen", metadata: { name: "Kitchen" }, on: { on: false } },
        { id: "hall", metadata: { name: "Hallway" }, on: { on: true } }
    ],
    temperatures: [ { name: "Living room", temperature: 20.4 }, { name: "Kitchen", temperature: 19.8 } ]
};

function demoRespond(url, options) {
    const method = (options && options.method) || "GET";
    const seg = url.split("?")[0].split("/").filter(Boolean);
    const body = options && options.body ? JSON.parse(options.body) : null;
    const res = (payload, ok = true) => ({
        ok: ok, status: ok ? 200 : 400,
        json: async () => payload,
        text: async () => typeof payload === "string" ? payload : JSON.stringify(payload)
    });
    const coll = seg[0];
    if (coll === "Light") {
        if (seg[1] && method === "PUT") {
            const l = DEMO_DB.lights.find(x => x.id === seg[1]);
            if (l) l.on.on = !!body;
            return res(null);
        }
        return res({ data: DEMO_DB.lights });
    }
    if (coll === "Temperature") return res(DEMO_DB.temperatures);
    if (coll === "Student" && seg[1] === "me") return res(DEMO_DB.me);
    if (coll === "Student" && seg[1] === "password") return res(null);
    if (coll === "Owner" && seg[1] === "me") return res(DEMO_DB.owner);
    if (coll === "Student" && method === "POST") {
        const s = Object.assign({ id: DEMO_DB.students.length + 1 }, body);
        DEMO_DB.students.push(s);
        return res({ emailSent: false });
    }
    if (coll === "House" && seg[1] === "new") {
        const id = DEMO_DB.houses.length + 1;
        DEMO_DB.houses.push({ id: id, locationId: id, roomsAvailable: body.rooms, totalSquareMeter: body.totalSquareMeter, pricePerRoom: body.pricePerRoom });
        DEMO_DB.locations.push({ id: id, county: "Netherlands", city: body.city, street: body.street, houseNumber: body.houseNumber, postCode: body.postCode });
        for (let i = 1; i <= body.rooms; i++) DEMO_DB.rooms.push({ id: DEMO_DB.rooms.length + 1, houseId: id, roomnumber: i, available: true, squareMeter: null, price: body.pricePerRoom, studentId: null });
        return res({ id: id });
    }
    const key = { Assignment: "assignments", Chore: "chores", Student: "students", House: "houses", Location: "locations", Room: "rooms", Score: "scores" }[coll];
    if (!key) return res({});
    const list = DEMO_DB[key];
    if (seg[1] && method === "GET") return res(list.find(x => x.id === Number(seg[1])) || null);
    if (seg[1] && method === "PUT") {
        const i = list.findIndex(x => x.id === Number(seg[1]));
        if (i >= 0) list[i] = Object.assign({}, list[i], body, { id: Number(seg[1]) });
        return res(null);
    }
    if (seg[1] && method === "DELETE") {
        const i = list.findIndex(x => x.id === Number(seg[1]));
        if (i >= 0) list.splice(i, 1);
        return res(null);
    }
    if (method === "POST") {
        const item = Object.assign({ id: list.length ? Math.max.apply(null, list.map(x => x.id)) + 1 : 1 }, body);
        list.push(item);
        return res(null);
    }
    return res(list);
}
// ---------------------------------------------------------------------------

// Sends the request with the logged-in user's token.
// If the token is missing or expired the API answers 401, then we go back to the login page.
async function apiFetch(url, options = {}) {
    if (isDemo()) return demoRespond(url, options);
    options.headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}`
    };
    const response = await fetch(apiUrl(url), options);
    if (response.status === 401) {
        localStorage.removeItem("token");
        location.href = "login.html";
    }
    return response;
}

// Authentication
async function Login(email, password) {
    const response = await fetch(apiUrl("/Authentication/login"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email, password: password })
    })
    if (!response.ok) {
        return null;
    }
    return await response.json();
}

async function RegisterOwner(name, email, password) {
    const response = await fetch(apiUrl("/Owner/register"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: name, email: email, password: password })
    })
    if (!response.ok) {
        return null;
    }
    return await response.text();
}

// Assignment
async function GetAllAssignment() {
    const response = await apiFetch("/Assignment");
    const data = await response.json();
    //console.log(data);
    return data;
}

async function GetByIdAssignment(id){
    const response = await apiFetch(`/Assignment/${id}`)
    const data = await response.json();
    //console.log(data);
    return data;
}

async function Create(Assignment) {
    const response = await apiFetch("/Assignment", {
        method: "POST",
        body: JSON.stringify(Assignment)
    })

    GetAll();
}

async function DeleteAssignment(id) {
    const response = await apiFetch(`/Assignment/${id}`, {
        method: "DELETE"
    })

    console.log("Assignment deleted successfully")
    GetAll()
}

async function UpdateAssignment(Assignment) {
    const response = await apiFetch(`/Assignment/${Assignment.id}`, {
        method: "PUT",
        body: JSON.stringify(Assignment)
    })
    return response.ok;
}

// Chore
async function GetAllChore() {
    const response = await apiFetch("/Chore");
    const data = await response.json();
    console.log(data);
    return data;
}

async function GetByIdChore(id) {
    const response = await apiFetch(`/Chore/${id}`)
    const data = await response.json();
    console.log(data);
    return data;
}

async function CreateChore(Chore) {
    const response = await apiFetch("/Chore", {
        method: "POST",
        body: JSON.stringify(Chore)
    })
    return response.ok;
}

async function DeleteChore(id) {
    const response = await apiFetch(`/Chore/${id}`, {
        method: "DELETE"
    })
    return response.ok;
    //console.log("Chore deleted successfully");
}

async function UpdateChore(Chore) {
    const response = await apiFetch(`/Chore/${Chore.id}`, {
        method: "PUT",
        body: JSON.stringify(Chore)

    })
    return response.ok;
    //console.log("Update was successful");
}

//Smart devices
async function GetAllLights() {
    const response = await apiFetch("/Light");
    const result = await response.json();
    //console.log(result);
    return result.data;
}

async function SwitchLight(id, status) {
    const response = await apiFetch(`/Light/${id}`, {
        method: "PUT",
        body: JSON.stringify(status)
    });

    return response.ok;
}

async function GetAllTemperatures() {
    const response = await apiFetch("/Temperature");
    const result = await response.json();
    return result;
}

//House
async function GetAllHouse() {
    const response = await apiFetch("/House");
    const data = await response.json();
    return data;
}

async function GetByIdHouse(id) {
    const response = await apiFetch(`/House/${id}`)
    const data = await response.json();
    console.log(data)
}

// Owner: creates the address, the house and its free rooms in one go. Returns { id } or null.
async function AddHouse(House) {
    const response = await apiFetch("/House/new", {
        method: "POST",
        body: JSON.stringify(House)
    })
    if (!response.ok) {
        return null;
    }
    return await response.json();
}

async function CreateHouse(House) {
    const response = await apiFetch("/House", {
        method: "POST",
        body: JSON.stringify(House)


    })

    GetAll();
}

async function DeleteHouse(id) {
    const response = await apiFetch(`/House/${id}`, {
        method: "DELETE"
    })

    console.log("House deleted successfully")
    GetAll()

}

async function UpdateHouse(House) {
    const response = await apiFetch(`/House/${House.id}`, {
        method: "PUT",
        body: JSON.stringify(House)

    })

    console.log("Update was successful")
    GetAll();

}

// Location
async function GetAllLocation() {
    const response = await apiFetch("/Location");
    const data = await response.json();
    return data;
}

async function GetByIdLocation(id) {
    const response = await apiFetch(`/Location/${id}`)
    const data = await response.json();
    console.log(data)
}

async function CreateLocation(Location) {
    const response = await apiFetch("/Location", {
        method: "POST",
        body: JSON.stringify(Location)

    })

    GetAll();
}

async function DeleteLocation(id) {
    const response = await apiFetch(`/Location/${id}`, {
        method: "DELETE"
    })

    console.log("Location deleted successfully")
    GetAll()

}

async function UpdateLocation(Location) {
    const response = await apiFetch(`/Location/${Location.id}`, {
        method: "PUT",
        body: JSON.stringify(Location)

    })

    console.log("Update was successful")
    GetAll();
}

// Room
async function GetAllRoom() {
    const response = await apiFetch("/Room");
    const data = await response.json();
    return data;
}

async function GetByIdRoom(id) {
    const response = await apiFetch(`/Room/${id}`)
    const data = await response.json();
    console.log(data)
}

async function CreateRoom(Room) {
    const response = await apiFetch("/Room", {
        method: "POST",
        body: JSON.stringify(Room)


    })

    GetAll();
}

async function DeleteRoom(id) {
    const response = await apiFetch(`/Room/${id}`, {
        method: "DELETE"
    })

    console.log("Room deleted successfully")
    GetAll()

}

async function UpdateRoom(Room) {
    const response = await apiFetch(`/Room/${Room.id}`, {
        method: "PUT",
        body: JSON.stringify(Room)

    })

    console.log("Update was successful")
    GetAll();
}

// Score
async function GetAllScore() {
    const response = await apiFetch("/Score");
    const data = await response.json();
    console.log(data);
}

async function GetByIdScore(id) {
    const response = await apiFetch(`/Score/${id}`)
    const data = await response.json();
    // console.log(data);
    return data;
}

async function CreateScore(Score) {
    const response = await apiFetch("/Score", {
        method: "POST",
        body: JSON.stringify(Score)
    })

    GetAll();
}

async function DeleteScore(id) {
    const response = await apiFetch(`/Score/${id}`, {
        method: "DELETE"
    })

    console.log("Score deleted successfully")
    GetAll()

}

async function UpdateScore(Score) {
    const response = await apiFetch(`/Score/${Score.id}`, {
        method: "PUT",
        body: JSON.stringify(Score)

    })

    console.log("Update was successful")
    GetAll();
}

// Student
async function GetAllStudent() {
    const response = await apiFetch("/Student");
    const data = await response.json();
    // console.log(data);
    return data;
}

async function GetOwnerMe() {
    const response = await apiFetch("/Owner/me");
    const data = await response.json();
    return data;
}

async function GetMe() {
    const response = await apiFetch("/Student/me");
    const data = await response.json();
    return data;
}

async function GetByIdStudent(id) {
    const response = await apiFetch(`/Student/${id}`)
    const data = await response.json();
    console.log(data)
}

async function CreateStudent(Student) {
    const response = await apiFetch("/Student", {
        method: "POST",
        body: JSON.stringify(Student)
    })
    if (!response.ok) {
        return null;
    }
    // { emailSent: true/false }
    return await response.json();
}

async function DeleteStudent(id) {
    const response = await apiFetch(`/Student/${id}`, {
        method: "DELETE"
    })

    console.log("Student deleted successfully")
    GetAll()

}

async function UpdateStudent(Student) {
    const response = await apiFetch(`/Student/${Student.id}`, {
        method: "PUT",
        body: JSON.stringify(Student)

    })

    console.log("Update was successful")
    GetAll();
}

async function ChangePassword(password) {
    const response = await apiFetch("/Student/password", {
        method: "PUT",
        body: JSON.stringify({ password: password })
    })
    return response.ok;
}
