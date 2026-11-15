# MűhelyBoard – valódi böngészős E2E tesztterv

## Cél és vizsgált rendszer

Böngésző → Express API → MySQL tesztadatbázis teljes üzleti útvonalának ellenőrzése.
Az L11 mockolt UI-tesztjeivel szemben **nincs route-mock**.
Az alkalmazás helyben a 4174-es porton fut, csak a `muhelyboard_test` adatbázishoz kapcsolódik.

## Tesztkörnyezet és előfeltételek

- Laragon MySQL elindítva; `npm run db:setup` korábban létrehozta az adatbázisokat.
- A projekt `.env` fájljában `DB_HOST`, `DB_USER`, `DB_PASSWORD` helyes.
- A Playwright-konfiguráció **felülírja** `APP_ENV=test`, `DB_NAME=muhelyboard_test`, `PORT=4174` értékeket.
- A teszt-helper a tényleges kapcsolatról `SELECT DATABASE()` ellenőrzést végez.
- A tesztek sorosan futnak. Minden teszt előtt kizárólag a tesztadatbázis adatai állnak vissza.

## Követelmény–teszt megfeleltetés

| Azonosító | Követelmény | E2E-vizsgálat | Bizonyíték |
|---|---|---|---|
| REQ-AUTH-001 | Hitelesítés, szerepkör | E2E-01 | UI és HTTP-válasz |
| REQ-TASK-001 | Új feladat létrehozása | E2E-02 | UI-kártya + valós SQL SELECT |
| REQ-STATE-001 | Megengedett státuszváltás naplózva | E2E-03 | UI + `task_events` SQL |
| REQ-AUTH-002 | Viewer nem írhat | E2E-04 | Nincs UI-form, 403 + DB 0 rekord |
| REQ-ARCHIVE-001 | Admin soft delete | E2E-05 | UI-eltűnés + `archived_at` nem NULL |

## Kilépési feltételek

Az öt E2E-eset sikeres, a teszt-adatbázis védelme igazolt, a fejlesztői adatbázis
érintetlen. Hibánál Playwright trace és képernyőkép készül; a hibajegyhez csatoljuk.
Az E2E nem váltja ki az L08/L09 API- és DB-teszteket, csak kiegészíti azokat.

## Veszélyek és megelőzés

- Nem futtatunk adat-visszaállító tesztet éles vagy fejlesztői adatbázison.
- Nem használunk éles személyes adatot, csak véletlenül sem létező tesztazonosságokat.
- A teszt-port kizárólag 127.0.0.1 címen érhető el.
- Sikertelen SQL-kapcsolat esetén a tesztet pirosnak tekintjük, nem mockoljuk meg.
- A tesztadatbázis közös állapotát soros futtatással védjük a versenyhelyzetektől.
