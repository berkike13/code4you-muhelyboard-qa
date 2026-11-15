# BUG-017 – Hibajegy és újratesztelési jegyzőkönyv (gyakorló sablon)

- Hibaazonosító: BUG-017
- Követelmény: REQ-TASK-001 – trim után 3–80 Unicode-kódpont
- Prioritás: magas (üzleti validáció sérül)
- Projektverzió / commit: __________________
- Felhasználói történet: __________________
- Környezet: VS Code, Node 24, helyi MűhelyBoard

## Reprodukálási lépések

1. A tesztágon (nem a `main` ágon) változtassuk a `backend/domain.js` `size < 3` ellenőrzését `size < 2`-re.
2. Futtassuk: `npm run check:core` és `npm run test:unit`.
3. Figyeljük meg a kétkarakteres címre vonatkozó ellenőrzés hibáját.

- Tényleges eredmény: __________________
- Elvárt eredmény: a 2 karakteres cím elutasított.
- Hiba bizonyítéka: terminálnapló / CI run link: __________________
- Javítás commit: __________________
- Újratesztelés időpontja: __________________
- Célzott teszt új eredménye: PASS / FAIL / BLOCKED
- Teljes regresszió / CI új eredménye: PASS / FAIL / BLOCKED
- Lezárta: __________________

**A sablon nem végrehajtott javítási bizonyíték.** Egy piros és egy utána zöld logot tényleges futtatásból csatolj.
