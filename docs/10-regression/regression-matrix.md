# MűhelyBoard – regressziós ellenőrző mátrix (L17)

| Változás | Kockázat | Kötelező bizonyító csomag | Milyen hibát keresünk? |
|---|---|---|---|
| `backend/domain.js` címvalidáció | Téves értéktartomány | `check:core`, `test:unit` | 2/3 és 80/81 karakter határa |
| `backend/services/taskCreation.js` | Sérült feladatlétrehozás | Unit + mockolt API + valós DB | 400/201 és mentési mellékhatás |
| `backend/app.js` jogosultság | IDOR, 401/403 rosszul működik | DB integration + security | Unauthorized write, DB változás |
| `backend/repositories` | Hibás SQL vagy tranzakció | Valódi MySQL-integráció | Esemény/rekord konzisztencia |
| `frontend/app.js` | UI-gomb vagy DOM regresszió | UI + E2E | Hibás megjelenés/kattintás |
| `frontend/styles.css` | Vizuális regresszió | Kézi UI + jóváhagyott vizuális snapshot | Elcsúszás, olvashatatlan cím |
| `.github/workflows/` | Hibás automatikus ellenőrzés | Pull request, Actions log | Nem futott teszt vagy piros pipeline |

**Alapelv:** a mátrix nem mentesít a szélesebb teljes regresszió alól. A változással érintett részhez mindig legyen gyors, célzott teszt és ismétlődő teljes ellenőrzés.

## Minőségi kapuk

1. Követelmény és változásazonosító ismert.
2. Hibát visszaadó teszt képes a hiba tényleges kimutatására.
3. Javított kód: célzott és releváns regressziós tesztek PASS.
4. CI-eredmény dokumentálva, nyitott blocker nincs.
5. Kiadási döntést az üzleti felelős hozza, nem a tesztfuttató.

**Vizuális baseline:** a Windowson generált screenshotokat nem tekintjük automatikusan Linux CI-hez alkalmasnak. A CI most csak funkcionális és axe-alapú UI-teszteket futtat. Vizuális screenshot-kapu csak egységes, jóváhagyott CI-környezeti baseline után vezethető be.
