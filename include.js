// Not logged in -> go to the login page
if (!localStorage.getItem("token")) {
  location.href = "login.html";
}

// Loads a file's HTML into the element with the given id.
// Skips silently if the page doesn't have that element.
async function include(id, file) {
  const element = document.getElementById(id);
  if (!element) return;
  try {
    const result = await fetch(file, { cache: "no-cache" });
    if (!result.ok) throw new Error(result.status);
    element.innerHTML = await result.text();
  } catch (err) {
    element.textContent = `Could not load ${file}`;
  }
}

// Marks the nav link for the current page as active.
// A page can set <body data-section="chores"> so sub-pages
// (add_chore, edit_chore...) still highlight their main tab.
function highlightCurrentLink() {
  const page = location.pathname.split("/").pop() || "index.html";
  const section = document.body.dataset.section;
  document.querySelectorAll(".lg-nav .lg-link, .lg-nav .lg-me").forEach(a => {
    const matchesPage = a.getAttribute("href") === page;
    const matchesSection = section && a.dataset.section === section;
    if (matchesPage || matchesSection) {
      a.classList.add("on");
      a.setAttribute("aria-current", "page");
    }
  });
}

// <div id="header" data-src="admin_header.html"> loads the admin header instead
const headerEl = document.getElementById("header");
const headerFile = (headerEl && headerEl.dataset.src) || "header.html";

// Each role only sees its own pages: owner pages load the admin header,
// every other logged-in page is a student page.
// (The API checks the role too; this just keeps people on the right pages.)
const role = localStorage.getItem("role");
const isOwnerPage = headerFile === "admin_header.html";
if (role === "Owner" && !isOwnerPage) {
  location.replace("admin.html");
}
else if (role !== "Owner" && isOwnerPage) {
  location.replace("my_space.html");
}
// A student still on the emailed temporary password must choose their own first.
else if (localStorage.getItem("mustChangePassword") && !location.pathname.endsWith("new_password.html")) {
  location.replace("new_password.html");
}

include("header", headerFile).then(highlightCurrentLink);
