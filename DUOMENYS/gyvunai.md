# 10 gyvūnų kortelės

> Rašyta prieš pamatant Code rinkinį. Galioja kaip **judėjimo ir pojūčio taikiniai**; kovos skaičių tiesa yra `shared/animals.ts` ir `balansas.md`.

Duomenys: `gyvunai.json`. Vienetai: m, s, ms.

| Gyvūnas | Vaidmuo | Gyvybės | Spindulys × aukštis | Greitis (sprintas) | Iki 90 % | Stabdymas | Posūkis | Šuolis aukštyn / tolyn | Laipioja | Telpa siaurai |
|---|---|---|---|---|---|---|---|---|---|---|
| **Liūtas** | Puolėjas | 150 | 0,55 × 1,25 | 6,6 (9,5) | 260 ms | 1,6 m | 3,2 m | 1,5 / 6,5 m | ne | ne |
| **Kobra** | Persekiotojas | 115 | 0,3 × 0,55 | 6,2 | 90 ms | 0,3 m | 0,5 m | 0,5 / 2 m | 4,5 m/s | taip |
| **Anakonda** | Valdytojas | 205 | 0,45 × 0,65 | 5,2 | 350 ms | 0,8 m | 1,2 m | 0,3 / 1,5 m | 2,5 m/s | ne |
| **Poliarinė meška** | Sargas | 205 | 0,8 × 1,6 | 5,4 (8,6) | 1100 ms | 4,0 m | 5,5 m | 0,7 / 2,5 m | ne | ne |
| **Sakalas** | Žvalgas | 95 | 0,3 × 0,6 | 5,6 | 160 ms | 0,5 m | 4,0 m | 2,2 / 7 m | ne | taip |
| **Kengūra** | Puolėja | 125 | 0,45 × 1,5 | 7,0 (9,4) | 200 ms | 1,0 m | 2,0 m | 3,0 / 9 m | ne | ne |
| **Gorila** | Globėjas | 190 | 0,65 × 1,7 | 5,8 | 240 ms | 0,9 m | 1,0 m | 1,2 / 4 m | 3,2 m/s | ne |
| **Skunkas** | Valdytojas | 130 | 0,35 × 0,5 | 6,4 | 150 ms | 0,5 m | 0,8 m | 0,8 / 3 m | ne | taip |
| **Dygliakiaulė** | Sargė | 170 | 0,45 × 0,65 | 4,9 | 180 ms | 0,4 m | 0,5 m | 0,4 / 1,8 m | 2,0 m/s | ne |
| **Chameleonas** | Persekiotojas | 105 | 0,3 × 0,5 | 5,6 | 120 ms | 0,3 m | 0,4 m | 0,9 / 3 m | 4,0 m/s | taip |

## Liūtas · Puolėjas

**Įkvėpimas:** Liūtai puola iš pasalų trumpu spurtu, o ne ilgu vijimusi; medžioja grupe.

**Pagrindinis:** Letena, 21 žalos, ciklas 600 ms (180 užmojis / 80 aktyvu / 340 atsigavimas), 2,4 m, 90°, ≈ 35 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Šuolis | 39 | 320 ms | 9 s | 8 m | Šoka iki 8 m, pataikęs pargriauna 0,5 s. |
| Riaumojimas | – | 400 ms | 16 s | 9 m | 100° kūgis: nutraukia priešų užmojus, 3 s jų žala −25 %. |
| Medžioklės įsakas | – | 150 ms | 18 s | 20 m | Pažymi matomą priešą 5 s; bėgdama link jo komanda 15 % greitesnė. |
| **Karaliaus medžioklė** (ypatingas) | – | 500 ms | 100 energijos | 0 m | 6 s +20 % greičio, kiekvienas pataikymas atnaujina Šuolį. |

**Stiprybės:** pradeda kovą; baudžia vienišus. **Silpnybės:** po 3 s sprinto 2,5 s pavargęs; platus posūkis sprinte: apsuka jį kobra ir skunkas.

**Vienas prieš vieną įveikia:** Skunkas 80 %, Anakonda 62 %, Chameleonas 59 %. **Pralaimi:** Poliarinė meška 35 %, Dygliakiaulė 39 %, Gorila 41 %.

## Kobra · Persekiotojas

**Įkvėpimas:** Spjaudančios kobros taikosi į akis ir numato, kur taikinys bus po ~200 ms.

