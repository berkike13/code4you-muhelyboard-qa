# EXPL-01 – Kézi feltáró tesztelési charter

Állapot: TERVEZETT / NOT RUN
Időkeret: 25 perc. Ez tervezett timebox, nem bizonyított futási idő.
Cél: a feladatkártyák, keresés, rendezés és állapotváltás olyan hibáit keresni,
amelyeket az előre felsorolt tesztesetek még nem fednek le.
Környezet: MűhelyBoard dev, helyi MySQL, Chrome vagy Edge; demo `anna` / `nezelo` / `admin`.
Nem cél: idegen hálózat terhelése, valódi felhasználói adatok, jelszavak megjelenítése.

Kezdő útvonal (ötlet, nem kész megoldás):
- Üres lista, nulla találat, sok egymás utáni kattintás, két tab különböző állapotban.
- Kis és nagybetű, speciális karakter, hosszú cím, emoji, vezető/záró szóköz.
- Állapot és prioritás szűrő kombinálása, majd rendezés módosítása.
- Kijelentkezés vagy munkamenet-váltás után a képernyő frissítése.
- 375 px mobilnézet, 200% zoom, billentyűzetes navigáció.

Megfigyelési napló (tényleges futtatáskor töltsd ki):
| Idő | Útvonal / tesztötlet | Tény / bizonyíték | Új kockázat | Jegy |
|---|---|---|---|---|
| --:-- | indulás | NOT RUN | – | – |
| --:-- | ... | ... | ... | ... |

Lezárás / debrief:
1. Melyik vizsgálat adott új információt a rendszerről?
2. Mi bizonyult hibának, mi követelményhiánynak és mi csupán fejlesztési ötletnek?
3. Melyik felfedezett esetet érdemes állandó regressziós tesztté alakítani?
4. Mely bizonyítékok hiányoznak a döntéshez?
