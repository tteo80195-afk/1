# Tinklas ir delsos kompensacija

## Pasirinkta schema

| Dalis | Reikšmė | Kodėl |
|---|---|---|
| Simuliacija | 60 Hz kliente ir serveryje, vienodas žingsnis | skirtingas žingsnis = nuolatiniai pataisymai |
| Įvestys į serverį | 60/s, pakete 3 paskutinės | pamestas paketas nieko nekainuoja |
| Būsenos klientui | 30/s, tik pokyčiai (delta), dvejetainės | ~10 žaidėjų × ~20 B × 30 ≈ 6–8 KB/s žaidėjui |
| Kitų žaidėjų rodymas | 66 ms praeityje (2 būsenos), auga iki 133 ms esant trukdžiams | 100 ms riba Valve variklyje likusi iš telefono modemų laikų |
| Savas veikėjas | rodomas iškart, serverio būsena perskaičiuojama iš nepatvirtintų įvesčių | valdymas nejaučia delsos |
| Paklaidos taisymas | < 0,3 m ištirpinama per 100 ms, > 2 m peršokama | |
| Pataikymai | serveris atsuka priešus į tai, ką matė puolėjas, **ne daugiau 150 ms** | |

`atsukimas = min(150 ms, puolejo RTT / 2 + rodymo delsa)`

## Kodėl artima kova kitokia nei šaudyklė
- Riot modelyje „iš už kampo“ išlendantis turi apie 141 ms pranašumą, o susišaudymus lemia 20–50 ms. Pas mus užmojis trunka 100–450 ms, todėl **delsą galima paslėpti užmojyje**: klientas pradeda užmojį iškart, serveris per tą laiką patvirtina. Tai didžiausias mūsų tinklo pranašumas; todėl nė vienas smūgis neturi trumpesnio nei 100 ms užmojo.
- Atsukama tik žala. **Sugriebimai ir pastūmimai** (apsivijimas, liežuvis, spyris) tikrinami pagal dabartinę serverio padėtį su +0,4 m atlaida, kitaip aukai atrodys, kad ją ištraukė iš už sienos.
- Gynyba palanki gynėjui: Atrama ir Kamuolys galioja nuo paspaudimo laiko aukos ekrane, iki 100 ms atgal.
- Nukovimas rodomas tik serveriui patvirtinus; pataikymo ženklas iškart (nepasitvirtinęs tyliai dingsta, žalos skaičius laukia serverio).

## Transportas
WebSocket (`ws`) pirmai versijai: veikia visur, paprastas. Trūkumas: TCP, pamestas paketas sustabdo kitus. Todėl siuntimas atskirtas viena sąsaja (`Transportas`), kad vėliau tiktų WebTransport ar WebRTC. Kritinis matavimas: 2 % nuostolių ir 100 ms RTT.

## Sąžiningumas
Serveris priima tik mygtukus ir kryptį, niekada padėties ar žalos. Ribos: ≤ 66 įvestys/s, krypties skaičius baigtinis. Priešai, kurių komanda negali matyti ar girdėti, klientui **nesiunčiami** (kartu apsaugo nuo „matymo kiaurai“).

Šaltiniai: https://technology.riotgames.com/node/111 · https://developer.valvesoftware.com/wiki/Interpolation · https://developer.valvesoftware.com/wiki/Lag_Compensation. Valve serveris laiko 1 s istorijos; 150 ms riba yra mano sprendimas, kad auka nemirtų jau pasislėpusi.