**Pagrindinis:** Kirtis, 17 žalos, ciklas 550 ms (130 užmojis / 60 aktyvu / 360 atsigavimas), 2,2 m, 40°, ≈ 31 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Nuodų spjūvis | 20 | 250 ms | 8 s | 14 m | Sviedinys 22 m/s; pataikius į galvą 1,2 s aptraukia vaizdą rūku. |
| Gobtas | – | 120 ms | 14 s | 4 m | 1,5 s žala iš priekio −50 %, artimi priešai 40 % lėtesni. |
| Išsinėrimas | – | 80 ms | 15 s | 5 m | Nusimeta odą: nuima nuodus ir lėtinimus, 5 m šuolis, lieka 3 s apgaulė. |
| **Karališka dozė** (ypatingas) | – | 400 ms | 100 energijos | 0 m | 8 s kiekvienas kirtis iškart deda 3 nuodų sluoksnius. |

**Stiprybės:** siauri keliai ir stačios sienos; nuodai veikia ir pasitraukus. **Silpnybės:** mažai gyvybių; ploto žala (trypimas, debesis) ją randa ir nematant.

**Vienas prieš vieną įveikia:** Anakonda 69 %. **Pralaimi:** Gorila 29 %, Chameleonas 31 %, Kengūra 32 %.

## Anakonda · Valdytojas

**Įkvėpimas:** Smauglių tyrimas (žiurkės ir smaugliai): arterinis spaudimas per 6 s krito perpus; veikia kraujotaką, ne kvėpavimą.

**Pagrindinis:** Galvos smūgis, 22 žalos, ciklas 700 ms (220 užmojis / 80 aktyvu / 400 atsigavimas), 3,2 m, 35°, ≈ 31 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Apsivijimas | 42 | 380 ms | 13 s | 5 m | Laiko 1,6 s ir spaudžia. Nutraukiama, jei anakonda per tą laiką gauna 40 žalos. |
| Dumblo duobė | – | 250 ms | 17 s | 10 m | 4 m spindulio, 6 s: priešai 35 % lėtesni, anakonda jame beveik nematoma. |
| Kūnas siena | – | 300 ms | 18 s | 5 m | 3 s užtveria 5 m plotį: stabdo judėjimą ir sviedinius, žala jai −40 %. |
| **Gilusis glėbys** (ypatingas) | 55 | 600 ms | 100 energijos | 4 m | Visus 4 m spinduliu sutraukia į centrą ir laiko 1,4 s. |

**Stiprybės:** vanduo; vienas priešas, atsiskyręs nuo savų. **Silpnybės:** laikydama pati stovi ir yra lengvas taikinys; lėta atvirame plote.

**Vienas prieš vieną įveikia:** Chameleonas 58 %. **Pralaimi:** Gorila 29 %, Kobra 31 %, Poliarinė meška 36 %.

## Poliarinė meška · Sargas

**Įkvėpimas:** Lokiai trumpam viršija 45 km/h, bet greitai perkaista: iš čia greitas, bet nevaldomas taranas.

**Pagrindinis:** Smūgis letena, 26 žalos, ciklas 980 ms (320 užmojis / 100 aktyvu / 560 atsigavimas), 2,8 m, 110°, ≈ 27 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Ledo taranas | 39 | 450 ms | 14 s | 12 m | Bėga tiesiai 12 m, nustumia 5 m, pralaužia laužomas sienas. |
| Trypimas | 20 | 400 ms | 12 s | 5 m | 5 m spindulys, 1,5 s sulėtina 40 %. |
| Storas kailis | – | 100 ms | 18 s | 0 m | 3 s žala −35 %, neįmanoma pastumti. |
| **Pūga** (ypatingas) | – | 700 ms | 100 energijos | 12 m | 12 m spindulys, 7 s: priešai mato 6 m, 20 % lėtesni. |

**Stiprybės:** atidaro naujus kelius; stovi ant Lizdo. **Silpnybės:** didelis taikinys; inercija: įsibėgėjusi nespėja sustoti; netelpa į siaurus kelius, nelaipioja.

**Vienas prieš vieną įveikia:** Skunkas 81 %, Sakalas 76 %, Chameleonas 73 %. **Pralaimi:** niekam ryškiai.

## Sakalas · Žvalgas

**Įkvėpimas:** Sakalas keleivis smigdamas viršija 300 km/h, o lygiai skrisdamas nėra greičiausias: todėl žala priklauso nuo aukščio.

**Pagrindinis:** Nagai, 23 žalos, ciklas 500 ms (120 užmojis / 60 aktyvu / 320 atsigavimas), 1,8 m, 60°, ≈ 46 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Smigimas | 20 | 250 ms | 10 s | 18 m | +4 žalos už kiekvieną kritimo metrą, daugiausia 60; po smūgio atšoka 6 m aukštyn. |
| Plunksnų salvė | 24 | 150 ms | 7 s | 16 m | 3 plunksnos po 8, greitis 30 m/s. |
| Akis iš aukščio | – | 300 ms | 20 s | 18 m | 2 s komanda mato priešų kontūrus 18 m spinduliu (ne po stogu). |
| **Audros ratas** (ypatingas) | – | 300 ms | 100 energijos | 0 m | 6 s skrenda be apribojimų, Smigimas atsinaujina po pataikymo. |

