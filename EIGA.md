# Eiga

Rašoma sąžiningai: kas tikrinta, parašyta kaip; kas ne – „neišbandyta“.

## Dabar veikia
- Pilnas raundas prieš botus naršyklėje be serverio: 3 žemėlapiai, 10 gyvūnų, priedai už lašus, kiaušinis centre, mirties kortelė su nukovėjo rodymu.
- Pamoka: 8 žingsniai, vienas darbas ekrane, pabaigoje – tikras mačas prieš lengvus botus.
- Žaidimas tinkle per serverį: kambariai, kodai, botai tuščiose vietose, sugrįžimas iš naujo. Išbandyta dviem naršyklėmis.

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
