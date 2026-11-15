# MűhelyBoard – RC-1 kiadási ellenőrzőlista

**Állapot:** előkészítés alatt, nem jóváhagyott kiadás.  
**Jelölés:** `[ ]` csak tényleges ellenőrzés után válhat `[x]`-szé.

- [ ] Követelménylista és tesztterv naprakész; nyitott kérdésekhez felelős és határidő van.
- [ ] Az összes szükséges projektfájl helyben létrehozva, `npm ci`/`npm install` megfelelő.
- [ ] 27/27 alapellenőrzés ténylegesen zöld.
- [ ] Unit, API/mock, MySQL, security, UI/axe, E2E saját környezetben végrehajtva.
- [ ] UI-bázisképek kézzel jóváhagyva, releváns regresszió sikeres.
- [ ] UAT-jegyzőkönyv valós elfogadó személlyel és döntéssel kitöltve.
- [ ] K6-eredményekben a mért p95, hiba- és sikerarány szerepel.
- [ ] CI-eredmény és azonosító commit/branch naplózva; piros futás javítva.
- [ ] A nyitott hibák súlyossága és üzleti kockázata ismert.
- [ ] Nincsenek valós jelszavak, személyes adatok vagy `.env` a Gitben.
- [ ] Kiadási döntés: elfogadó felelős, dátum és indoklás rögzítve.

**Figyelem:** az ellenőrzőlista nem helyettesíti a bizonyítékokat. A zöld automatizált tesztek önmagukban nem jelentik a megrendelő jóváhagyását.
