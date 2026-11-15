# GitHub Actions – tanműhely futtatási és bizonyítékgyűjtési útmutató

## Előfeltétel

- A teljes `muhelyboard` projekt saját gépen felépítve az L01–L17 leckék alapján.
- `package-lock.json` helyi, tényleges `npm install` után létrejött, **commitolva**.
- `.env` és `node_modules` **nincs** a Gitben; `.gitignore` védi.
- Első sikeres helyi `npm run check:core` és legalább unit teszt.
- GitHub-repository saját vagy oktatási fiókon; nem kész ZIP feltöltés, hanem saját kód Git-push.

## Pipeline sorrend

1. checkout + Node24 + `npm ci` (nem módosítja a lockot)
2. MySQL service 8.0 és `db:setup`
3. check:core, unit, mock API, valódi DB, security
4. Chromium telepítés, funkcionális UI + axe, valódi E2E
5. hibák esetén trace/screenshot/HTML riport feltöltés (`if: always()`)

A MySQL-jelszó **kizárólag az eldobható oktatási CI-adatbázisé**. Éles hozzáférést soha nem írunk workflow-ba. A vizuális snapshotokat csak egy későbbi, egységes CI baseline birtokában tesszük automatikus feltétellé.

## Hogyan értelmezd a piros futást?

- Telepítés hibája → Node/npm/lockfile vagy regiszter-elérés
- MySQL indítás/health → service problémája, nem biztosan üzleti kódhiba
- Unit FAIL → kód és egységteszt vizsgálata
- DB FAIL → jogosultság, séma, testadat visszaállítása
- E2E FAIL → Playwright trace, backend és SQL környezet
- Kiadási kapu → csak érvényes bizonyíték és elfogadott kockázatok után

## Megőrzendő bizonyíték

Repository URL: __________; branch / commit: __________; CI run URL: __________; dátum: __________; hibás/sikeres lépések: __________; hibajegy azonosító: __________; javító commit: __________.
