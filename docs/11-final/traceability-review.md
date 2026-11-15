# MűhelyBoard – követelmény–teszt nyomon követés és végső ellenőrzés

A táblázat a tényleges MűhelyBoard **funkciókövetelményeit** kapcsolja a tesztekhez. A 27 tervezési szintű tanulási eredmény külön Code4You mesterterv/mátrix alapján vizsgálandó.

| Követelmény | Unit | API/DB | UI/E2E | Dokumentáció/elfogadás |
|---|---|---|---|---|
| REQ-TASK-001 – cím 3–80 | domain.test.js | api.mock.test.js, tasks.db.test.js | board.ui.spec.js | AC-01, határérték-terv |
| REQ-STATUS-001 – állapotgép | domain.test.js | tasks.db.test.js | board.e2e.spec.js | AC-04, eseménynapló |
| REQ-AUTH-001 – szerepkör | auth.test.js | security.db.test.js | board.e2e.spec.js | AC-06, kockázat |
| REQ-LOGIN-001 – session | auth.test.js | api.mock.test.js | board.e2e.spec.js | AC-05, munkamenet |
| REQ-SEARCH-001 – keresés | domain/logika ahol releváns | tasks.db.test.js | board.ui.spec.js | AC-03 |
| REQ-SORT-001 – rendezés | sorting.test.js | api.mock.test.js | board.ui.spec.js | AC-07 |
| NFR-SEC-01 – SQL + DOM | domain/auth | security.db.test.js | board.a11y.ui.spec.js + kézi DOM-vizsgálat | threat-model.md |
| NFR-A11Y-01 – hozzáférhetőség | – | – | board.a11y.ui.spec.js + kézi | L12 jelentés |
| NFR-DATA-01 – izoláció | – | testDb.js védelme, DB tesztek | E2E config | CI környezeti napló |

## Kötelező nyitott kérdések kiadás előtt

- Volt olyan követelmény, amelyre egyetlen ténylegesen futtatott ellenőrzés sincs?
- Melyik teszt környezetfüggő / hibás / flakey, és van-e reprodukciója?
- Melyik UAT-szituáció kapott BLOCKED állapotot?
- Melyik CI-run bizonyíték és melyik k6-mérés tartozik az RC-1-hez?
- Mik a megmaradó biztonsági és teljesítménykockázatok?
- Az önálló zárófeladatban keletkezett új üzleti szabályok a mátrixba is bekerültek?

A hiányzó bizonyítékot nem lehet „zöldnek feltételezni”. Eltérésnél a követelmény / tesztterv / javítási feladat változik.
