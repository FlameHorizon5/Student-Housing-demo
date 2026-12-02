// Kit shop: buy colour styles with points, then wear one.
// Kits are the colour palettes in css/theme.css (html[data-pal="..."]).
// Owned kits and spent points are kept in the browser (localStorage).
// Points / wallet live in js/theme.js (HmTheme.wallet).
(function () {
    var KITS = [
        { id: "purple",  name: "Home kit", main: "#6225e6", acc: "#fbc638", price: 0 },
        { id: "blue",    name: "Away kit", main: "#1d4ed8", acc: "#ff8a1f", price: 50 },
        { id: "green",   name: "Forest",   main: "#0e7a4f", acc: "#c8f169", price: 80 },
        { id: "red",     name: "Derby",    main: "#d42a2e", acc: "#2ec4b6", price: 80 },
        { id: "teal",    name: "Lagoon",   main: "#0f766e", acc: "#ff8a65", price: 100 },
        { id: "magenta", name: "Flamingo", main: "#be185d", acc: "#7ef0c0", price: 120 },
        { id: "orange",  name: "Blaze",    main: "#c2410c", acc: "#8fd3ff", price: 150 },
        { id: "navy",    name: "Midnight", main: "#1b2a6b", acc: "#f0b400", price: 200 }
    ];

    var owned = HmTheme.owned();
    function wallet() { return HmTheme.wallet(); }

    function render() {
        document.getElementById("shop-wallet").textContent = wallet() + " pts";
        var worn = HmTheme.current();
        document.getElementById("kit-grid").innerHTML = KITS.map(function (k) {
            var foot;
            if (k.id === worn) {
                foot = '<span class="pill pill--done">Wearing</span>';
            } else if (owned.indexOf(k.id) >= 0) {
                foot = '<button class="btn btn--sm" data-wear="' + k.id + '">Wear</button>';
            } else {
                foot = '<span class="kit__price">' + k.price + ' pts</span>' +
                       '<button class="btn btn--sm btn--primary" data-buy="' + k.id + '"' +
                       (wallet() < k.price ? " disabled" : "") + '>Buy</button>';
            }
            return '<div class="kit' + (k.id === worn ? " kit--on" : "") + '">' +
                   '<span class="kit__swatch" aria-hidden="true"><i style="background:' + k.main + '"></i><i style="background:' + k.acc + '"></i></span>' +
                   '<b class="kit__name">' + k.name + '</b>' +
                   '<div class="kit__foot">' + foot + '</div></div>';
        }).join("");
    }

    document.getElementById("kit-grid").addEventListener("click", function (e) {
        var buy = e.target.closest("[data-buy]");
        var wear = e.target.closest("[data-wear]");
        if (buy) {
            var kit = KITS.filter(function (k) { return k.id === buy.dataset.buy; })[0];
            if (wallet() < kit.price) return;
            askToBuy(kit);
            return;
        }
        if (wear) {
            HmTheme.wear(wear.dataset.wear);
            render();
            HmTheme.sync();
        }
    });

    // "Buy this kit?" box (the <dialog> in kit_shop.html)
    var dialog = document.getElementById("buy-dialog");
    var pending = null;

    function askToBuy(kit) {
        pending = kit;
        var sw = document.getElementById("buy-swatch").children;
        sw[0].style.background = kit.main;
        sw[1].style.background = kit.acc;
        document.getElementById("buy-title").textContent = "Buy " + kit.name + "?";
        document.getElementById("buy-text").textContent =
            "Costs " + kit.price + " pts. You'll have " + (wallet() - kit.price) + " pts left.";
        dialog.showModal();
    }

    // both buttons close the box (form method="dialog"); only "Buy" spends the points
    dialog.querySelector('[value="buy"]').addEventListener("click", function () {
        var kit = pending;
        pending = null;
        if (!kit || wallet() < kit.price) return;
        owned.push(kit.id);
        localStorage.setItem("hm-spent", String((parseInt(localStorage.getItem("hm-spent") || "0", 10) || 0) + kit.price));
        localStorage.setItem("hm-owned", JSON.stringify(owned));
        HmTheme.wear(kit.id);
        render();
        HmTheme.sync();
    });

    // click outside the box = cancel
    dialog.addEventListener("click", function (e) {
        if (e.target === dialog) dialog.close("cancel");
    });

    render();
})();
