# Eiga

**Pristatoma versija: 9b056f4** (17:32). Iš švarios kopijos `npm ci`, `npm run typecheck`, `npm test` (87 testai) ir `npm run build` žali. Naršyklės bandymai (`npm run e2e`) su ja praėjo visi, išskyrus `pilnos` (atmintis +13 % vietoj 10 %, žr. 021). Vėlesni įkėlimai – kitas etapas (032–034).

Rašoma sąžiningai: kas tikrinta, parašyta kaip; kas ne – „neišbandyta“.

## Neišbandyta
- Kadrų greitis su tikra vaizdo plokšte, garsai ausimis, tikras internetas, du tikri kompiuteriai, tikras pultelis, gyvi žmonės.
- Pilnos rungtynės (iki 7) su tikru serveriu, kai žmogaus vietoje ne botas, o netvarkingas žaidėjas (stovi, išeina vidury raundo).
- Visų 45 vienodų komandų porų lentelė su dabartiniais skaičiais.

## Penki svarbiausi kiti darbai
1. Išmatuoti kadrus tikrame kompiuteryje (Nustatymai → „Išmatuoti kompiuterį“) ir pagal tai derinti kokybę.
2. Žaisti dviem tikriems žmonėms per internetą ir surašyti, kur jie sutrinka.
3. Nelygios poros: liūtas prieš varlę 89 %, anakonda prieš kobrą 82 %; raganosis mišriose rungtynėse silpniausias (44,3 % ±3,2).
4. Atmintis: tarp rungtynių paaugo 13 % vietoj leistinų 10 %; išsiaiškinti priežastį, ribos nekelti.
5. Sunkūs botai turi naudoti savo gyvūno kelius (035).

## Dabar veikia
- Pilnas raundas prieš botus naršyklėje be serverio: 3 žemėlapiai, 10 gyvūnų, priedai už lašus, kiaušinis centre, mirties kortelė su nukovėjo rodymu.
- Pamoka: 8 žingsniai, vienas darbas ekrane, pabaigoje – tikras mačas prieš lengvus botus.
- Žaidimas tinkle per serverį: kambariai, kodai, botai tuščiose vietose, sugrįžimas iš naujo. Išbandyta dviem naršyklėmis.

## Užsakovo eilė (patikra 14:40)
| Darbas | Būklė | Kaip tikrinau |
|---|---|---|
| Balansas ir žemėlapių pusės | įgyvendinta | 520 mačų (sėklos 1701–1704, 5610 raundų) su galutiniais skaičiais: liūtas 47,1, kobra 53,6, anakonda 47,6, meška 48,2, erelis 49,8, dygliuotis 49,3, raganosis 51,0, chameleonas 52,3, varlė 47,4, kurmis 53,7 % (paklaida ±2,2); kiaušiniu 34,3 %, mediana 38 s. Žemėlapių pusės matuotos prieš naują atšokį (vienodos sudėtys, po 120 mačų): vakarai 51,4 / 51,7 / 50,1 % raundų; po jo **nematuotos iš naujo** |
| Kamera ankštumoje, žymeklis su atstumu, takelis pirmus 2 raundus | padaryta | nuotraukos ir automatinis naujokas; takelis grįžta, jei 1,2 s stovi įrėmęs |
| Bendražygių vardai | padaryta | `node e2e/vardai.mjs`: keturi bendražygiai krūvoje 4, 9 ir 16 m atstumu, persidengimas 0 px, vardai mažėja; tikslo ženklas vardų nebeuždengia |
| Smūgio pojūtis | padaryta | `node e2e/smugis.mjs lion <aplankas>` išsaugo 10 kadrų prieš smūgį ir 10 po jo; kiekvieno gyvūno pataikymas turi savo garsą (ausimis **neišbandyta**) |
| Pradžiamokslis per 90 s | padaryta | `node e2e/pamoka.mjs`: 57 s, 0 klaidų |
| Poligonas be laukimo, žalos skaitiklis | padaryta | `node e2e/poligonas.mjs`: visų 10 gyvūnų visi 4 gebėjimai suveikia po du kartus iš eilės, skaitiklis skaičiuoja |
| Kambarių apsauga | padaryta | `tests/apsauga.test.ts`: vardų ir pokalbio filtras, riba kiekvienai žinučių rūšiai, 4 KB dydžio riba, 40 jungčių iš vieno adreso |
| Priėmimas: naujokas nuneša kiaušinį per 3 raundus | padaryta | `node e2e/naujokas.mjs <žemėlapis> <gyvūnas>`: mato tik ekraną, nekovoja. Padėjo į Lizdą: pakrantėje liūtu 1 raunde, uoste meška 2 raunde, šventykloje kobra 2 raunde |

