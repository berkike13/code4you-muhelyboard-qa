# MűhelyBoard – megrendelői elfogadási kritériumok

Projekt: MűhelyBoard; kiadásjelölt: RC-1; környezet: helyi fejlesztői próba.
A szereplők fiktívek; a valós személyneveket az elfogadó alkalommal kell rögzíteni.

| Azonosító | Üzleti igény | Objektíven ellenőrizhető elfogadási feltétel | Súly |
|---|---|---|---|
| AC-01 | A csapattag tud feladatot felvenni | `member` 3–80 kódpontos címmel új feladatot hoz létre és látja a listában | Kritikus |
| AC-02 | A feladatokat követni lehet | A TODO → IN_PROGRESS → DONE sorrend a UI-n megvalósítható | Kritikus |
| AC-03 | A keresés segíti a napi munkát | Részleges címkeresésre csak a megfelelő feladatok jelennek meg | Magas |
| AC-04 | A felelősségek elválnak | `viewer` olvas, de nem hoz létre és nem módosít feladatot | Kritikus |
| AC-05 | Az admin rendet tud tenni | Az admin archiválhat, a feladat eltűnik az aktív listából | Magas |
| AC-06 | A téves adatok elutasíthatók | Két kódpontos vagy kizárólag szóközös címet nem lehet sikeresen menteni | Magas |
| AC-07 | A felület használható kisméretű képernyőn | 375 px szélességnél az űrlap és a kártyák elérhetők, nincs kilógás | Magas |
| AC-08 | A felhasználó érti a műveletek eredményét | Mentéskor, hibás bejelentkezéskor és üres listánál olvasható visszajelzés van | Magas |

## Előzetesen egyeztetendő

- Az elfogadó személy a PO/megrendelő szerepkörű résztvevő.
- A cél nem a képernyőkép egyezése, hanem az üzleti igény teljesülése.
- Kritikus hibával a kiadásjelölt nem fogadható el.
- A környezetben kizárólag fiktív tesztfelhasználók és tesztfeladatok szerepelhetnek.
- A tényleges elfogadás dátumát és a döntést a résztvevők írják be; üres minta nem számít jóváhagyásnak.
