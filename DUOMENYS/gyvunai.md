# 10 gyvūnų kortelės

Sugeneruota iš tikro žaidimo duomenų (`shared/animals.ts`, commit 9b056f4), todėl sutampa su tuo, kas žaidžiama. Vienetai: metrai, sekundės.

| Gyvūnas | Vaidmuo | Gyvybės | Dydis (plotis × aukštis) | Greitis | Iki 90 % | Stabdymas | Posūkis | Ypatinga |
|---|---|---|---|---|---|---|---|---|
| **Rūstas**, liūtas | Puolėjas | 224 | 1,2 × 1,35 | 6,6 | 0,45 s | 1,4 m | 3,2 m | sprintas × 1,33 |
| **Šnypštė**, kobra | Medžiotoja | 129 | 0,72 × 0,6 | 6 | 0,1 s | 0,2 m | 0,25 m | laipioja 3,6 m/s, vandenyje × 1,1 |
| **Vingė**, anakonda | Gaudytoja | 262 | 0,84 × 0,7 | 5 | 0,55 s | 0,9 m | 1,8 m | laipioja 3 m/s, vandenyje × 1,6 |
| **Ledonė**, poliarinė meška | Sargybinė | 320 | 1,7 × 1,7 | 7,4 | 1 s | 3 m | 4,5 m | laužo sienas, vandenyje × 1,15 |
| **Skliautas**, erelis | Žvalgas | 156 | 0,9 × 1,1 | 4,6 (ore 9) | 0,2 s | 0,4 m | 0,9 m | skraido |
| **Adatis**, dygliuotis | Tvirtovė | 201 | 1,1 × 1 | 4,6 | 0,25 s | 0,25 m | 0,6 m | – |
| **Dundis**, raganosis | Taranas | 305 | 1,7 × 1,6 | 8,8 | 1,4 s | 4,2 m | 8 m | laužo sienas |
| **Mirga**, chameleonas | Apgavikas | 154 | 0,9 × 0,95 | 5,2 | 0,12 s | 0,15 m | 0,4 m | laipioja 4,2 m/s |
| **Kūdra**, varlė | Gydytoja | 154 | 0,9 × 0,8 | 7 | 0,05 s | 0,3 m | 0,2 m | tik šuoliais, vandenyje × 1,2 |
| **Rausis**, kurmis | Kasėjas | 231 | 0,9 × 0,75 | 5 | 0,15 s | 0,21 m | 0,8 m | – |

## Rūstas · Liūtas · Puolėjas

Pirmas įšoka, pirmas kanda. Šuoliu prarija atstumą ir baudžia pasimetusius.

**Kuo realus gyvūnas įkvėpė:** Liūtai puola trumpu spurtu iš arti ir medžioja grupe; todėl sprintas trunka 3 s, o paskui reikia ilsėtis. (Bendros žinios, šaltinio netikrinau.)

**Judėjimas:** Bėgdamas pirmyn 3 s sprintuoja, paskui 2 s pavargęs. Sprinte šuolis toliausias, bet posūkis platus.

**Pagrindinis puolimas:** Nagų kirtis, 36,26 žalos kas 0,52 s, iki 2,7 m (nagai), iki 70 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Riaumojimas | 14 s | Kūgiu priešais: priešai 3 s sulėtėja, muša silpniau ir tampa matomi. | nuotolis 13, kampas (rad) 0,7, lėtina 0,22, silpnina 0,18, trunka 3 |
| Šuolis | 10 s | Šuolis, kur žiūri. Pirmas paliestas priešas gauna žalos ir susvyruoja. | greitis 17, laikas 0,5, aukštyn 3,2, žala 32, svaigina 0,3 |
| Karčių skydas | 16 s | 2,5 s gauni 40 % mažiau žalos ir bėgi greičiau. | trunka 2,5, mažina žalą 0,4, greitina 0,12 |
| **Karaliaus medžioklė** (ypatingas) | iš energijos | 8 s: greitis, smūgiai gydo, artimi priešai matomi pro sienas. | trunka 8, greitina 0,22, gydo 0,4, nuotolis 22 |

**Silpnybė:** Neturi tolimos atakos. Dygliai jam skauda 15 %, o nuodai 12 % labiau. Žalos daugikliai: dygliai +15 %, nuodai +12 %.

## Šnypštė · Kobra · Medžiotoja

Šaudo nuodais iš netikėtų kampų ir nyksta plyšiuose.

**Kuo realus gyvūnas įkvėpė:** Spjaudančios kobros taikosi į akis ir numato, kur taikinys bus po 200 ms: https://www.nationalgeographic.com/science/phenomena/2010/05/14/how-spitting-cobras-shoot-for-the-eyes/

**Judėjimas:** Šliaužia tyliai, lipa sienomis, telpa į žemas angas. Puldama pakyla ir tampa aukštesnė.