## Užsakovo patikra 16:55
| Darbas | Būklė | Kaip tikrinau |
|---|---|---|
| Pasiruošimo užtvara | padaryta | nuotraukos pasiruošimo metu 3 žemėlapiuose su liūtu, meška ir varle: vaizdas laisvas, iki 3 m matyti plona linija prie žemės |
| Liūto karčiai (027) | padaryta | ilgos sruogos nuo kaktos per nugarą, peržiūrėta iš priekio, šono ir nugaros; 8,8 tūkst. trikampių |
| Meška iš nugaros | padaryta | menčių ir šlaunų raumenys apgaubia kojas, uodega ir ausys kailyje; peržiūrėta stovint ir bėgant |
| „B – priedai už lašus“ | padaryta | perkelta į ekrano apačią, gyvūno neuždengia |
| Trys gebėjimai vienu sakiniu pirmus 3 mačus | padaryta | visi 10 gyvūnų, lietuviškai ir angliškai |

## Užduotys (3–5 ratai)
| Nr. | Būklė | Kaip tikrinau | Kas neveikia ar neišbandyta |
|---|---|---|---|
| 022 | įgyvendinta | atšokis tą pačią akimirką, kai paspaudžiamas Shift; tylus ėjimas – V. `tests/atsokis.test.ts` eina per tikrą klaviatūros kodą (`client/src/input.ts`): iš 2,2 ir 2,7 m, reaguojant per 0,25 s, visi 8 lengvieji išvengia meškos ir raganosio (užmojai 0,34 s), per 0,35 s – ne. Gyvačių uodega atšokio metu nebeskaičiuojama | |
| 024 | įgyvendinta | `tests/pamoka.test.ts`: be Shift baigiama per < 90 s, nieko nespaudžiant joks žingsnis netrunka > 20 s | |
| 025 | įgyvendinta | `node e2e/grumtynes.mjs <aplankas>`: 10 nuotraukų centre, peržiūrėtos; užsimojusi meška ar raganosis švyti | |
| 026 | įgyvendinta | švari kopija pagal README: `npm ci`, `npm start` – veikia | žaidimas dviem tikrais kompiuteriais **neišbandytas** |
| 027 | priimta | žr. aukščiau; taip pat anakondos dėmės spalvoje, erelio krūtinės plunksnos persidengia | |
| 029 | įgyvendinta | raganosio taranas atsinaujina 2 s greičiau, varlei nagai +8 % vietoj +15 %. Skaičiai – 001 eilutėje; liūtas prieš varlę 78 %, anakonda prieš chameleoną 65 %, erelis prieš kobrą 69 % (po 8 mačus) | |
| 030 | įgyvendinta | `node e2e/garsai.mjs lentele`: 75 garsai, blogų 0. Riaumojimas buvo 13 dB garsesnis už nukovimo ženklą – išlyginta; 10 garsų iš karto: pikas −1,9 dB. Lentelė apačioje | žmogaus ausimis **neišbandyta** |
| 031 | įgyvendinta | `node e2e/telefonas.mjs`: 390 × 844 su lietimu, žinutė aiški, galerija telpa, tekstas ≥ 16 px | tikras telefonas **neišbandytas** |
| 032 | įgyvendinta po pristatymo | `node e2e/matuoklis.mjs`: trys kokybės po 10 s, lentelė, „Kopijuoti“, siūloma kokybė; čia (be vaizdo plokštės, kompiuteris užimtas) 3–4 kadrai/s, siūlo žemą | tikroje vaizdo plokštėje **neišbandyta** – tam ir skirta |
| 033 | įgyvendinta po pristatymo | `node e2e/nuoroda.mjs`: „Kopijuoti nuorodą“, draugas iškart renkasi gyvūną ir kovoja po 2 paspaudimų; delsa prie vardo laukiamajame ir lentelėje; dingęs kambarys paaiškinamas ir siūloma sukurti naują | nuoroda su „localhost“ draugui neveiks, žaidimas apie tai įspėja |
| 034 | iš dalies, po pristatymo | varlės burbulas ir chameleono liežuvis ore nutupdo erelį 1,5 s, ereliui nuimtas atsparumas bukam smūgiui. Erelis prieš varlę 86 → 56 %, vidurkis prieš devynis 66 → 62 % (po 8 rungtynes porai, tai apytiksliai). Mišriose rungtynėse (260, sėklos 1801–1802) visi 44,3–52,6 % (±3,1), erelis 50,6 %, silpniausias raganosis 44,3 % | liūtas prieš varlę vis dar 89 %, anakonda prieš kobrą 82 %; visų 45 porų lentelė su šiais skaičiais **neišmatuota** |
| 035 | nepradėta | | sunkūs botai dar nenaudoja savo gyvūno kelių |
| 005 | įgyvendinta | išbandžiau po vieną: šilimas 25→20 s, gydymas Lizde (3 ir 4 per s), 17–18 s šilimas, +8 ir +15 % gyvybių. Liko: 20 s, 4 gyvybės per s Lizde, +15 % gyvybių. Kiaušiniu 36,3 %, mediana 37,7–39,5 s (390 mačų) | |
| 001 | įgyvendinta | 520 mačų (sėklos 1701–1704, 5610 raundų) su galutiniais skaičiais: liūtas 47,1, kobra 53,6, anakonda 47,6, meška 48,2, erelis 49,8, dygliuotis 49,3, raganosis 51,0, chameleonas 52,3, varlė 47,4, kurmis 53,7 % (paklaida ±2,2); kiaušiniu 34,3 %, mediana 38 s. Žemėlapių pusės matuotos prieš naują atšokį (vienodos sudėtys, po 120 mačų): vakarai 51,4 / 51,7 / 50,1 % raundų; po jo **nematuotos iš naujo** | |
| 010 | ištaisyta | `node e2e/tinklas.mjs`: piešimas išjungtas, kad matuotume tinklą. RTT 123 ms (prašyta 100 ± 20), pataisų p95 0,00 m, didžiausia 0,79 m (pastūmimas). Atgimimas nebelaikomas paklaida | tikras internetas **neišbandyta** |
| 012 | iš dalies | jei pirmos 5 s mačo lėtos, kokybė sumažėja pati ir tai parašoma. lėtame bandymų kompiuteryje pranešimas pasirodo (nuotrauka peržiūrėta). Atmintis per dvi pilnas rungtynes (25 raundai): 23,2 → 25,2 MB, senos rungtynės paleidžiamos | tikri kadrai su vaizdo plokšte **neišbandyta** |
| 020 | įgyvendinta | `node e2e/saugykla.mjs`: pažanga lieka po perkrovimo; išvalyta, sugadinta ir uždrausta saugykla žaidimo nesustabdo. „Dar kartą“ – vienas paspaudimas; ≤ 2 s tikrame kompiuteryje **neišbandyta** (čia be vaizdo plokštės 3 s) | |
| 021 | įgyvendinta | `node e2e/pilnos.mjs`: dvi pilnos rungtynės per „Dar kartą“: geometrijų mediana 65 ir 66, 0 klaidų. Atmintis tarp 1 ir 2 rungtynių pabaigos viename bandyme +8,6 %, kitame **+13 % (riba 10 %, bandymas nepraėjo)** | atminties matavimą anksčiau iškreipė pats bandymas (laikė mygtuką) – ištaisyta |
| 023 | įgyvendinta | F laikymas nenutraukiamas puolant; pamokos pradžioje liūtas nebėga; klavišai keičiami nustatymuose; pultelis (`node e2e/pultelis.mjs`, dirbtinis pultelis); priešai pažymėti kita forma, ne tik spalva; kamera prie sienos daro kūną permatomą; kobros gobtas ir storesnė anakonda (`node e2e/siluetai.mjs`) | tikras pultelis rankose **neišbandyta** |

