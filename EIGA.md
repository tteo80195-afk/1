# Eiga

Rašoma sąžiningai: kas tikrinta, parašyta kaip; kas ne – „neišbandyta“.

## Dabar veikia
- Pilnas raundas prieš botus naršyklėje be serverio: 3 žemėlapiai, 10 gyvūnų, priedai už lašus, kiaušinis centre, mirties kortelė su nukovėjo rodymu.
- Pamoka: 8 žingsniai, vienas darbas ekrane, pabaigoje – tikras mačas prieš lengvus botus.
- Žaidimas tinkle per serverį: kambariai, kodai, botai tuščiose vietose, sugrįžimas iš naujo. Išbandyta dviem naršyklėmis.

## Užsakovo eilė (patikra 14:40)
| Darbas | Būklė | Kaip tikrinau |
|---|---|---|
| Balansas ir žemėlapių pusės | įgyvendinta, po 022 derinama iš naujo | 390 mačų (sėklos 1001–1003) prieš naują atšokį: visi 46,6–54,9 %, kiaušiniu 36,3 %, mediana 39 s. Pusės vienodomis sudėtimis po 120 mačų: vakarai 51,4 / 51,7 / 50,1 % raundų. Po naujo atšokio galutinis skaičius **dar nematuotas** |
| Kamera ankštumoje, žymeklis su atstumu, takelis pirmus 2 raundus | padaryta | nuotraukos ir automatinis naujokas; takelis grįžta, jei 1,2 s stovi įrėmęs |
| Bendražygių vardai | padaryta | `node e2e/vardai.mjs`: keturi bendražygiai krūvoje 4, 9 ir 16 m atstumu, persidengimas 0 px, vardai mažėja; tikslo ženklas vardų nebeuždengia |
| Smūgio pojūtis | padaryta | `node e2e/smugis.mjs lion <aplankas>` išsaugo 10 kadrų prieš smūgį ir 10 po jo; kiekvieno gyvūno pataikymas turi savo garsą (ausimis **neišbandyta**) |
| Pradžiamokslis per 90 s | padaryta | `node e2e/pamoka.mjs`: 57 s, 0 klaidų |
| Poligonas be laukimo, žalos skaitiklis | padaryta | `node e2e/poligonas.mjs`: visų 10 gyvūnų visi 4 gebėjimai suveikia po du kartus iš eilės, skaitiklis skaičiuoja |
| Kambarių apsauga | padaryta | `tests/apsauga.test.ts`: vardų ir pokalbio filtras, riba kiekvienai žinučių rūšiai, 4 KB dydžio riba, 40 jungčių iš vieno adreso |
| Priėmimas: naujokas nuneša kiaušinį per 3 raundus | padaryta | `node e2e/naujokas.mjs <žemėlapis> <gyvūnas> <sėkla>`: mato tik ekraną, seka rodykles ir žymeklį, nekovoja |

## Užduotys (3 ratas)
| Nr. | Būklė | Kaip tikrinau | Kas neveikia ar neišbandyta |
|---|---|---|---|
| 022 | įgyvendinta | atšokis tą pačią akimirką, kai paspaudžiamas Shift; tylus ėjimas – V. `tests/atsokis.test.ts` eina per tikrą klaviatūros kodą (`client/src/input.ts`): iš 2,2 ir 2,7 m, reaguojant per 0,25 s, visi 8 lengvieji išvengia meškos ir raganosio (užmojai 0,34 s), per 0,35 s – ne. Gyvačių uodega atšokio metu nebeskaičiuojama | |
| 024 | įgyvendinta | `tests/pamoka.test.ts`: be Shift baigiama per < 90 s, nieko nespaudžiant joks žingsnis netrunka > 20 s | |
| 025 | įgyvendinta | `node e2e/grumtynes.mjs <aplankas>`: 10 nuotraukų centre, peržiūrėtos; užsimojusi meška ar raganosis švyti | |
| 026 | įgyvendinta | švari kopija pagal README: `npm ci`, `npm start` – veikia | žaidimas dviem tikrais kompiuteriais **neišbandytas** |
| 005 | įgyvendinta | išbandžiau po vieną: šilimas 25→20 s, gydymas Lizde (3 ir 4 per s), 17–18 s šilimas, +8 ir +15 % gyvybių. Liko: 20 s, 4 gyvybės per s Lizde, +15 % gyvybių. Kiaušiniu 36,3 %, mediana 37,7–39,5 s (390 mačų) | |
| 001 | įgyvendinta, po 022 derinama iš naujo | 390 mačų (sėklos 1001–1003) prieš naują atšokį: visi 46,6–54,9 %, kiaušiniu 36,3 %, mediana 39 s. Pusės vienodomis sudėtimis po 120 mačų: vakarai 51,4 / 51,7 / 50,1 % raundų. Po naujo atšokio galutinis skaičius **dar nematuotas** | |
| 010 | ištaisyta | `node e2e/tinklas.mjs`: piešimas išjungtas, kad matuotume tinklą. RTT 123 ms (prašyta 100 ± 20), pataisų p95 0,00 m, didžiausia 0,79 m (pastūmimas). Atgimimas nebelaikomas paklaida | tikras internetas **neišbandyta** |
| 012 | iš dalies | jei pirmos 5 s mačo lėtos, kokybė sumažėja pati ir tai parašoma. su CDP 4× lėtinimu **dar nematuota**; lėtame bandymų kompiuteryje pranešimas pasirodo (nuotrauka peržiūrėta); 10 min. atmintis **dar nematuota** | tikri kadrai su vaizdo plokšte **neišbandyta** |
| 020 | įgyvendinta | `node e2e/saugykla.mjs`: pažanga lieka po perkrovimo; išvalyta, sugadinta ir uždrausta saugykla žaidimo nesustabdo. „Dar kartą“ – vienas paspaudimas; ≤ 2 s tikrame kompiuteryje **neišbandyta** (čia be vaizdo plokštės 3 s) | |
| 021 | įgyvendinta, galutinis bandymas **dar neleistas** | `node e2e/pilnos.mjs`: dvi pilnos rungtynės per „Dar kartą“ | |
| 023 | įgyvendinta | F laikymas nenutraukiamas puolant; pamokos pradžioje liūtas nebėga; klavišai keičiami nustatymuose; pultelis (`node e2e/pultelis.mjs`, dirbtinis pultelis); priešai pažymėti kita forma, ne tik spalva; kamera prie sienos daro kūną permatomą; kobros gobtas ir storesnė anakonda (`node e2e/siluetai.mjs`) | tikras pultelis rankose **neišbandyta** |

Bandymų metu rasta ir ištaisyta: senas puslapis su atnaujintu serveriu neteisingai suprasdavo būseną ir veikėjas šokinėdavo. Dabar tikrinama protokolo versija ir puslapis persikrauna (`node e2e/versija.mjs`). Kobros galvos pataikymo sfera buvo žemiau matomos galvos; dabar sutampa.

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
