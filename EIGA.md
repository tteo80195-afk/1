# Eiga

Rašoma sąžiningai: kas tikrinta, parašyta kaip; kas ne – „neišbandyta“.

## Dabar veikia
- Pilnas raundas prieš botus naršyklėje be serverio: 3 žemėlapiai, 10 gyvūnų, priedai už lašus, kiaušinis centre, mirties kortelė su nukovėjo rodymu.
- Žaidimas tinkle per serverį (kambariai, kodai, botai tuščiose vietose). Po perėjimo į naujas taisykles dviem naršyklėmis **neišbandyta**.

## Užduotys
| Nr. | Būklė | Kaip tikrinau | Kas neveikia ar neišbandyta |
|---|---|---|---|
| 000 | įgyvendinta | `grep` nieko neranda; testai `tests/raundas.test.ts`; 40 mačų: vakarai 51,3 % raundų | kiaušiniu baigiasi 20–24 % raundų, reikia ≥ 25 % |
| 001 | derinama | matuoklis dabar naudoja tuos pačius numerius kaip serveris | naujas judėjimas vėl pakeitė balansą, žr. 008 |
| 002 | įgyvendinta, grąžinti punktai pataisyti | `node e2e/ekranai.mjs <aplankas> 1440 900` ir `960 540`: 10 ekranų, visus peržiūrėjau. Mirties kortelėje gautos žalos sąrašas pagal gebėjimą ir priešą; mažame lange sąsaja mažėja proporcingai; meniu gyvūnas visada laisvoje vietoje | 3 raundai iš eilės naršyklėje – tikrinama |
| 003 | įgyvendinta | `npm test` (`tests/judejimas.test.ts`): kiekviena pora skiriasi ≥ 3 iš 6 dydžių ≥ 25 %; 60 s atsitiktinės įvesties 3 žemėlapiuose × 10 gyvūnų | lentelė: `RODYK=1 npx vitest run tests/judejimas.test.ts` |
| 004 | įgyvendinta | `node e2e/smugis.mjs lion` (ir bear, eagle) matuoja kas 16 ms: blyksnis ir ženklas tame pačiame kadre, kameros pikas ≤ 48 ms, nulis iki 290 ms | garsai girdėti ausimi **neišbandyta**; priešo paprastos atakos užmojis tik animacijoje |
| 005 | iš dalies | mediana 32 s | tikslas 35–65 s |
| 006 | trys žemėlapiai pastatyti | testas: simetrija, keliai iki centro ir Lizdų | nuotraukos iš viršaus ir žaidėjo akių dar nedarytos |
| 007 | įgyvendinta | 47 testai: visi gebėjimai, nuotoliai, sienos, determinizmas 3600 žingsnių | |
| 008 | įgyvendinta | `npm run sim` rašo `sim-rezultatas.json` | 500 mačų balansas dar nepasiektas |
| 013 | ištaisyta | `tests/kambarys.test.ts`: tyčinė klaida viename kambaryje kito nenutraukia; 6 mačai su neigiamais numeriais | rasta dar viena tos pačios šaknies klaida: serveryje botai netaikydavo į kitus botus, ištaisyta |
| 014 | ištaisyta | šeideris su naujomis eilutėmis, spalva dauginama po vertimo, dydis pagal piešimo aukštį ir regos lauką; konsolėje klaidų 0 | |
| 011 | pradėta | nuotraukos iš `viewer.html`: erelio sparnai, anakondos dėmės, kobros gobtas, liūto karčiai ir kojos pataisyti | siluetų lapas dar nepadarytas |

## Kadrų greitis
Čia yra tik programinis vaizdavimas (be vaizdo plokštės), 10 kadrų/s. Tikrame kompiuteryje **neišbandyta**. Simuliacijos žingsnis p95 1–3 ms, 32–61 piešimo kvietimas, 106–263 tūkst. trikampių.
