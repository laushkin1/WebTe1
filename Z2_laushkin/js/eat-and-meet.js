// Eat & Meet: each block from #day-1 to #day-7 contains .menu-details items.
function parseEatAndMeet(doc) {
    const menu = [];
    for (let day = 1; day <= 7; day++) {
        const block = doc.querySelector("#day-" + day);
        if (!block) continue;
        const items = [];
        block.querySelectorAll(".menu-details").forEach(function (row) {
            const description = row.querySelector(".desc");
            const heading = row.querySelector("h4");
            const price = row.querySelector(".price");
            if (!description || !heading) return;
            const allergens = description.querySelector("span");
            const name = description.cloneNode(true);
            name.querySelectorAll("span").forEach(function (span) { span.remove(); });
            const label = heading.textContent.trim();
            items.push({
                type: /^polievka/i.test(label) ? "Polievka" : /^menu/i.test(label) ? "Hlavné jedlo" : label,
                name: name.textContent.replace(/\s+/g, " ").trim(),
                price: price ? price.textContent.replace(/\s+/g, " ").trim() : "",
                allergens: allergens ? allergens.textContent.replace(/[()]/g, "").trim() : "",
                weight: ""
            });
        });
        menu.push({day: day, date: "", items: items});
    }
    return menu;
}
