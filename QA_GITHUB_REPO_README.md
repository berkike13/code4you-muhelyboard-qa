# MűhelyBoard – belső Code4You tesztkörnyezet

**Privát minőségbiztosítási repository**, nem diákoknak kiosztandó letöltési csomag. A tanulók minden fájlt a Code4You leckék kódblokkjai alapján készítenek el.

Ez az ellenőrzési munkapéldány a 18 leckéből újrajátszott L18 állapotot tartalmazza. A forrás állapota önmagában NEM igazolja a tesztek sikeres futását.

## Első futás

A `.github/workflows/muhelyboard-ci.yml` futtatja a unit, API, MySQL, security, UI és E2E teszteket Node.js 24 és ideiglenes MySQL 8 szolgáltatással. Az első futásban lockfájlt generál, majd `npm ci`-val telepít. A lockfájlt artifactként menti; sikeres ellenőrzés után azt külön commitolni kell, a workflow pedig kizárólag `npm ci`-ra szigorítandó.

A jelszó kizárólag a GitHub Actions ideiglenes, izolált MySQL konténerére vonatkozik. Ne tölts fel `.env` fájlt, fejlesztői valódi jelszót vagy valódi tanulói adatokat.

## További ellenőrzések

A terhelési teszt (`k6`) és a kézi UAT külön ellenőrzési kapu, nem automatikus része az alapesetben lefutó CI-nek. Az eredményeket csak valódi futtatás után szabad késznek jelölni.
