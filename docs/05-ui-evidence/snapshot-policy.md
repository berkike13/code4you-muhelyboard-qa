# Vizuális regresszió és akadálymentesség – ellenőrzési szabályok

## Miért van szükség jóváhagyott alapképre?

A Playwright `toHaveScreenshot()` képet hasonlít egy korábban elfogadott képpel.
Az alapállapotot **nem készítjük el a tanuló helyett**, hanem a tanuló a saját, ismert
konfigurációjú gépén készíti el, szakmailag ellenőrzi, majd Gitbe menti.
A snapshot **bináris teszteredmény**, nem letöltendő forrásprojekt vagy Code4You-csomag.

## Baseline előállítása és elfogadása

1. Egyeztesd a Node.js, Chromium, Playwright és az operációs rendszer verzióját.
2. A `muhelyboard` gyökérben futtasd: `npx playwright test tests/ui/board.visual.ui.spec.js --update-snapshots`.
3. Nyisd meg a generált `tests/ui/board.visual.ui.spec.js-snapshots/` könyvtárat.
4. Nézd át a desktop, mobil és üres lista képet. Ellenőrizd a címet, kártyákat, tördelést.
5. **Csak szakmailag helyes látványt** fogadj el referenciaként; a hibás képet ne hagyd jóvá.
6. A jóváhagyott képeket és ezt a szabályzatot add Githez. A `test-results/` maradjon `.gitignore`-ban.
7. Ezt követően futtasd ismét a teszteket `--update-snapshots` nélkül.

## Mi történik eltérésnél?

A teszt hibát ad, és külön különbségképet készíthet. Először keresd meg a változás okát:
- tudatos UI-fejlesztés történt;
- véletlen CSS-módosítás van;
- nem azonos a tesztkörnyezet;
- hiányzik a Bootstrap CDN-stíluslap;
- eltérő betűkészlet vagy más képernyőméretet használsz.

A baseline-okat **nem frissítjük automatikusan azért, hogy a teszt zöld legyen**.
A hibajavítást és a jóváhagyást lehetőség szerint két külön személy ellenőrizze.

## Akadálymentesség – az axe nem lát mindent

Az axe géppel felismerhető hibákat keres; nem bizonyít teljes WCAG-megfelelést.
Kézzel is próbáld ki a Tab-sorrendet, fókusz láthatóságát, 200%-os nagyítást,
megérthető címkéket és az eltérő hibajelzések értelmezhetőségét.
A színt ne használd egyetlen információhordozóként.

## Bizonyíték

A tesztjegyzőkönyvben szerepeljen: futtatási dátum, környezet, Git-azonosító,
tesztnév, siker/hiba, riport helye, és szükség esetén hibajegy.
