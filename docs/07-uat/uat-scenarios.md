# MűhelyBoard – UAT forgatókönyvek

Környezet: `muhelyboard_dev`, localhost:3000, Laragon MySQL.
Kiinduló felhasználók: admin, anna (member), nezelo (viewer); jelszavak csak helyi `.env`-ben.
A kezdő adatok a próba előtt egyeztetendők. Más tesztelő egy időben ne módosítsa ugyanazt a rekordot.

## UAT-01 – Csapattag új feladatot készít (AC-01, AC-06)

Előfeltétel: `anna` be van jelentkezve, a feladat neve még nem szerepel.
Lépések:
1. Az „Új feladat” panelben cím: „UAT kártya 01”, leírás: „Ügyfélpróba”.
2. Válassz „Magas” prioritást; kattints „Feladat létrehozása”.
3. Keresd a feladatot a kártyák között; ellenőrizd a címét, prioritását.
4. Próbálj kétszereplős címet („AB”) beírni, majd menteni.
Várt: az első feladat létrejön; a második nem jelenik meg sikeres mentésként.
Eredmény: [ ] PASS [ ] FAIL [ ] BLOCKED. Bizonyíték / hibajegy: __________

## UAT-02 – Egy feladat életútja (AC-02)

Előfeltétel: `anna` saját, TODO állapotú tesztfeladattal rendelkezik.
Lépések:
1. Keresd meg a saját feladat kártyáját.
2. Kattints az „Állapot: IN_PROGRESS” gombra.
3. Ellenőrizd az IN_PROGRESS megjelenést.
4. Kattints az „Állapot: DONE” gombra.
Várt: a státusz a megengedett sorrendben változik, érthető visszajelzéssel.
Eredmény: [ ] PASS [ ] FAIL [ ] BLOCKED. Bizonyíték / hibajegy: __________

## UAT-03 – Szűrés és üres lista (AC-03, AC-08)

Előfeltétel: több különböző című feladat van.
Lépések:
1. Írj a „Keresés a címben” mezőbe egy meglévő címrészletet, kattints „Szűrés”.
2. Ellenőrizd, hogy csak releváns kártyák maradtak.
3. Keress egy biztosan nem létező mintára, például „UAT-NINCS-2026”.
Várt: releváns találat, majd egyértelmű „Nincs a szűrésnek megfelelő feladat.” üzenet.
Eredmény: [ ] PASS [ ] FAIL [ ] BLOCKED. Bizonyíték / hibajegy: __________

## UAT-04 – Megfigyelő szerepkör (AC-04)

Előfeltétel: kijelentkezett állapot, `nezelo` hitelesítő adatai rendelkezésre állnak.
Lépések:
1. Jelentkezz be `nezelo` felhasználóval.
2. Nézd meg a kártyalistát és a műveleti gombokat.
3. Ellenőrizd, van-e feladatfelvételi vagy módosítási lehetőség.
Várt: olvasni/szűrni lehet, de létrehozás/módosítás/archiválás nem érhető el.
Eredmény: [ ] PASS [ ] FAIL [ ] BLOCKED. Bizonyíték / hibajegy: __________

## UAT-05 – Adminisztrátori archiválás (AC-05)

Előfeltétel: admin és előre kijelölt, törölhető próba-feladat.
Lépések:
1. Jelentkezz be `admin` felhasználóval.
2. Keresd a törölhető próba-feladatot, kattints „Archiválás”.
3. Erősítsd meg a műveletet; ellenőrizd az aktív listát.
Várt: a feladat eltűnik az aktív listából; a megrendelő számára a művelet egyértelmű.
Eredmény: [ ] PASS [ ] FAIL [ ] BLOCKED. Bizonyíték / hibajegy: __________

## UAT-06 – Mobil és visszajelzések (AC-07, AC-08)

Előfeltétel: böngésző DevTools 375 px szélesség.
Lépések:
1. Jelentkezz be csapattagként, nézd át a navigációt és az űrlapot.
2. Ellenőrizd a gombok használhatóságát és a kártyák tördelését.
3. Próbálj hibás jelszót és nem található keresést is.
Várt: nincs vízszintes kilógás, a visszajelzések olvashatók és megérthetők.
Eredmény: [ ] PASS [ ] FAIL [ ] BLOCKED. Bizonyíték / hibajegy: __________
