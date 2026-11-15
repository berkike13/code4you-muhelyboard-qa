# MűhelyBoard – egyszerűsített fenyegetésmodell (L15)

**Hatókör:** helyi oktatási MűhelyBoard, `127.0.0.1`, mesterséges felhasználók és adatok.
**Nem hatókör:** publikus, internetre kitett rendszer, DDoS-védelem, valódi személyes adatok.

| ID | Védendő érték és támadási felület | Kockázat | Kontroll | Bizonyító teszt |
|---|---|---|---|---|
| TH-01 | Munkamenet, cookie | Névtelen hozzáférés | 401, HttpOnly, SameSite | SEC-01 |
| TH-02 | Feladatok, POST/PATCH | Jogosulatlan módosítás / IDOR | Szerveroldali szerepkör és tulajdonos | SEC-02 |
| TH-03 | API SQL-szűrők | SQL-injekciós értelmezés | Paraméterezett lekérdezés | SEC-03 |
| TH-04 | Megjelenített cím | XSS | `textContent`, sosem `innerHTML` | SEC-03 + L11 UI |
| TH-05 | JSON-alkalmazás | Hibás és túl nagy kérés | JSON parser és 32kb limit | SEC-03 |

## Megmaradó kockázatok

- A munkamenetek csak memóriában élnek, nincs fiókzárolás, nincs terhelés elleni védelem.
- Nincs külön automatikus dependency-sebezhetőségi vizsgálat; bevezetés előtt szükséges.
- SameSite-cookie önmagában nem általános CSRF-bizonyíték; az alkalmazás internetre nem telepíthető változatlanul.
- A jogosultsági ellenőrzés nem teljes körű biztonsági audit, az `npm audit` és szakértői review kiegészítő eszköz.

## Tiltások

Csak `muhelyboard_test` tesztadatbázison futtass; külső domaint, intézményi szervert vagy élő felhasználót ne vizsgálj. A tesztadatok előállítása és törlése kizárólag az L09 `assertTestDatabase()` kontrolljával történhet.
