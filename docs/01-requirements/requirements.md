# MűhelyBoard – követelménykatalógus (v1)

**Forrás:** Code4You L02. **Státusz:** egyeztetett oktatási szerződés; futtatási eredmény még nincs.

| ID | Szabály | Elfogadási feltétel |
|---|---|---|
| REQ-TASK-001 | Cím | `trim()` után 3–80 Unicode-kódpont; hibás bemenet 400 és nincs mentés; siker 201 |
| REQ-STATUS-001 | Állapot | TODO→IN_PROGRESS, IN_PROGRESS→DONE, DONE→IN_PROGRESS; ugyanaz a státusz no-op, egyéb tiltás 409 |
| REQ-SEARCH-001 | Keresés | Cím részszövege, kis- és nagybetűtől függetlenül, opcionális státusz/prioritás szűrés |
| REQ-AUTH-001 | Jogosultság | viewer csak olvas; member létrehoz és sajátot módosít; admin mindent módosít és archivál |
| REQ-SORT-001 | Rendezés | Az aktuális legfeljebb 100 legújabb szűrt találat `priority` módban HIGH→MEDIUM→LOW, azonos prioritás esetén nagyobb id előbb; `newest` az alapértelmezés; ismeretlen sort=400 |
| REQ-LOGIN-001 | Munkamenet | Bejelentkezés, kijelentkezés, írási művelet csak jogosult belépett felhasználóval |
| NFR-DATA-01 | Izoláció | Fejlesztői DB: `muhelyboard_dev`; teszt DB: `muhelyboard_test` |
| NFR-SEC-01 | Adatkezelés | Paraméterezett SQL; felhasználói szöveg `textContent`-tel jelenik meg |
| NFR-A11Y-01 | UI | Űrlapcímke, fókusz, billentyűzet, érthető hiba/üres állapot |

**Adatszabály:** az „egy karakter” Unicode-kódpontot jelent; az összetett emoji több kódpont lehet. Adatbázis `utf8mb4`.

**Nem tartozik a tanműhelybe:** publikus éles üzem, e-mail küldés, külső fizetés, OAuth; a biztonság és a teljesítmény csak ellenőrzött, izolált környezetben tanulható.
