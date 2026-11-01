// Družba gives the day in a heading and its meals in the following table.
function parseDruzba(doc) {
    const days = [];
    const dayNames = ["pondelok", "utorok", "streda", "štvrtok", "piatok", "sobota", "nedeľa"];

    function clean(text) {
        return text.replace(/\s+/g, " ").trim();
    }

    doc.querySelectorAll(".inner-column .heading-title").forEach(function (heading) {
        const title = clean(heading.textContent).toLowerCase();
        const day = dayNames.findIndex(function (name) {
            return title.startsWith(name);
        }) + 1;
        const table = heading.nextElementSibling;
        const dateMatch = title.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);

        if (!day || !table || table.tagName !== "TABLE") {
            return;
        }

        const date = dateMatch
            ? dateMatch[3] + "-" + dateMatch[2].padStart(2, "0") + "-" + dateMatch[1].padStart(2, "0")
            : "";
        const items = [];

        table.querySelectorAll("tr").forEach(function (row) {
            const cells = row.querySelectorAll("td");
            if (cells.length < 2) {
                return;
            }

            let name = clean(cells[0].textContent);
            const price = clean(cells[1].textContent);
            if (!name || name.toLowerCase() === "názov") {
                return;
            }

            const type = /^polievka/i.test(name) ? "Polievka" : "Hlavné jedlo";
            const allergensMatch = name.match(/\(\s*\d+(?:\s*,\s*\d+)*\s*\)\s*$/);
            const allergens = allergensMatch ? allergensMatch[0].replace(/[()\s]/g, "") : "";
            if (allergensMatch) {
                name = name.slice(0, allergensMatch.index);
            }

            const weights = name.match(/\d+(?:[,.]\d+)?\s*(?:kg|g|ml|l)\b/gi) || [];
            name = name.replace(/\d+(?:[,.]\d+)?\s*(?:kg|g|ml|l)\b/gi, "");
            name = name.replace(/^polievka\s*:\s*/i, "").replace(/^[IVX]+\.\s*/, "");

            items.push({
                type: type,
                name: clean(name),
                price: price,
                allergens: allergens,
                weight: weights.join(" + ")
            });
        });

        if (items.length) {
            days.push({ day: day, date: date, items: items });
        }
    });

    return days;
}