Bandymų metu rasta ir ištaisyta: į bedugnę įkritęs ir taranuojantis raganosis pralėkdavo po žeme ir išnirdavo sienoje – dabar bedugnė turi šlaitus (testas `tests/judejimas.test.ts`). senas puslapis su atnaujintu serveriu neteisingai suprasdavo būseną ir veikėjas šokinėdavo. Dabar tikrinama protokolo versija ir puslapis persikrauna (`node e2e/versija.mjs`). Kobros galvos pataikymo sfera buvo žemiau matomos galvos; dabar sutampa.

## Užduotys (atsakymas į 2 ratą)
| Nr. | Būklė | Kaip tikrinau | Kas neveikia ar neišbandyta |
|---|---|---|---|
| 015 | ištaisyta | Priežastis: laukimo taškas (33, 37) buvo sienoje, todėl vakarai ėjo 49 m vietoj 29. Vienodos sudėtys, po 150 mačų: vakarai 47,8 / 50,7 / 50,9 % (`npm run sim -- --puses 150`). Stulpai vartuose išimti; testas: kiekvieno gyvūno kelias iki centro ≤ 1,15 trumpiausio | |
| 016 | ištaisyta | mirus apakimas nulinamas, gyvam ≤ 1,2 s, kraštuose matyti ~30 %; nuotrauka 200 ms po apakinto liūto mirties: pasaulis ir kortelė aiškūs | |
| 001 | derinama | `npm run sim`; po kiekvieno pakeitimo ≥ 180 mačų | galutinis 500 mačų skaičius – žemiau |
| 005 | įgyvendinta | 12 mačų, matuota kas 0,1 s: gyvas botas be priešo šalia stovi > 8 s 4 kartus (buvo 268); palyda ≤ 9 m nuo nešėjo 70 % laiko | kiaušiniu 22–26 % pagal sėklą |
| 008 | įgyvendinta | pusių eilutė su vienodomis sudėtimis yra | dvikovų lentelė ilgai neleista |
| 009 | įgyvendinta | `node e2e/pamoka.mjs`: bandymas mato tik ekraną ir spaudžia tik nupieštus klavišus, pereina per 52–57 s, 0 klaidų, visas nuotraukas peržiūrėjau | žmogus naujokas **neišbandyta** |
| 010 | įgyvendinta | `node e2e/tinklas.mjs`: 2 langai, 100 ± 20 ms, 2 % nuostolių: atsakas 1 kadras, pataisa p95 0,16 m, ta pati baigtis abiejuose, sugrįžimas po perkrovimo. `tests/kambarys.test.ts`: klientas, siunčiantis 12 komandų vietoj vienos, greitį 99 ir netikras žinutes, nieko nelaimi | srautas ~18 KB/s vienam žaidėjui; tikras internetas **neišbandyta** |
| 011 | įgyvendinta | `tests/pedos.test.ts`: pėda, kuria remiamasi, 6 keturkojams slysta < 3 cm bėgant, sukantis ir einant šonu; siluetų lapas `?testas=1&siluetai=1` (`node e2e/siluetai.mjs`), peržiūrėtas; kobra visada iškėlusi gobtą | varlės ir erelio pėdos ant žemės nematuotos 
| 012 | iš dalies | pakrantė 255 tūkst. trikampių (buvo 375–400), ledas 187, džiunglės 250; ≤ 81 piešimo kvietimas; pirmas atsiuntimas ~0,4 MB | tikri kadrai su vaizdo plokšte **neišbandyta**; 10 min. atmintis dar nematuota |
| 004 | įgyvendinta | `node e2e/smugis.mjs lion` | garsai ausimis **neišbandyta** |