**Pagrindinis puolimas:** Nuodų spjūvis, 7,32 žalos kas 0,42 s, iki 18 m (nuodai), iki 17 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Nuodų bala | 15 s | Išspjauna balą, kuri 6 s nuodija ir lėtina priešus. | greitis 17, spindulys 3, trunka 6, žala/s 11, lėtina 0,2 |
| Dūris | 9 s | Staigus dūris pirmyn: įkanda ir stipriai apnuodija. | greitis 18, laikas 0,28, aukštyn 0,6, žala 30, nuodai 20 |
| Gaubto žybsnis | 16 s | Išskleistas gaubtas apakina į kobrą žiūrinčius priešus. | nuotolis 15, trunka 1 |
| **Nuodų lietus** (ypatingas) | iš energijos | Nurodytoje vietoje 5 s lyja nuodais. | nuotolis 34, spindulys 6, trunka 5, žala/s 29, lėtina 0,25 |

**Silpnybė:** Mažai gyvybių. Šaltis ją žaloja 30 % labiau. Žalos daugikliai: šaltis +30 %, nuodai −50 %, bukas smūgis −15 %, dygliai −20 %.

## Vingė · Anakonda · Gaudytoja

Pagauna vieną priešą ir jo nebepaleidžia.

**Kuo realus gyvūnas įkvėpė:** Smauglio suspausto graužiko kraujospūdis per 6 s krito perpus, veikia kraujotaką, ne kvėpavimą: https://cob.silverchair.com/jeb/article-pdf/218/14/2279/1912498/jeb121384.pdf

**Judėjimas:** Šliaužia lėtai, bet lipa ir įsiropščia į siauras angas. Vandenyje greita.

**Pagrindinis puolimas:** Kandis, 29,93 žalos kas 0,55 s, iki 2,9 m (nagai), iki 54 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Uodegos kirtis | 11 s | Smūgis aplink save: nubloškia ir sužaloja. | spindulys 4,2, žala 28, nustumia 9 |
| Apsivijimas | 12 s | Puola pirmyn ir apsiveja pirmą priešą: abu nejudate, auka dūsta. | greitis 16, laikas 0,38, aukštyn 0,5, žala/s 34, trunka 1,7, nutraukia 55 |
| Išnara | 18 s | Nusimeta odą: palieka jauką, pagyja 45 ir nusiplauna kenksmingus poveikius. | gydo 45, trunka 8, gyvybės 60, greitina 0,25, greitina s 1,5 |
| **Gyvas mazgas** (ypatingas) | iš energijos | Priešus 9 m spinduliu sutraukia prie savęs ir prikausto. | spindulys 9, prikausto 1,6, žala 35 |

**Silpnybė:** Lėta atvirame lauke: nuo meškos ir raganosio smūgio kūno nepatrauksi. Šaltis žaloja 25 % labiau. Apvijimą nutraukia 55 žalos. Žalos daugikliai: šaltis +25 %, bukas smūgis −2 %, nagai −14 %, dygliai −10 %.

## Ledonė · Poliarinė meška · Sargybinė

Gyvas taranas: kur nori, ten ir durys.

**Kuo realus gyvūnas įkvėpė:** Lokiai trumpam viršija 45 km/h, bet tik kelias sekundes: https://phys.org/news/2017-07-size-key-animals.pdf. Todėl greitas, bet sunkiai sustabdomas.

**Judėjimas:** Lėta ir didelė, bet letena ir smūgiu laužo medines sienas.

**Pagrindinis puolimas:** Letena, 41,19 žalos kas 0,82 s, iki 3 m (nagai), iki 50 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Ledo siena | 18 s | Pastato ledo sieną, kuri stovi 9 s arba kol sudaužoma. | nuotolis 9, plotis 6, aukštis 2,8, gyvybės 200, trunka 9 |
| Taranas | 11 s | Puola pirmyn, išlaužia sienas, pirmą priešą nubloškia ir apsvaigina. | greitis 14, laikas 0,5, aukštyn 0,8, žala 38, svaigina 0,55, nustumia 7 |
| Speigo kvapas | 13 s | Šaltis kūgiu: žaloja ir 2,5 s stipriai sulėtina. | nuotolis 9, kampas (rad) 0,55, žala 25, lėtina 0,45, trunka 2,5 |
| **Poliarinė naktis** (ypatingas) | iš energijos | Aplink ją 7 s siaučia pūga: lėtina, žaloja ir slepia nuo tolimų akių. | spindulys 8, trunka 7, žala/s 17, lėtina 0,35 |

**Silpnybė:** Didelis taikinys, į lindynes netelpa. Nuodai žaloja 25 % labiau. Žalos daugikliai: šaltis −60 %, nuodai +25 %, dygliai −8 %, bukas smūgis −7 %.