**Stiprybės:** aukštis; informacija. **Silpnybės:** mažai gyvybių; po stogu ir siaurumoje negali sklęsti; apsivijimas ir liežuvis = beveik mirtis.

**Vienas prieš vieną įveikia:** Kobra 65 %, Skunkas 59 %. **Pralaimi:** Poliarinė meška 24 %, Gorila 26 %, Dygliakiaulė 32 %.

## Kengūra · Puolėja

**Įkvėpimas:** Raudonosios kengūros šuolis iki 12,8 m; spiriasi remdamasi uodega.

**Pagrindinis:** Kumštis, 15 žalos, ciklas 400 ms (110 užmojis / 50 aktyvu / 240 atsigavimas), 2,0 m, 60°, ≈ 38 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Dvigubas spyris | 39 | 280 ms | 10 s | 2,6 m | Nustumia 6 m; atsitrenkus į sieną +20 žalos ir 0,6 s apsvaigimas. |
| Uodegos atrama | 30 | 60 ms | 12 s | 2,6 m | 0,8 s laukia: pirmas artimas smūgis atremiamas ir atsakoma spyriu 30. |
| Aukštas šuolis | 21 | 150 ms | 11 s | 8 m | 6 m aukštyn; nusileidžia smūgiu 3 m spinduliu. |
| **Bokso ringas** (ypatingas) | – | 500 ms | 100 energijos | 6 m | 6 m ringas 6 s: gebėjimais iš jo neišeinama, kengūra puola 30 % greičiau. |

**Stiprybės:** numeta nuo krašto; laiku atšokdama greitėja iki 9,4 m/s. **Silpnybės:** ore kryptis nuspėjama; žemos lubos atima pusę judrumo.

**Vienas prieš vieną įveikia:** Kobra 68 %, Sakalas 66 %, Chameleonas 64 %. **Pralaimi:** Dygliakiaulė 29 %, Poliarinė meška 32 %, Gorila 38 %.

## Gorila · Globėjas

**Įkvėpimas:** Beždžionės renkasi vaistinius augalus; patinai mušasi į krūtinę, kad parodytų dydį.

**Pagrindinis:** Kumštis, 24 žalos, ciklas 800 ms (240 užmojis / 90 aktyvu / 470 atsigavimas), 2,4 m, 80°, ≈ 30 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Akmens metimas | 32 | 420 ms | 9 s | 18 m | Lanku, 18 m/s; daro žalą laužomoms sienoms. |
| Vaistiniai lapai | – | 250 ms | 14 s | 8 m | Draugui +45, sau +24 gyvybių per 3 s; nutrūksta gavus 25 žalos. |
| Krūtinės mušimas | – | 350 ms | 18 s | 8 m | Draugams 8 m spinduliu 30 skydo, sau 15, 4 s. |
| **Sidabranugaris** (ypatingas) | – | 500 ms | 100 energijos | 8 m | 8 s perima pusę artimų draugų gaunamos žalos, o jai pačiai ji −40 %. |

**Stiprybės:** laiko komandą gyvą; ir laipioja, ir laužo. **Silpnybės:** neturi kuo pasivyti; akmuo lėtas, jį matai atskrendant.

**Vienas prieš vieną įveikia:** Sakalas 74 %, Kobra 71 %, Anakonda 71 %. **Pralaimi:** niekam ryškiai.

## Skunkas · Valdytojas

**Įkvėpimas:** Skunkas pirma įspėja (trypia, kelia uodegą) ir tik tada purškia.

**Pagrindinis:** Čiurkšlė, 13 žalos, ciklas 350 ms (100 užmojis / 50 aktyvu / 200 atsigavimas), 7 m, 12°, ≈ 37 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Dvokos debesis | – | 200 ms | 12 s | 12 m | 3,5 m spindulys 6 s: 4 + 5 % didžiausių gyvybių žalos/s; nesimato kiaurai (ir saviems). |
| Įspėjimo šokis | – | 300 ms | 15 s | 4 m | 4 m spinduliu priešai 1,2 s perpus lėtesni. |
| Urvas | – | 500 ms | 25 s | 15 m | Dvi angos iki 15 m, 20 s; pralenda tik telpantys į siaurus kelius. |
| **Didysis debesis** (ypatingas) | 12 | 700 ms | 100 energijos | 14 m | 7 m spindulys 6 s: 12 žalos/s, viduje priešai negali naudoti gebėjimų. |

