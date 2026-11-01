// Add each restaurant here with its own HTML parser.
const restaurants = [
    {
        id: "eat", name: "Eat & Meet", address: "Staré Grunty 36 · Átriaky",
        website: "https://eatandmeet.sk/", file: "docs/sources/eat-and-meet.html",
        priceNote: "Ceny: bežná / s dotáciou. Bez príloh.", parse: parseEatAndMeet
    },
    {
        id: "fiit", name: "FIIT Food", address: "Ilkovičova 2 · FIIT STU",
        website: "http://www.freefood.sk/menu/", file: "docs/sources/fiitfood.html",
        priceNote: "Ceny sú prevzaté z denného menu.", parse: parseFiitFood
    },
    {
        id: "druzba", name: "Družba Cantina", address: "Botanická 25 · Družba UK",
        website: "https://www.druzbacatering.sk/jedalny-listok/", file: "docs/sources/druzba.html",
        priceNote: "Ceny: s ISIC / bežná. Polievka je v cene menu.", parse: parseDruzba
    }
];
const dayNames = ["Pondelok", "Utorok", "Streda", "Štvrtok", "Piatok", "Sobota", "Nedeľa"];
const cachePrefix = "obed-fei-";
const menusElement = document.querySelector("#menus");
const statusElement = document.querySelector("#status");
const refreshButton = document.querySelector("#refresh");
const clearButton = document.querySelector("#clear");
// Menu days use Monday = 1 through Sunday = 7.
const currentDay = dayjs().day() || 7;
let selectedDay = String(currentDay);
let menuData = {};
let loading = false;

// Storage may be disabled or full. The menu still works without it.
function storageWarning() {
    const warning = document.querySelector("#storage-warning");
    warning.hidden = false;
    warning.textContent = "Úložisko prehliadača nie je dostupné. Menu funguje, ale nemusí zostať uložené.";
}

function cacheKey(restaurant) {
    return cachePrefix + "v2-" + restaurant.id;
}

function validMenu(days) {
    return Array.isArray(days) && days.length > 0 && days.every(function (day) {
        return Number.isInteger(day.day) && day.day >= 1 && day.day <= 7 &&
            typeof day.date === "string" && Array.isArray(day.items) && day.items.every(function (item) {
                return ["type", "name", "price", "allergens", "weight"].every(function (field) {
                    return typeof item[field] === "string";
                });
            });
    });
}

function readCache(restaurant) {
    let raw;
    try {
        raw = localStorage.getItem(cacheKey(restaurant));
    } catch (error) {
        storageWarning();
        return null;
    }
    try {
        const saved = JSON.parse(raw);
        return saved && validMenu(saved.days) && typeof saved.updatedAt === "string" &&
            dayjs(saved.updatedAt).isValid() ? saved : null;
    } catch (error) {
        return null;
    }
}

function saveCache(restaurant, data) {
    try {
        localStorage.setItem(cacheKey(restaurant), JSON.stringify(data));
    } catch (error) {
        storageWarning();
    }
}

async function loadRestaurant(restaurant, force) {
    const cached = readCache(restaurant);
    if (!force && cached && dayjs(cached.updatedAt).isSame(dayjs(), "day")) {
        menuData[restaurant.id] = {days: cached.days, updatedAt: cached.updatedAt};
        renderMenus();
        return;
    }
    try {
        // The timeout stops a stalled request; it does not delay the result.
        const response = await fetch(restaurant.file, {cache: "no-store", signal: AbortSignal.timeout(15000)});
        if (!response.ok) throw new Error("HTTP " + response.status);
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        const days = restaurant.parse(doc);
        if (!validMenu(days) || !days.some(function (day) { return day.items.length > 0; })) {
            throw new Error("structure");
        }
        const data = {days: days, updatedAt: new Date().toISOString()};
        saveCache(restaurant, data);
        menuData[restaurant.id] = data;
    } catch (error) {
        let message = "Lokálnu kópiu sa nepodarilo načítať. Spustite stránku cez HTTP server a skontrolujte priečinok docs/sources/.";
        if (error.message === "structure") {
            message = "V lokálnej kópii sa nenašlo menu. Skontrolujte štruktúru a obsah uloženého HTML súboru.";
        }
        menuData[restaurant.id] = {
            days: cached ? cached.days : [], updatedAt: cached ? cached.updatedAt : "",
            error: message, stale: Boolean(cached)
        };
    }
    renderMenus();
}

async function loadMenus(force) {
    if (loading) return;
    loading = true;
    menuData = {};
    refreshButton.disabled = true;
    clearButton.disabled = true;
    menusElement.setAttribute("aria-busy", "true");
    statusElement.hidden = false;
    statusElement.replaceChildren(makeElement("span", "", "loading-dot"), document.createTextNode("Načítavam menu..."));
    renderMenus();
    await Promise.all(restaurants.map(function (restaurant) { return loadRestaurant(restaurant, force); }));
    loading = false;
    refreshButton.disabled = false;
    clearButton.disabled = false;
    menusElement.setAttribute("aria-busy", "false");
    statusElement.replaceChildren();
    statusElement.hidden = true;
}