Raganosio stabdymas: testas `RODYK=1 npx vitest run tests/judejimas.test.ts` rodo apie 4 m bėgant paprastai; 8,9 m greičiausiai išmatuota po taranavimo.
Priimtos anksčiau: 000, 002, 003, 006, 007, 013, 014, 017, 018.

## Kadrų greitis
Čia yra tik programinis vaizdavimas (be vaizdo plokštės), 10 kadrų/s. Tikrame kompiuteryje **neišbandyta**.

## Garsų matavimas
Garsumas – garsiausios 125 ms. Kiekvienas garsas šiek tiek atsitiktinis, todėl skaičiai svyruoja apie 1 dB.

| Garsas | Pikas, dB | Garsumas, dB | Dažnis, Hz | Trukmė, ms |
|---|---|---|---|---|
| heave:lion | -25.6 | -38.9 | 100 | 90 |
| heave:anaconda | -28.6 | -45.8 | 3175 | 75 |
| heave:rhino | -20.9 | -32.6 | 80 | 120 |
| heave:bear | -13.1 | -24 | 80 | 155 |
| atk:lion | -18 | -30.9 | 142 | 110 |
| atk:bear | -14.9 | -23.3 | 90 | 180 |
| atk:rhino | -15.3 | -26.6 | 100 | 120 |
| atk:mole | -21.6 | -42 | 2004 | 45 |
| atk:anaconda | -11 | -23.3 | 200 | 100 |
| atk:cobra | -17.3 | -34.8 | 5646 | 80 |
| atk:eagle | -19.1 | -40.3 | 3175 | 35 |
| atk:porcupine | -16.7 | -31 | 200 | 75 |
| atk:chameleon | -13.4 | -32.5 | 356 | 95 |
| atk:frog | -13 | -24.8 | 225 | 175 |
| imp:lion | -21.8 | -40.5 | 1264 | 75 |
| imp:cobra | -18.4 | -32.7 | 503 | 85 |
| imp:anaconda | -17.5 | -28.7 | 159 | 105 |
| imp:bear | -14.3 | -22.8 | 80 | 145 |
| imp:eagle | -27.3 | -47.3 | 2830 | 35 |
| imp:porcupine | -19.8 | -35.1 | 1786 | 70 |
| imp:rhino | -13.5 | -25.8 | 126 | 100 |
| imp:chameleon | -18.8 | -35.1 | 318 | 50 |
| imp:frog | -19.7 | -31.6 | 400 | 75 |
| imp:mole | -18.3 | -40.3 | 2248 | 75 |
| hit | -16 | -34.7 | 252 | 45 |
| hitM | -16.1 | -30.9 | 126 | 75 |
| hitH | -14.2 | -24.8 | 113 | 115 |
| head | -15.5 | -29.5 | 1264 | 110 |
| hurt | -18.7 | -33.5 | 100 | 70 |
| kill | -6.4 | -17.8 | 798 | 215 |
| death | -18 | -27.6 | 225 | 269 |
| step | -34.5 | -55 | 318 | 35 |
| stepBig | -34.9 | -51.6 | 142 | 70 |
| slither | -29 | -44.4 | 2248 | 135 |
| splash | -27.4 | -43.3 | 1127 | 105 |
| hop | -21.6 | -40.7 | 1127 | 150 |
| brace | -18.5 | -29.1 | 80 | 125 |
| jump | -38.5 | -55.3 | 711 | 85 |
| land | -32.2 | -50.1 | 225 | 60 |
| flap | -28.6 | -45.6 | 356 | 85 |
| roar | -11 | -19.3 | 56 | 499 |
| hiss | -13.6 | -25.4 | 4485 | 294 |
| screech | -18.8 | -27.1 | 2004 | 319 |
| croak | -9.3 | -24.7 | 179 | 319 |
| dash | -22.4 | -37 | 711 | 175 |
| dig | -16.5 | -35.2 | 318 | 274 |
| boom | -13.9 | -19.7 | 100 | 329 |
| break | -10.4 | -25.5 | 126 | 160 |
| crack | -24.5 | -45.2 | 798 | 40 |
| ice | -15.7 | -27.2 | 2830 | 279 |
| splat | -19.5 | -33.7 | 200 | 80 |
| crash | -13.2 | -20.9 | 80 | 220 |
| thud | -20.9 | -34.9 | 142 | 65 |
| beat | -7.6 | -19.6 | 71 | 264 |
| appear | -13.8 | -22.7 | 565 | 564 |
| pick | -16.5 | -28.2 | 449 | 205 |
| pickBad | -16.5 | -27.3 | 252 | 244 |
| placedBad | -14.4 | -25.7 | 318 | 454 |
| over | -14.1 | -22 | 318 | 474 |
| magic | -16.5 | -27.2 | 634 | 264 |
| heal | -17.8 | -26.3 | 634 | 319 |
| ult | -11.3 | -20.1 | 113 | 688 |
| ultReady | -15.7 | -25.8 | 895 | 349 |
| buy | -22.1 | -34.7 | 1264 | 135 |
| deny | -26.2 | -35.2 | 179 | 100 |
| click | -30.9 | -48.4 | 634 | 35 |
| hover | -41.8 | -58.5 | 895 | 30 |
| tick | -29.1 | -42.2 | 1004 | 45 |
| eggTick | -22 | -33.8 | 634 | 90 |
| live | -13.5 | -23.8 | 449 | 374 |
| win | -9.9 | -20.2 | 400 | 629 |
| lose | -13.2 | -22.6 | 318 | 823 |
| placed | -13.7 | -24 | 565 | 409 |
| mark | -19.3 | -30.7 | 1592 | 185 |
| blind | -21 | -28.2 | 3175 | 773 |
| *10 iš karto | -1.9 | -12.1 | 100 | 579 |