**Stiprybės:** užima Lizdą nebūdamas jame; vienintelis pagrindinis puolimas iš 7 m. **Silpnybės:** debesis trukdo ir saviems; greitas puolėjas jį pasiveja atvirame plote.

**Vienas prieš vieną įveikia:** Dygliakiaulė 67 %, Kobra 61 %. **Pralaimi:** Poliarinė meška 19 %, Liūtas 20 %, Sakalas 41 %.

## Dygliakiaulė · Sargė

**Įkvėpimas:** Šiaurės Amerikos dygliakiaulės spygliai su atgaliniais kabliukais lenda lengviau, o išsitraukia sunkiau.

**Pagrindinis:** Uodegos kirtis, 23 žalos, ciklas 700 ms (200 užmojis / 80 aktyvu / 420 atsigavimas), 2,0 m, 140°, ≈ 33 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Dyglių laukas | – | 250 ms | 13 s | 8 m | 3 m spindulys 12 s: 12 žalos/s tik judantiems, 25 % lėčiau. |
| Kamuolys | – | 120 ms | 14 s | 0 m | 2 s nejuda, žala −70 %, grąžina 35 % artimos žalos. |
| Dyglių vėduoklė | 48 | 300 ms | 9 s | 10 m | 8 dygliai po 6, 50° kūgis: arti pataiko visi, toli 2–3. |
| **Dyglių lietus** (ypatingas) | 18 | 600 ms | 100 energijos | 20 m | 5 m spindulys, 4 s po 18 žalos/s. |

**Stiprybės:** gina vietą; baudžia artimą kovą. **Silpnybės:** lėčiausia; nuodai ir debesis kamuolio nepaiso.

**Vienas prieš vieną įveikia:** Chameleonas 78 %, Kengūra 71 %, Sakalas 69 %. **Pralaimi:** Skunkas 33 %.

## Chameleonas · Persekiotojas

**Įkvėpimas:** Mažų chameleonų liežuvis pasiekia 2,5 kūno ilgio, pagreitis iki 264 g; akys juda atskirai.

**Pagrindinis:** Nagai, 21 žalos, ciklas 550 ms (140 užmojis / 60 aktyvu / 350 atsigavimas), 1,8 m, 60°, ≈ 38 žalos/s

| Gebėjimas | Žala | Užmojis | Atsinaujina | Nuotolis | Ką daro |
|---|---|---|---|---|---|
| Liežuvis | 18 | 220 ms | 8 s | 11 m | Lengvą priešą pritraukia 5 m, prie sunkaus ar sienos pritraukia patį. |
| Slaptaspalvė | 21 | 300 ms | 16 s | 0 m | 5 s beveik nematomas; mirguliuoja arčiau nei 6 m ar greitai judėdamas. Pirmas smūgis +25. |
| Dvi akys | – | 100 ms | 18 s | 15 m | 4 s mato aplink 360° ir žino, kas į jį žiūri. |
| **Tuščia vieta** (ypatingas) | – | 600 ms | 100 energijos | 10 m | 5 s visa artima komanda slaptaspalvėje. |

**Stiprybės:** lubos ir sienos; pirmas smūgis iš nugaros. **Silpnybės:** nuodai, debesis ir žyma jį išduoda; pastebėtas pralaimi beveik visiems.

**Vienas prieš vieną įveikia:** Kobra 69 %. **Pralaimi:** Dygliakiaulė 22 %, Poliarinė meška 27 %, Gorila 36 %.

## Energija ypatingam

100 taškų: 1 už 5 padarytos žalos, 15 už nukovimą, 8 už pagalbą, 10 už veiksmą su Širdimi. Išlieka tarp raundų.

## Šaltiniai

- Lokių trumpas spurtas virš 45 km/h: https://phys.org/news/2017-07-size-key-animals.pdf
- Smauglių poveikis kraujotakai: Boback ir kt., J. Exp. Biol. 218: https://cob.silverchair.com/jeb/article-pdf/218/14/2279/1912498/jeb121384.pdf
- Spjaudančios kobros numato taikinio vietą po 200 ms: https://www.nationalgeographic.com/science/phenomena/2010/05/14/how-spitting-cobras-shoot-for-the-eyes/
- Chameleono liežuvis: Anderson 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC4698635
- Dygliakiaulės spygliai: Cho ir kt. 2012, https://pmc.ncbi.nlm.nih.gov/articles/PMC3535670
- Kengūros šuolis 12,8 m: https://www.australiangeographic.com.au/?p=23328
- Sakalo smigimas virš 300 km/h: https://livescience.com/fastest-flying-animal

Liūto, gorilos ir skunko įkvėpimas paremtas bendromis žiniomis, šaltinio netikrinau.
