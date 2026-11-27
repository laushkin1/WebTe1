# Z3 - Môj TODO List

**Autor:** Ivan Laushkin  
**Štúdium:** Aplikovaná informatika, 3. ročník  
**Cvičenie:** pondelok o 13:00  
**Web:** [https://webte1.fei.stuba.sk/~xlaushkin/Z3_laushkin/index.html](https://webte1.fei.stuba.sk/~xlaushkin/Z3_laushkin/index.html)

## Obsah webu

Môj TODO List je osobný plánovač so zoznamom úloh a mesačným, týždenným a denným kalendárom. Úlohy sa dajú vytvárať, upravovať, dokončovať, znovu otvárať a odstraňovať. Zoznam podporuje vyhľadávanie podľa názvu, filtrovanie podľa stavu a zoradenie podľa termínov. Výber dátumu v kalendári predvyplní termín novej úlohy.

Úlohy sa ukladajú na univerzitnom serveri. Aplikácia pri otvorení načíta zoznam pre `xlaushkin`. Iný povolený identifikátor môžete zadať v hlavičke. Obnovenie ukážkových úloh nahradí obsah vybraného zoznamu piatimi úlohami.

## Inštalácia a spustenie

Vyžaduje sa Node.js 20.19+ alebo 22.12+ v podporovanej vetve a npm. Závislosti nainštalujete a aplikáciu spustíte týmito príkazmi v priečinku projektu.

```sh
npm ci
npm run dev
```

Otvorte adresu z terminálu, napríklad `http://localhost:5173`. Príkaz `npm run build` vytvorí zostavenie v priečinku `dist/`.

## Zdroje a licencie

- **Údaje o úlohách** poskytuje univerzitné REST API. Aplikácia s ním komunikuje priamo cez Fetch API. [Dokumentácia REST API](https://wt1zadanie.iolab.sk/docs).
- **Vue 3.5.42 (JavaScript)** má licenciu MIT. [Licencia](docs/vue-LICENSE.txt), [oficiálna dokumentácia](https://vuejs.org/).
- **Bootstrap 5.3.8 (CSS)** má licenciu MIT. [Licencia](docs/bootstrap-LICENSE.txt), [oficiálna stránka](https://getbootstrap.com/).
- **Bodoni Moda a DM Sans** sú priložené lokálne a majú licenciu SIL Open Font License 1.1. [Bodoni Moda](docs/bodoni-moda-OFL.txt), [DM Sans](docs/dm-sans-OFL.txt).
- **Vite 7.3.7 a @vitejs/plugin-vue 6.0.8** sa používajú pri vývoji a zostavení. Oba majú licenciu MIT. [Vite](docs/vite-LICENSE.md), [doplnok pre Vue](docs/vite-plugin-vue-LICENSE.txt).
- **Kalendár a favicon** sú vytvorené pre tento projekt. Fotografia plánovača vznikla pomocou OpenAI ImageGen. Vizuálnou inšpiráciou bol katalóg Zara. [Zara](https://www.zara.com/sk/).

## Použitie AI

Pri implementácii, úprave a kontrole projektu bol použitý AI nástroj **OpenAI Codex**. Pomáhal s Vue, CSS, komunikáciou so serverom, dokumentáciou a testovaním. Za obsah a funkčnosť odovzdaného riešenia zodpovedá autor.