## Skliautas · Erelis · Žvalgas

Mato visą lauką ir smogia iš viršaus.

**Kuo realus gyvūnas įkvėpė:** Kalninis erelis judantį triušį pastebi iš daugiau nei mylios: https://audubon.org/news/how-golden-eagles-spot-prey-incredible-distances. Todėl jis komandos akys.

**Judėjimas:** Laikyk šuolį: plasnoja aukštyn, paskui sklando. Ore greitesnis.

**Pagrindinis puolimas:** Plunksnų ašmenys, 8,38 žalos kas 0,23 s, iki 18 m (dygliai), iki 36 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Vėjo gūsis | 12 s | Sparnų mostas nubloškia priešus ir nupučia sviedinius. | nuotolis 10, kampas (rad) 0,75, nustumia 11, žala 12 |
| Nėrimas | 10 s | Neria, kur žiūri; pirmas paliestas gauna stiprų smūgį. | greitis 21, laikas 0,5, aukštyn 0, žala 38, lėtina 0,3 |
| Akylumas | 20 s | Banga 30 m: visi priešai 2,5 s matomi komandai. | spindulys 30, trunka 2,5 |
| **Audros sparnai** (ypatingas) | iš energijos | 8 s skraido laisvai, plunksnos sproginėja. | trunka 8, spindulys 2,2, žala 9 |

**Silpnybė:** Ore gauna 20 % daugiau žalos, o šaltis sparnus kausto. Žalos daugikliai: šaltis +20 %, bukas smūgis −12 %.

## Adatis · Dygliuotis · Tvirtovė

Laiko kampą ir baudžia kiekvieną, kas priartėja.

**Kuo realus gyvūnas įkvėpė:** Dyglių kabliukai perpus sumažina įsmigimo jėgą, o ištraukti trukdo: https://pmc.ncbi.nlm.nih.gov/articles/PMC3535670

**Judėjimas:** Trepsi lėtokai, bet susisukęs į kamuolį rieda greitai.

**Pagrindinis puolimas:** Dyglių pliūpsnis, 5,71 × 7 žalos kas 0,75 s, iki 12 m (dygliai), iki 53 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Dyglių spąstai | 14 s | Paslepia spąstus: užlipęs priešas sužalotas, sulėtintas ir matomas. | spindulys 1,6, žala 38, lėtina 0,45, trunka 2,5, laukia 90 |
| Kamuolys | 11 s | 1,6 s rieda greitai, gauna perpus mažiau žalos ir bado paliestus. | greitis 10,5, laikas 1,6, mažina žalą 0,5, žala 24 |
| Taiklus dyglys | 10 s | Vienas ilgas dyglys toli ir tiksliai. | nuotolis 26, žala 45 |
| **Adatų audra** (ypatingas) | iš energijos | 3 s šaudo dygliais į visas puses. | trunka 3, spindulys 9, žala/s 48 |

**Silpnybė:** Silpnas toli. Šaltis žaloja 25 % labiau. Žalos daugikliai: bukas smūgis −12 %, nuodai −15 %, šaltis +25 %.

## Dundis · Raganosis · Taranas

Kuo ilgiau bėga, tuo sunkiau sustabdyti.

**Kuo realus gyvūnas įkvėpė:** Juodasis raganosis bėga iki 55 km/h, o stovinčio toliau nei 30 m žmogaus sunkiai pastebi: https://www.savetherhino.org/rhino-info/rhino-species/black-rhinos/. Todėl puola tiesiai ir akliau už kitus.

**Judėjimas:** Įsibėgėja tiesiai, posūkiuose praranda greitį.

**Pagrindinis puolimas:** Rago dūris, 37,09 žalos kas 0,75 s, iki 2,9 m (bukas smūgis), iki 49 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Trypimas | 12 s | Drebina žemę 5,5 m aplink: žaloja ir lėtina. | spindulys 5,5, žala 28, lėtina 0,4, trunka 2 |
| Įsiutęs bėgis | 11 s | Trumpai kasa žemę, tada lekia tiesiai: laužo medines sienas ir trenkia visiems. Rėžęsis į mūrą pats apsvaigsta. | užmojis 0,45, į sieną svaigsta 1,2, greitis 14,5, laikas 0,9, aukštyn 0, žala 40, nustumia 9, svaigina 0,35 |
| Storaodis | 18 s | Sau ir artimiems draugams duoda 35 laikinų šarvų 6 s. | spindulys 8, šarvai 35, trunka 6 |
| **Banda** (ypatingas) | iš energijos | Priekyje pralekia dulkių banda: trenkia ir nubloškia. | greitis 18, nuotolis 30, spindulys 3, žala 65, nustumia 9, svaigina 0,6 |

**Silpnybė:** Iš nugaros gauna 30 % daugiau žalos, iš priekio – 15 % mažiau. Nuodai žaloja 20 % labiau. Žalos daugikliai: nagai −5 %, nuodai +20 %, dygliai −20 %.

