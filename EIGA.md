# Eiga

Rašoma sąžiningai: kas tikrinta, parašyta kaip; kas ne – „neišbandyta“.

## Dabar veikia
- Pilnas raundas prieš botus naršyklėje be serverio: 3 žemėlapiai, 10 gyvūnų, priedai už lašus, kiaušinis centre, mirties kortelė su nukovėjo rodymu.
- Žaidimas tinkle per serverį (kambariai, kodai, botai tuščiose vietose). Po perėjimo į naujas taisykles dviem naršyklėmis **neišbandyta**.

## Užduotys
| Nr. | Būklė | Kaip tikrinau | Kas neveikia ar neišbandyta |
|---|---|---|---|
| 000 | įgyvendinta | `grep` nieko neranda; testai `tests/raundas.test.ts`; 40 mačų: vakarai 51,3 % raundų | kiaušiniu baigiasi 20–24 % raundų, reikia ≥ 25 % |
| 001 | derinama | skaičiai perkelti, −40 % šuolyje, raganosio užmojis ir apsvaigimas (testas) | erelis ir kobra per stiprūs (K/D 2,1 ir 1,6), liūtas žūsta pirmas 48 % |
| 002 | įgyvendinta | Playwright pats žaidė 45 s liūtu ir meška, klaidų konsolėje 0, nuotraukos peržiūrėtos | 3 raundai iš eilės ir ≤ 2 paspaudimai – dar tikrinsiu |
| 005 | iš dalies | mediana 32 s | tikslas 35–65 s |
| 006 | trys žemėlapiai pastatyti | testas: simetrija, keliai iki centro ir Lizdų | nuotraukos iš viršaus ir žaidėjo akių dar nedarytos |
| 007 | įgyvendinta | 47 testai: visi gebėjimai, nuotoliai, sienos, determinizmas 3600 žingsnių | |
| 008 | įgyvendinta | `npm run sim` rašo `sim-rezultatas.json` | 500 mačų balansas dar nepasiektas |

## Kadrų greitis
Čia yra tik programinis vaizdavimas (be vaizdo plokštės), 10 kadrų/s. Tikrame kompiuteryje **neišbandyta**. Simuliacijos žingsnis p95 1–3 ms, 32–61 piešimo kvietimas, 106–263 tūkst. trikampių.
