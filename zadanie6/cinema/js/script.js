const SOURCE_URL = "source/kino-hviezda.html";

async function loadCinemaHtml() {
  const response = await fetch(SOURCE_URL);
  if (!response.ok) {
    throw new Error(`Stránku kina sa nepodarilo načítať (HTTP ${response.status}).`);
  }
  return response.text();
}

function parseHtml(html) {
  return new DOMParser().parseFromString(html, "text/html");
}

function cleanText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function parsePrice(text) {
  if (!text) {
    return null;
  }
  const price = parseFloat(text.replace(",", "."));
  return Number.isNaN(price) ? null : price;
}

function textOf(element, selector) {
  return cleanText(element.querySelector(selector)?.textContent ?? "");
}

function parseCinema(doc) {
  const days = [];

  for (const section of doc.querySelectorAll(".den")) {
    const heading = section.querySelector("h2");
    const screenings = [];

    for (const film of section.querySelectorAll(".film")) {
      const time = textOf(film, ".cas");
      const title = textOf(film, ".nazov");

      if (!time || !title) {
        console.warn("Skipping incomplete screening:", film);
        continue;
      }

      screenings.push({
        time,
        title,
        hall: textOf(film, ".sala"),
        price: parsePrice(textOf(film, ".cena")),
      });
    }

    days.push({
      day: cleanText(heading.firstChild.textContent),
      date: textOf(heading, "small"),
      screenings,
    });
  }

  return days;
}

async function main() {
  const html = await loadCinemaHtml();
  const doc = parseHtml(html);
  console.log(doc.title, doc.querySelectorAll(".den").length);
  console.log(parseCinema(doc));
  console.table(parseCinema(doc)[0].screenings);
}

// main();

//////////////////////////////////-- JQuery --//////////////////////////////////

function loadCinemaHtmlJquery() {
  return $.ajax({ url: SOURCE_URL, dataType: "text" });
}

function parseCinemaJquery(doc) {
  const days = [];
  $(doc).find(".den").each((index, section) => {
    const $section = $(section);
    const screenings = [];
    $section.find(".film").each((index, film) => {
      const $film = $(film);
      screenings.push({
        time: cleanText($film.find(".cas").text()),
        title: cleanText($film.find(".nazov").text()),
        hall: cleanText($film.find(".sala").text()),
        price: parsePrice($film.find(".cena").text()),
      });
    });
    days.push({
      day: cleanText($section.find("h2").contents().first().text()),
      date: cleanText($section.find("h2 small").text()),
      screenings,
    });
  });
  return days;
}


async function mainJquery(){
    const html = await loadCinemaHtmlJquery();
    const doc = parseHtml(html);
    console.log(parseCinemaJquery(doc));
    console.log(JSON.stringify(parseCinema(doc)) === JSON.stringify(parseCinemaJquery(doc)));
}

// mainJquery();

////////////////////////////////////////////////////////////////////////

const DAY_NAMES = ["Pondelok", "Utorok", "Streda", "Štvrtok", "Piatok", "Sobota", "Nedeľa"];

const statusText = document.getElementById("status");
const refreshButton = document.getElementById("refresh");
const clearButton = document.getElementById("clear");
const tabs = document.getElementById("day-tabs");
const schedule = document.getElementById("schedule");

let program = [];
let selectedDay = 0;

function renderTabs() {
  tabs.replaceChildren();
  program.forEach((day, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = day.day;
    button.setAttribute("aria-pressed", index === selectedDay);
    button.addEventListener("click", () => {
      selectedDay = index;
      render();
    });
    tabs.append(button);
  });
}

function renderDay() {
  schedule.replaceChildren();
  const day = program[selectedDay];
  if (!day) {
    return;
  }

  const heading = document.createElement("h2");
  heading.textContent = `${day.day} ${day.date}`;
  schedule.append(heading);

  if (day.screenings.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Na tento deň nie je v programe žiadne predstavenie.";
    schedule.append(empty);
    return;
  }

  const list = document.createElement("ul");
  for (const screening of day.screenings) {
    const item = document.createElement("li");
    const price = screening.price === null ? "cena neuvedená" : `${screening.price.toFixed(2)} €`;
    item.textContent = `${screening.time} · ${screening.title} · ${screening.hall} · ${price}`;
    list.append(item);
  }
  schedule.append(list);
}

function render() {
  renderTabs();
  renderDay();
}

async function showProgram(forceRefresh = false) {
  const saved = forceRefresh ? null : loadSavedProgram();

  if (saved) {
    program = saved.days;
    statusText.textContent =
      `Uložený program z ${saved.savedAt.toLocaleString("sk-SK")}.`;
  } else {
    statusText.textContent = "Načítavam program…";
    refreshButton.disabled = true;

    try {
      const html = await loadCinemaHtml();
      const nextProgram = parseCinema(parseHtml(html));

      if (nextProgram.length === 0) {
        throw new Error(
          "Na stránke kina sa nenašiel program. Možno sa zmenila jej štruktúra."
        );
      }

      saveProgram(nextProgram);
      program = nextProgram;
      statusText.textContent =
        `Program aktualizovaný ${new Date().toLocaleString("sk-SK")}.`;
    } catch (error) {
      statusText.textContent = error.message;
      return;
    } finally {
      refreshButton.disabled = false;
    }
  }

  selectedDay = getTodayIndex();
  render();
}

refreshButton.addEventListener("click", () => showProgram(true));

clearButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  statusText.textContent = "Uložené dáta sú vymazané.";
});


function getTodayIndex() {
  const todayName = DAY_NAMES[(new Date().getDay() + 6) % 7];
  const index = program.findIndex((day) => day.day === todayName);
  return index === -1 ? 0 : index;
}

////////////////////////////////////////////////////////////////////////
const STORAGE_KEY = "cinema-program";

function saveProgram(days) {
  const data = { savedAt: new Date().toISOString(), days };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadSavedProgram() {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (!data) {
    return null;
  }
  const savedAt = new Date(data.savedAt);
  if (savedAt.toDateString() !== new Date().toDateString()) {
    return null;
  }
  return { savedAt, days: data.days };
}

showProgram();