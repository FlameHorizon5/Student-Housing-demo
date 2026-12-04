/* Light colour page (light_color.html): colour wheel OR rainbow sliders (whichever the page has), no network code.
   Hook: document.addEventListener('hue-change', e => e.detail) gives
   { lightId, on, hue 0-65535, sat 0-254, bri 1-254, xy [x,y], ct mireds } (debounced 150 ms;
   hue/sat are null and ct is set for the white presets; window.onHueChange(detail) is also called).
   Show a light's state: HueWheel.set({ on, hue, sat, bri } or { on, ct, bri }); read it: HueWheel.get(). */
(function () {
    "use strict";

    var DEBOUNCE_MS = 150;

    // White presets: mireds + an approximate sRGB colour for the preview.
    var WHITES = {
        warm:    { ct: 454, label: "Warm white",    rgb: [255, 166, 87] },
        neutral: { ct: 333, label: "Neutral white", rgb: [255, 206, 166] },
        cool:    { ct: 200, label: "Cool white",    rgb: [235, 238, 255] }
    };

    // ---- state (UI units: hue 0-360, sat 0-1, bri 0.01-1) ----
    var state = { lightId: "", on: true, hue: 30, sat: 0.6, bri: 0.8, mode: "hs", white: null };

    var el = {};
    var timer = null;

    // ---------------------------------------------------------------- maths

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

    // HSV (h 0-360, s 0-1, v 0-1) -> [r, g, b] 0-255
    function hsvToRgb(h, s, v) {
        h = ((h % 360) + 360) % 360;
        var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
        var r = 0, g = 0, b = 0;
        if (h < 60)       { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else              { r = c; b = x; }
        return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
    }

    // [r, g, b] 0-255 -> { h 0-360, s 0-1 }
    function rgbToHs(rgb) {
        var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
        var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, h = 0;
        if (d) {
            if (max === r)      h = 60 * (((g - b) / d) % 6);
            else if (max === g) h = 60 * ((b - r) / d + 2);
            else                h = 60 * ((r - g) / d + 4);
        }
        return { h: (h + 360) % 360, s: max ? d / max : 0 };
    }

    // sRGB 0-255 -> CIE xy (Philips: gamma correction + Wide gamut D65 matrix)
    function rgbToXy(rgb) {
        var lin = rgb.map(function (c) {
            c = c / 255;
            return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92;
        });
        var R = lin[0], G = lin[1], B = lin[2];
        var X = R * 0.664511 + G * 0.154324 + B * 0.162028;
        var Y = R * 0.283881 + G * 0.668433 + B * 0.047685;
        var Z = R * 0.000088 + G * 0.072310 + B * 0.986039;
        var sum = X + Y + Z;
        if (!sum) return [0.3227, 0.329];   // black: fall back to the D65 white point
        return [Math.round(X / sum * 10000) / 10000, Math.round(Y / sum * 10000) / 10000];
    }

    function currentRgb() {
        return state.mode === "ct" ? WHITES[state.white].rgb : hsvToRgb(state.hue, state.sat, 1);
    }

    // UI state -> Hue v1 values
    function buildDetail() {
        var hueVal = Math.round(state.hue / 360 * 65535) % 65536;
        var satVal = Math.round(state.sat * 254);
        var briVal = clamp(Math.round(state.bri * 254), 1, 254);
        var isCt = state.mode === "ct";
        var ct = isCt ? WHITES[state.white].ct : null;
        return {
            lightId: state.lightId,
            on: state.on,
            hue: isCt ? null : hueVal,
            sat: isCt ? null : satVal,
            bri: briVal,
            xy: rgbToXy(currentRgb()),
            ct: ct
        };
    }

    // ---------------------------------------------------------------- output

    function emitNow() {
        var detail = buildDetail();
        document.dispatchEvent(new CustomEvent("hue-change", { detail: detail }));
        if (typeof window.onHueChange === "function") window.onHueChange(detail);
    }

    function emit() {
        clearTimeout(timer);
        timer = setTimeout(emitNow, DEBOUNCE_MS);
    }

    // user changed something: redraw + (debounced) send
    function changed() { render(); emit(); }

    // ---------------------------------------------------------------- drawing

    function rgbStr(rgb, a) {
        return a === undefined ? "rgb(" + rgb.join(",") + ")" : "rgba(" + rgb.join(",") + "," + a + ")";
    }

    function render() {
        var rgb = currentRgb();
        var pos = state.mode === "ct" ? rgbToHs(rgb) : { h: state.hue, s: state.sat };
        var pct = Math.max(1, Math.round(state.bri * 100));
        var rad = pos.h * Math.PI / 180;

        var hueDeg = Math.round(pos.h) % 360, satPct = Math.round(pos.s * 100);

        // wheel version: knob angle = hue (clockwise from the top), distance from the centre = saturation
        if (el.knob) {
            el.knob.style.left = (50 + Math.sin(rad) * pos.s * 50) + "%";
            el.knob.style.top = (50 - Math.cos(rad) * pos.s * 50) + "%";
            el.knob.style.background = rgbStr(rgb);
            el.knob.setAttribute("aria-valuenow", String(hueDeg));
            el.knob.setAttribute("aria-valuetext", state.mode === "ct"
                ? WHITES[state.white].label
                : "Hue " + hueDeg + " degrees, saturation " + satPct + " percent");
        }

        // slider version: rainbow hue slider + white-to-colour saturation slider + big colour tile
        if (el.hue) {
            var pure = rgbStr(hsvToRgb(pos.h, 1, 1));
            el.hue.value = String(hueDeg);
            el.sat.value = String(satPct);
            el.hueOut.textContent = hueDeg + "°";
            el.satOut.textContent = satPct + "%";
            el.hue.style.setProperty("--thumb", pure);
            el.sat.style.setProperty("--thumb", rgbStr(rgb));
            el.sat.style.setProperty("--sat-end", pure);
            if (el.tile) el.tile.style.setProperty("--lc-col", rgbStr(rgb));
        }

        // brightness slider
        el.bri.value = String(pct);
        el.bri.style.setProperty("--fill", pct + "%");
        el.briOut.textContent = pct + "%";

        // bulb preview: colour darkened by brightness, glow rings fade with it
        var shade = 0.35 + 0.65 * state.bri;
        var lit = rgb.map(function (c) { return Math.round(c * shade); });
        el.preview.style.setProperty("--bulb", rgbStr(lit));
        el.preview.style.setProperty("--glow-1", rgbStr(rgb, (0.25 + 0.5 * state.bri).toFixed(2)));
        el.preview.style.setProperty("--glow-2", rgbStr(rgb, (0.1 + 0.3 * state.bri).toFixed(2)));
        el.preview.classList.toggle("is-off", !state.on);
        el.page.classList.toggle("is-off", !state.on);

        // value line
        var dot = " · ";
        el.readout.textContent = !state.on ? "Light off"
            : state.mode === "ct"
                ? WHITES[state.white].label + dot + WHITES[state.white].ct + " mired" + dot + "Bri " + pct + "%"
                : "Hue " + hueDeg + "°" + dot + "Sat " + satPct + "%" + dot + "Bri " + pct + "%";
        el.swatch.style.background = state.on ? rgbStr(rgb) : "";

        el.power.checked = state.on;

        // pressed state of presets
        el.whites.forEach(function (b) {
            b.setAttribute("aria-pressed", String(state.mode === "ct" && b.dataset.white === state.white));
        });
        el.swatches.forEach(function (b) {
            var on = state.mode === "hs" && Math.abs(Number(b.dataset.hue) - state.hue) < 0.5 &&
                Math.abs(Number(b.dataset.sat) / 100 - state.sat) < 0.005;
            b.setAttribute("aria-pressed", String(on));
        });
    }

    // ---------------------------------------------------------------- input

    function setFromPoint(clientX, clientY) {
        var r = el.wheel.getBoundingClientRect();
        var dx = clientX - (r.left + r.width / 2);
        var dy = clientY - (r.top + r.height / 2);
        var radius = el.wheel.clientWidth / 2;   // inner radius (without the ring border)
        state.hue = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
        state.sat = clamp(Math.sqrt(dx * dx + dy * dy) / radius, 0, 1);
        state.mode = "hs";
        state.white = null;
        changed();
    }

    // leave "white preset" mode but keep the knob where it is
    function toHsMode() {
        if (state.mode !== "ct") return;
        var p = rgbToHs(WHITES[state.white].rgb);
        state.hue = p.h; state.sat = p.s; state.mode = "hs"; state.white = null;
    }

    function bindWheel() {
        var dragging = false;
        el.wheel.addEventListener("pointerdown", function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            dragging = true;
            el.wheel.setPointerCapture(e.pointerId);
            el.wheel.classList.add("is-dragging");
            el.knob.focus({ preventScroll: true });
            setFromPoint(e.clientX, e.clientY);
            e.preventDefault();
        });
        el.wheel.addEventListener("pointermove", function (e) {
            if (dragging) setFromPoint(e.clientX, e.clientY);
        });
        function stop(e) {
            if (!dragging) return;
            dragging = false;
            el.wheel.classList.remove("is-dragging");
            if (el.wheel.hasPointerCapture(e.pointerId)) el.wheel.releasePointerCapture(e.pointerId);
        }
        el.wheel.addEventListener("pointerup", stop);
        el.wheel.addEventListener("pointercancel", stop);

        // keyboard: left/right = hue, up/down = saturation (Shift = bigger steps)
        el.knob.addEventListener("keydown", function (e) {
            var step = e.shiftKey ? 10 : 2;
            var used = true;
            toHsMode();
            switch (e.key) {
                case "ArrowRight": state.hue = (state.hue + step) % 360; break;
                case "ArrowLeft":  state.hue = (state.hue - step + 360) % 360; break;
                case "ArrowUp":    state.sat = clamp(state.sat + step / 100, 0, 1); break;
                case "ArrowDown":  state.sat = clamp(state.sat - step / 100, 0, 1); break;
                case "Home":       state.sat = 0; break;
                case "End":        state.sat = 1; break;
                default: used = false;
            }
            if (used) { e.preventDefault(); changed(); }
        });
    }

    function bindSliders() {
        el.hue.addEventListener("input", function () {
            toHsMode();
            state.hue = Number(el.hue.value);
            if (state.sat < 0.05) state.sat = 1;   // moving the rainbow from white should show a colour
            changed();
        });
        el.sat.addEventListener("input", function () {
            toHsMode();
            state.sat = clamp(Number(el.sat.value) / 100, 0, 1);
            changed();
        });
    }

    function bindControls() {
        el.power.addEventListener("change", function () { state.on = el.power.checked; changed(); });

        el.bri.addEventListener("input", function () {
            state.bri = clamp(Number(el.bri.value) / 100, 0.01, 1);
            changed();
        });

        // picking another light only updates lightId (their code can GET it and call HueWheel.set)
        el.light.addEventListener("change", function () { state.lightId = el.light.value; });

        el.whites.forEach(function (b) {
            b.addEventListener("click", function () {
                state.mode = "ct"; state.white = b.dataset.white; state.on = true;
                changed();
            });
        });

        el.swatches.forEach(function (b) {
            b.addEventListener("click", function () {
                state.mode = "hs"; state.white = null; state.on = true;
                state.hue = Number(b.dataset.hue);
                state.sat = Number(b.dataset.sat) / 100;
                changed();
            });
        });
    }

    // ---------------------------------------------------------------- public API

    // values in Hue units (as returned by GET /lights/<id>)
    // does not fire 'hue-change', so showing a light's state never sends it straight back
    function set(s) {
        s = s || {};
        if (typeof s.on === "boolean") state.on = s.on;
        if (typeof s.bri === "number") state.bri = clamp(s.bri, 1, 254) / 254;
        if (typeof s.ct === "number" && typeof s.hue !== "number") {
            // pick the closest white preset
            var best = null;
            Object.keys(WHITES).forEach(function (k) {
                if (!best || Math.abs(WHITES[k].ct - s.ct) < Math.abs(WHITES[best].ct - s.ct)) best = k;
            });
            state.mode = "ct"; state.white = best;
        } else if (typeof s.hue === "number" || typeof s.sat === "number") {
            toHsMode();
            if (typeof s.hue === "number") state.hue = (clamp(s.hue, 0, 65535) / 65535 * 360) % 360;
            if (typeof s.sat === "number") state.sat = clamp(s.sat, 0, 254) / 254;
            state.mode = "hs"; state.white = null;
        }
        if (s.lightId !== undefined) { state.lightId = String(s.lightId); el.light.value = state.lightId; }
        render();
        return buildDetail();
    }

    // ---------------------------------------------------------------- start

    function init() {
        el.page = document.getElementById("light-color");
        if (!el.page) return;
        el.wheel = document.getElementById("hue-wheel");
        el.knob = document.getElementById("hue-knob");
        el.light = document.getElementById("hue-light");
        el.power = document.getElementById("hue-on");
        el.bri = document.getElementById("hue-bri");
        el.briOut = document.getElementById("hue-bri-value");
        el.preview = document.getElementById("hue-preview");
        el.readout = document.getElementById("hue-readout");
        el.swatch = document.getElementById("hue-readout-swatch");
        el.whites = Array.prototype.slice.call(document.querySelectorAll("[data-white]"));
        el.swatches = Array.prototype.slice.call(document.querySelectorAll("[data-hue]"));

        el.hue = document.getElementById("hue-hue");
        el.sat = document.getElementById("hue-sat");
        el.hueOut = document.getElementById("hue-hue-value");
        el.satOut = document.getElementById("hue-sat-value");
        el.tile = document.getElementById("hue-tile");

        state.lightId = el.light.value;
        state.on = el.power.checked;
        if (el.wheel) bindWheel();
        if (el.hue) bindSliders();
        bindControls();
        render();
    }

    window.HueWheel = { set: set, get: buildDetail };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
