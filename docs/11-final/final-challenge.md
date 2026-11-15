# Önálló záró műhelyfeladat – opcionális feladathatáridő

## Kiindulás

A MűhelyBoard feladatainak van címe, leírása, prioritása, státusza és tulajdonosa. A megrendelő most azt kéri, hogy minden feladathoz **opcionális határidőt** lehessen megadni. A meglévő adatoknak és felhasználói folyamatoknak továbbra is működniük kell.

## User story

**Feladatkezelő tagként** szeretnék egy feladatnak határidőt megadni és a listában látni, hogy mikorra esedékes, hogy a munkámat tervezni tudjam.

## Elfogadási kritériumok (minimum)

- **AC-DUE-01:** határidő nélküli régi feladat továbbra is menthető és megjelenik.
- **AC-DUE-02:** a határidő naptári dátum (`YYYY-MM-DD`), hibás dátum elutasítva.
- **AC-DUE-03:** a jogosult member saját feladatán és az admin feladaton módosíthatja a határidőt; viewer nem írhat.
- **AC-DUE-04:** az adat a MySQL-ben megmarad újraindítás után is.
- **AC-DUE-05:** a UI üres határidőnél érthető szöveget mutat, érvényesnél a napot; nincs HTML-injekció.
- **AC-DUE-06:** a korábbi cím-, státusz-, keresés- és archiválási funkciók nem romlanak el.

## Tervezési és tesztelési munka (megoldás nélkül)

1. Készíts követelmény- és kockázatelemzést, azonosíts bizonytalan döntéseket (pl. milyen időzóna, múltbeli dátum engedett-e).
2. Módosítsd az adatmodellt és a REST API-t, a korábbi adatok kompatibilitásának biztosításával.
3. Tervezz ekvivalenciaosztályokat, határértékeket, hibás dátumokat és jogosultsági teszteseteket.
4. Készíts unit, API/MySQL és UI-teszteket; legalább egy valós E2E-szituációt.
5. Teszteld a hibakezelést, XSS-szerű megjelenítést, a régi tesztek regresszióját.
6. Dokumentálj egy szándékosan talált hibát, retestet és a CI eredményét.
7. Készíts rövid, kitöltött UAT- és tesztzáró jegyzőkönyvet, bizonyítékokkal.

## Beadási eredmény

- Követelmény–teszt–hiba megfeleltetés és új tesztterv.
- Csak a ténylegesen módosított/felvett forrásfájlok, pontos útvonalakkal.
- Tesztfuttatási bizonyítékok és hibajegyek.
- Kockázati és kiadási döntési javaslat.

**Nem adunk megoldó kódot:** az önálló munka szakmai mércéje, hogy a tanuló a korábbi 17 állomás alapján saját maga tervezi és igazolja a megoldást.
