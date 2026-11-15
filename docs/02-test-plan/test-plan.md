# TP-MB-001 – MűhelyBoard tesztterv (első állapot)

- **Cél:** a feladatkezelés, jogosultságok, állapotok és az aktuális listán belüli rendezés specifikált működésének ellenőrzése.
- **Előfeltétel:** ismert kódverzió, futó fejlesztői rendszer, elkülönített teszt-DB.
- **Szintek:** unit, API, valódi adatbázis-integráció, UI és E2E; későbbi leckevezetéssel.
- **Teszttechnika:** határérték, ekvivalenciaosztály, döntési tábla, állapotátmenet, kockázatalapú célzás.
- **Tesztadatok:** `admin`, `anna`, `nezelo`; 2/3/80/81 kódpontos címek; saját és más tulajdonában álló feladatok.
- **Környezet:** Windows + Node.js LTS + Laragon/MySQL; az automatizált tesztek saját `muhelyboard_test` DB-t használnak.
- **Kilépési kritérium:** tervezett kritikus ellenőrzések sikeresek, nyitott hibák és maradékkockázatok dokumentáltak.
- **Jelentés:** környezet, parancs, commit, futtatási időpont, PASS/FAIL/BLOCKED/NOT RUN, hibajegyek, bizonyítékok.
- **Korlát:** a jelen lecke `check:core` parancsa nem helyettesíti az igazi MySQL-, API- vagy E2E-integrációs tesztet.
