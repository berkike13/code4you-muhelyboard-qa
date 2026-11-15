# MűhelyBoard – teljesítményteszt-terv (L16)

## Cél és hatókör

- Saját gépen, kizárólag `http://127.0.0.1:4175` alatt futó alkalmazás.
- Csak `muhelyboard_test` adatbázis, 60 mesterséges feladat, 1 előre meghatározott tesztfiók.
- Szenárió 1: smoke – 1 virtuális felhasználó, 3 ismétlés.
- Szenárió 2: kisméretű load – 3 virtuális felhasználó, 15 másodperc.
- Nincs külső célpont, nincs DDoS, nincs tetszőlegesen növelhető terhelés.

## Mérőszámok

| Mérőszám | Jelentés | Kezdeti elfogadási feltétel |
|---|---|---|
| `http_req_duration` p(95) | kérések 95. percentilis időtartama | smoke 1500 ms alatt; load-lista 1200 ms alatt |
| `http_req_failed` | sikertelen HTTP-válaszok aránya | 1% alatt |
| `checks` | összes ellenőrzés sikeraránya | 99% felett |
| `http_reqs` | teljes kérésszám | trend/összehasonlítás, nem önálló pass/fail |

**A küszöbök oktatási kiindulóértékek, nem szerződéses SLA-k.** Első futtatás után rögzítsük a bázist, azonos hardver- és adatkörülmények között hasonlítsunk. Ha indokolt a módosítás, dokumentáltan és *nem a piros eredmény elrejtése érdekében* változtatjuk meg.

## Indítás és megállás

1. `APP_ENV=test`, `DB_NAME=muhelyboard_test`, `PORT=4175` – ellenőrzött teszt DB.
2. `node tools/prepare-perf-db.js` – 60 fiktív adat.
3. `npm start` – helyi Express.
4. Smoke sikeres, majd kisméretű load; hibánál leállítás és elemzés.
5. Futtatási eredmény, dátum, verzió, hardver, küszöb, hibák dokumentálása.

## Eredménykritérium

A teszt **nem** bizonyít internetes skálázhatóságot, nagy terhelést vagy a produkciós minőséget. Csak az adott helyi konfiguráció adott terhelés melletti eredménye.
