// Theme: dark mode + colour kit.
// Loaded in <head> so the saved choice applies before the page is drawn.
// Header buttons (header.html / admin_header.html):
//   data-theme-action="dark" -> toggle dark mode
//   data-theme-action="pal"  -> switch to the next kit you own
//   [data-wallet]            -> filled with your wallet points (links to kit_shop.html)
var HmTheme = (function () {
    var root = document.documentElement;
    var ORDER = ["purple", "blue", "green", "red", "teal", "magenta", "orange", "navy"];
    // TODO (API): replace POINTS with the logged-in user's points from the API.
    var POINTS = 1240; // demo value until the points come from the API

    function get(key, fallback) {
        try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
    }
    function set(key, value) {
        try { localStorage.setItem(key, value); } catch (e) {}
    }

    // kits the user owns (everyone starts with the purple Home kit)
    // Owners have no points or kit shop, so they get every kit.
    function owned() {
        if (get("role", "") === "Owner") return ORDER.slice();
        var list = [];
        try { list = JSON.parse(get("hm-owned", "[]")); } catch (e) {}
        return ["purple"].concat(list.filter(function (k) { return k !== "purple"; }));
    }
    function current() { return root.dataset.pal || "purple"; }
    function spent() { return parseInt(get("hm-spent", "0"), 10) || 0; }
    function wallet() { return POINTS - spent(); }
    function wear(kit) {
        if (kit === "purple") delete root.dataset.pal; else root.dataset.pal = kit;
        set("hm-pal", kit);
    }

    // apply the saved choice straight away
    if (get("hm-dark", "0") === "1") root.classList.add("dark");
    var saved = get("hm-pal", "purple");
    wear(owned().indexOf(saved) >= 0 ? saved : "purple");

    function sync() {
        var dark = root.classList.contains("dark");
        document.querySelectorAll("[data-wallet]").forEach(function (w) { w.textContent = wallet(); });
        document.querySelectorAll('[data-theme-action="dark"]').forEach(function (b) {
            b.setAttribute("aria-pressed", dark ? "true" : "false");
            b.title = dark ? "Switch to light mode" : "Switch to dark mode";
        });
    }

    document.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("[data-theme-action]");
        if (!b) return;
        if (b.dataset.themeAction === "dark") {
            swapTheme(b, function () {
                set("hm-dark", root.classList.toggle("dark") ? "1" : "0");
            }, ICON_DARK);
        } else if (b.dataset.themeAction === "pal") {
            var mine = ORDER.filter(function (k) { return owned().indexOf(k) >= 0; });
            if (mine.length < 2) { location.href = "kit_shop.html"; return; }   // only the Home kit: go buy one
            // colour kits just switch, no animation (tried a few, see lo2/design-notes/theme-switch-animations.md)
            wear(mine[(mine.indexOf(current()) + 1) % mine.length]);
            sync();
        }
    });

    // button icon animation: the moon/sun spins in
    var ICON_DARK = { target: ".mode-top .moon", frames: [
        { transform: "skewX(12deg) rotate(-120deg) scale(.3)", opacity: 0 },
        { transform: "skewX(12deg) rotate(0) scale(1)", opacity: 1 }] };

    // dark mode on/off, animated where the browser can: the new look spreads out in a circle from the button
    function swapTheme(button, change, icon) {
        var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        function flip() {
            change();
            sync();
            if (calm || !icon || !button.animate) return;
            var el = button.querySelector(icon.target);
            if (el) el.animate(icon.frames, { duration: 450, easing: "cubic-bezier(.2, .9, .3, 1.2)" });
        }
        if (!document.startViewTransition || calm) { flip(); return; }

        root.classList.add("theme-anim");
        var t = document.startViewTransition(flip);
        t.ready.then(function () {
            var r = button.getBoundingClientRect();
            var x = r.left + r.width / 2, y = r.top + r.height / 2;
            var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)",
                                      "circle(" + radius + "px at " + x + "px " + y + "px)"] },
                         { duration: 450, easing: "cubic-bezier(.6, 0, .3, 1)", pseudoElement: "::view-transition-new(root)" });
        }, function () {});   // skipped (e.g. clicked again quickly): the theme still changed, just without the animation
        function done() { root.classList.remove("theme-anim"); }
        t.finished.then(done, done);
    }

    // − / + buttons around the small number boxes (temperatures).
    // They step the input and fire "input" + "change", so page scripts still see the new value.
    function addSteppers() {
        document.querySelectorAll('input[type="number"].input--sm').forEach(function (input) {
            if (input.parentNode.classList.contains("stepper")) return;
            var wrap = document.createElement("span");
            wrap.className = "stepper";
            input.parentNode.insertBefore(wrap, input);
            [["−", "Lower", -1], null, ["+", "Raise", 1]].forEach(function (b) {
                if (!b) { wrap.appendChild(input); return; }
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "stepper__btn";
                btn.textContent = b[0];
                btn.setAttribute("aria-label", b[1] + " " + (input.labels && input.labels[0] ? input.labels[0].textContent : "value"));
                btn.addEventListener("click", function () {
                    var dir = b[2];
                    if (dir > 0) input.stepUp(); else input.stepDown();
                    input.dispatchEvent(new Event("input", { bubbles: true }));
                    input.dispatchEvent(new Event("change", { bubbles: true }));
                    // roll like a scoreboard: the new number slides in (from below for +, from above for −)
                    if (input.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
                        input.animate([
                            { transform: "translateY(" + (dir * 60) + "%)", opacity: 0 },
                            { transform: "none", opacity: 1 }
                        ], { duration: 220, easing: "cubic-bezier(.2, .9, .3, 1.3)" });
                    }
                });
                wrap.appendChild(btn);
            });
        });
    }

    // streak bar: one filled square per week (max 8), follows the number in the card
    function streakBars() {
        document.querySelectorAll(".streak-bar").forEach(function (bar) {
            var num = bar.parentNode.querySelector(".stat__value [id]");
            if (!num) return;
            function fill() {
                var weeks = parseInt(num.textContent, 10) || 0;
                bar.querySelectorAll("i").forEach(function (sq, i) { sq.classList.toggle("on", i < weeks); });
            }
            fill();
            new MutationObserver(fill).observe(num, { childList: true, characterData: true, subtree: true });
        });
    }

    // the header is loaded later by include.js, so update the buttons once it appears
    document.addEventListener("DOMContentLoaded", function () {
        addSteppers();
        streakBars();
        sync();
        var header = document.getElementById("header");
        if (header) new MutationObserver(sync).observe(header, { childList: true });
    });

    return { owned: owned, current: current, wear: wear, wallet: wallet, sync: sync };
})();
