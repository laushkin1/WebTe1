// FIIT Food stores days and meals in nested lists.
function parseFiitFood(doc) {
    const days = [];
    const dayNames = ["pondelok", "utorok", "streda", "štvrtok", "piatok", "sobota", "nedeľa"];

    function clean(text) {
        return text.replace(/\s+/g, " ").trim();
    }

    doc.querySelectorAll("#fiit-food .daily-offer .day-title").forEach(function (heading) {
        const title = clean(heading.textContent).toLowerCase();
        const day = dayNames.indexOf(title.split(",")[0]) + 1;
        const dateMatch = title.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
        if (!day) {
            return;
        }

        const date = dateMatch
            ? dateMatch[3] + "-" + dateMatch[2].padStart(2, "0") + "-" + dateMatch[1].padStart(2, "0")
            : "";
        const items = [];

        heading.parentElement.querySelectorAll(".day-offer > li").forEach(function (row) {
            const label = row.querySelector(".brand:not(.price)");
            const priceNode = row.querySelector(".price");
            const type = label && clean(label.textContent) === "P." ? "Polievka" : "Hlavné jedlo";
            const price = priceNode ? clean(priceNode.textContent) : "";

            // Remove the meal number and price from a copy to preserve the source document.
            const copy = row.cloneNode(true);
            copy.querySelectorAll(".brand").forEach(function (span) {
                span.remove();
            });
            let name = clean(copy.textContent);
            if (!name || /zatvorené/i.test(name)) {
                return;
            }

            const allergensMatch = name.match(/\bA:\s*([\d,\s]*)/i);
            const allergens = allergensMatch ? allergensMatch[1].replace(/\s/g, "") : "";
            if (allergensMatch) {
                name = name.replace(allergensMatch[0], "");
            }

            const weights = name.match(/\d+(?:[,.]\d+)?\s*(?:kg|g|ml|l)\b/gi) || [];
            name = name.replace(/\d+(?:[,.]\d+)?\s*(?:kg|g|ml|l)\b/gi, "");
            name = name.replace(/,\s*(?=,|$|\()/g, "");

            items.push({
                type: type,
                name: clean(name),
                price: price,
                allergens: allergens,
                weight: weights.join(" + ")
            });
        });

        days.push({ day: day, date: date, items: items });
    });

    return days;
}