## Mirga · Chameleonas · Apgavikas

Stovi vietoje – jo nėra. Paskui liežuvis.

**Kuo realus gyvūnas įkvėpė:** Mažų rūšių liežuvis pasiekia 2,5 kūno ilgio, pagreitis iki 264 g: https://pmc.ncbi.nlm.nih.gov/articles/PMC4698635

**Judėjimas:** Lipa bet kuria siena. Sustojęs po 1,2 s susilieja su aplinka.

**Pagrindinis puolimas:** Liežuvio pliaukštelėjimas, 22,98 žalos kas 0,55 s, iki 9 m (bukas smūgis), iki 42 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Spalvų sprogimas | 15 s | Mesta dažų pūslė sprogsta ir apakina. | greitis 20, spindulys 6, trunka 1,2 |
| Liežuvio kablys | 12 s | Pagauna priešą iki 16 m ir pritraukia. | nuotolis 16, žala 18, traukia 15 |
| Nematomumas | 18 s | 4 s nematomas net judėdamas. Ataka nutraukia. | trunka 4, greitina 0,15 |
| **Vaivorykštė** (ypatingas) | iš energijos | Visa komanda 5 s nematoma, o priešai 1 s apakę. | trunka 5, spindulys 25, apakina 1 |

**Silpnybė:** Trapus. Garsas (riaumojimas, drebėjimas) nuplėšia slaptumą ir žaloja 20 % labiau. Žalos daugikliai: garsas +20 %, nagai −12 %, nuodai −10 %.

## Kūdra · Varlė · Gydytoja

Gydo savus, klampina svetimus ir niekada nestovi vietoje.

**Kuo realus gyvūnas įkvėpė:** Varlės šuolį varo kojose sukaupta įtampa. (Bendros žinios, šaltinio netikrinau.)

**Judėjimas:** Šokinėja aukštai, ore gali atsispirti dar kartą. Vandenyje greita.

**Pagrindinis puolimas:** Lipnus burbulas, 13,14 žalos kas 0,38 s, iki 17 m (bukas smūgis), iki 35 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Pelkės rūkas | 16 s | Mestas rūko kamuolys 9 s užstoja vaizdą. | greitis 19, spindulys 3,6, trunka 9 |
| Gydanti kūdra | 16 s | Aplink ją 4 s atsiranda kūdra, gydanti draugus. | spindulys 4,5, trunka 4, gydo/s 12 |
| Klampynė | 14 s | Mestas purvas 5 s prilipdo priešus prie žemės. | greitis 18, spindulys 3,2, trunka 5, lėtina 0,4 |
| **Didysis kvarksmas** (ypatingas) | iš energijos | Visa komanda pagyja 75 ir 4 s bėga greičiau. | gydo 75, greitina 0,2, trunka 4 |

**Silpnybė:** Viena silpna. Nuodai žaloja 20 %, o nagai ir kandžiai 8 % labiau. Žalos daugikliai: nagai +8 %, nuodai +20 %, dygliai −12 %.

## Rausis · Kurmis · Kasėjas

Ateina iš ten, kur sienos nesaugo.

**Kuo realus gyvūnas įkvėpė:** Žvaigždianosis kurmis beveik aklas, bet nosyje turi per 25 000 lytėjimo jutiklių ir grobį atpažįsta per 120 ms: https://en.wikipedia.org/wiki/Star-nosed_mole

**Judėjimas:** Paviršiuje lėtas, bet išsirausia po sienomis. Telpa į žemas angas.

**Pagrindinis puolimas:** Kastuvai, 26,9 žalos kas 0,34 s, iki 2,5 m (nagai), iki 79 žalos/s

| Gebėjimas | Atsinaujina | Ką daro | Skaičiai |
|---|---|---|---|
| Kurmiarausis | 14 s | Paslėptas kauburys išsprogsta po priešu ir išmeta jį aukštyn. | spindulys 1,8, žala 34, aukštyn 8, laukia 90 |
| Rausimasis | 13 s | 2,2 s neria po žeme: nepažeidžiamas, pralenda po sienomis. Išnirdamas trenkia. | greitis 8,6, laikas 2,2, spindulys 2,6, žala 28 |
| Virpesių pojūtis | 18 s | 5 s jaučia visus judančius priešus 24 m spinduliu. | spindulys 24, trunka 5 |
| **Žemės griūtis** (ypatingas) | iš energijos | Žemė prasiveria linija iki 22 m: žaloja ir apsvaigina. | nuotolis 22, plotis 3, žala 55, svaigina 1,1 |

**Silpnybė:** Prastai mato. Garsas žaloja 25 % labiau. Žalos daugikliai: garsas +25 %, bukas smūgis −10 %.
