# MűhelyBoard – kézi UI-tesztjegyzék (L10)

Állapot: TERVEZETT / NOT RUN. A PASS/FAIL csak valódi futtatás után adható meg.
Projektverzió / Git commit: __________________
Dátum, tesztelő, böngésző és verzió: __________________
Képernyőméret / zoom: __________________
Környezet: http://127.0.0.1:3000 / muhelyboard_dev
Tesztadatok: saját helyi demo felhasználók; jelszavakat ne írj a jegyzőkönyvbe.

| TC | Művelet | Elvárt viselkedés | Státusz | Bizonyíték / hibajegy |
|---|---|---|---|---|
| UI-01 | Oldal megnyitása bejelentkezés nélkül | Login-űrlap; feladatlista nem látható | NOT RUN | |
| UI-02 | Hibás jelszóval belépés | Hibaüzenet; nincs belépés | NOT RUN | |
| UI-03 | `anna` sikeres belépése | Szerep és feladatlista megjelenik | NOT RUN | |
| UI-04 | Kétkarakteres feladatcím mentése | Elutasítás, érthető visszajelzés | NOT RUN | |
| UI-05 | Háromkarakteres feladatcím mentése | Új feladat látható; nincs téves validációs hiba | NOT RUN | |
| UI-06 | 80/81 Unicode-kódpontos cím határa | 80 elfogadható; 81 elutasított | NOT RUN | |
| UI-07 | Új feladat átnevezése | Helyes új cím jelenik meg | NOT RUN | |
| UI-08 | TODO → IN_PROGRESS → DONE váltás | A kártya státusza követi a lépéseket | NOT RUN | |
| UI-09 | Részleges, vegyes kis-/nagybetűs keresés | A megfelelő címek megjelennek | NOT RUN | |
| UI-10 | Állapot + prioritás kombinált szűrés | Csak az összes feltételnek megfelelő feladatok | NOT RUN | |
| UI-11 | Prioritási rendezés, majd visszaváltás | HIGH → MEDIUM → LOW; újra legújabb elöl | NOT RUN | |
| UI-12 | Nulla találatot adó keresés | Olvasható üresállapot-szöveg | NOT RUN | |
| UI-13 | `nezelo` belépése | Nincs újfeladat/szerkesztés/archiválás gomb | NOT RUN | |
| UI-14 | `admin` archiválása | Kártya eltűnik a normál listából | NOT RUN | |
| UI-15 | Kijelentkezés | Login-űrlap visszatér, védett kártyák nem láthatók | NOT RUN | |
| UI-16 | 375 px nézet + 200% zoom | Nincs vízszintes oldal-kilógás vagy elvesző vezérlő | NOT RUN | |
| UI-17 | Tab / Shift+Tab / Enter / Escape | Logikus fókuszsorrend; vezérlők működnek | NOT RUN | |
| UI-18 | Külső HTML-szerű cím megjelenítése | A cím szövegként látható, HTML nem fut le | NOT RUN | |

Naplózási szabály: minden FAIL mellé reprodukciós lépések, tényleges és várt eredmény,
képernyőkép, Network-kérés vagy konzol-nyom (személyes és titkos adatok nélkül).
BLOCKED: ha a környezet nem tesztelhető. NOT RUN: ha nem hajtottad végre.
A vizuális ellenőrzés és a kézi akadálymentességi próba nem helyettesíti az L12 automatizált méréseit.