// Render parsed values with textContent.
function makeElement(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
}

function renderMeal(item) {
    const li = makeElement("li", "", "meal" + (item.type === "Polievka" ? " soup" : ""));
    li.append(makeElement("span", item.type, "meal-type"), makeElement("p", item.name, "meal-name"));
    const bottom = makeElement("div", "", "meal-bottom");
    const details = [];
    if (item.weight) details.push(item.weight);
    if (item.allergens) details.push("A: " + item.allergens);
    bottom.append(makeElement("span", details.join(" · "), "meal-detail"));
    bottom.append(makeElement("span", item.price || "Cena neuvedená", "meal-price"));
    li.append(bottom);
    return li;
}

function renderDay(number, data) {
    const section = makeElement("section", "", "day-menu");
    const heading = makeElement("h4", dayNames[number - 1]);
    const day = data.days.find(function (entry) { return entry.day === number; });
    if (day && day.date) {
        const time = makeElement("time", dayjs(day.date).format("D. M. YYYY"));
        time.dateTime = day.date;
        heading.append(time);
    } else {
        heading.append(makeElement("span", "Zdroj neuvádza dátum"));
    }
    section.append(heading);
    if (!day || !day.items.length) {
        section.append(makeElement("p", "Menu na tento deň nie je k dispozícii.", "empty-message"));
    } else {
        const list = makeElement("ul", "", "meal-list");
        day.items.forEach(function (item) { list.append(renderMeal(item)); });
        section.append(list);
    }
    return section;
}

function renderCard(restaurant, index) {
    const data = menuData[restaurant.id];
    const card = makeElement("article", "", "restaurant-card");
    const top = makeElement("header", "", "card-top");
    top.append(makeElement("span", "Jedáleň 0" + (index + 1), "card-number"));
    const heading = makeElement("h3");
    const link = makeElement("a", restaurant.name);
    link.href = restaurant.website;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const arrow = makeElement("span", "↗");
    arrow.setAttribute("aria-hidden", "true");
    link.append(arrow);
    heading.append(link);
    top.append(heading, makeElement("p", restaurant.address, "address"), makeElement("p", restaurant.priceNote, "price-note"));
    card.append(top);
    if (!data) {
        card.append(makeElement("p", loading ? "Načítavam menu..." : "Menu zatiaľ nie je načítané. Použite „Aktualizovať menu“.", "notice"));
    } else {
        if (data.error) card.append(makeElement("p", data.error + (data.stale ? " Zobrazujú sa staršie uložené údaje." : ""), "notice"));
        if (data.days.length) {
            const days = selectedDay === "all" ? [1, 2, 3, 4, 5, 6, 7] : [Number(selectedDay)];
            days.forEach(function (number) { card.append(renderDay(number, data)); });
        } else {
            card.append(makeElement("p", "Menu na tento deň nie je k dispozícii.", "notice"));
        }
    }
    const update = makeElement("footer", "Posledná aktualizácia: ", "card-update");
    if (data && data.updatedAt) {
        const time = makeElement("time", dayjs(data.updatedAt).format("D. M. YYYY [o] HH:mm:ss"));
        time.dateTime = data.updatedAt;
        update.append(time);
    } else {
        update.append(document.createTextNode("zatiaľ žiadna"));
    }
    card.append(update);
    return card;
}

function renderMenus() {
    menusElement.replaceChildren();
    document.querySelectorAll("[data-day]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.day === selectedDay));
    });
    document.querySelector("#results-title").textContent = selectedDay === "all" ? "Menu na celý týždeň" : dayNames[Number(selectedDay) - 1] + " · obedové menu";
    const visible = Array.from(document.querySelectorAll(".restaurant-filters input:checked")).map(function (input) { return input.value; });
    restaurants.forEach(function (restaurant, index) {
        if (visible.includes(restaurant.id)) menusElement.append(renderCard(restaurant, index));
    });
    document.querySelector("#result-count").textContent = "Zobrazené jedálne: " + visible.length + " / " + restaurants.length;
    if (!visible.length) menusElement.append(makeElement("p", "Vyberte aspoň jednu jedáleň vo filtri vyššie.", "empty-message"));
}

document.querySelectorAll("[data-day]").forEach(function (button) {
    button.addEventListener("click", function () { selectedDay = button.dataset.day; renderMenus(); });
});
document.querySelectorAll(".restaurant-filters input").forEach(function (input) { input.addEventListener("change", renderMenus); });
refreshButton.addEventListener("click", function () { loadMenus(true); });
clearButton.addEventListener("click", function () {
    try {
        // Keep storage entries belonging to other pages on the same school server.
        Object.keys(localStorage).forEach(function (key) {
            if (key.startsWith(cachePrefix)) localStorage.removeItem(key);
        });
    } catch (error) {
        storageWarning();
    }
    menuData = {};
    renderMenus();
    statusElement.replaceChildren();
    statusElement.hidden = true;
});
const today = document.querySelector("#today");
today.dateTime = dayjs().format("YYYY-MM-DD");
today.textContent = dayNames[currentDay - 1] + ", " + dayjs().format("D. M. YYYY");
loadMenus(false);
