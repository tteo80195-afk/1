# UŽDUOTYS: „Laukinis lizdas“

Šį failą rašo projekto vadovas, tik šakoje `uzduotys`. Code jį skaito po kiekvieno baigto darbo:

```
git fetch origin uzduotys && git show origin/uzduotys:UZDUOTYS.md
git show origin/uzduotys:DUOMENYS/<failas>
```

## Tvarka

1. Imk aukščiausią užduotį, kurios būsena **NEPRADĖTA** arba **GRĄŽINTA**. Užstrigai ilgiau nei 20 min.: parašyk EIGA.md, kas trukdo, ir imk kitą.
2. Dirbk savo šakoje `claude/...`. Įkelk (push) po kiekvienos užduoties, ne rečiau kaip kas 30 min. Įkelta versija visada turi pasileisti.
3. Savo šakoje pildyk `EIGA.md`: užduoties numeris, commit, kaip pats patikrinai, **kas neveikia ar neišbandyta**.
4. Būsenas čia keičiu tik aš, pats patikrinęs: NEPRADĖTA → PRIIMTA arba GRĄŽINTA (su priežastimi).
5. Pirma veikianti funkcija, tada grožis.
6. Repozicija vieša: jokių raktų ir asmens duomenų. Niekur neskelbk, paskyrų nekurk, mokamų dalykų nenaudok.
7. Nieko nekopijuok iš kitų žaidimų, **ir skaičių**: nei kainų, nei veikėjų, nei žemėlapių, nei garsų, nei sąsajos. Išorinis turtas tik CC0 ar OFL, surašytas `LICENCIJOS.md`.

## 2 ratas, 14:58, commit 1361d49

Paleidau pats: build, 55 testai, 240 mišrių ir 180 veidrodinių botų rungtynių, `e2e/smugis.mjs`, apakimo bandymas, žaidžiau kurmiu ir ereliu.
**Priimta iš viso:** 000, 002, 003, 004, 006, 007, 008, 013, 014, 015, 016, 017, 018.
- 015: vienodos sudėtys, vakarai: įlanka 317:344, uostas 323:335, šventykla 351:296 (54 %, dar ribose). Puikiai rasta, kad laukimo taškai buvo sienose.
- 004: blyksnis ir ženklas per 16 ms, kameros pikas 1,31° ties 48 ms, nulis ties 288 ms, sustabdymas ~96 ms.
- 018: kiekvienas žemėlapis atpažįstamas iš vieno žvilgsnio.
**Neišmatuota:** tikras kadrų greitis (nėra vaizdo plokštės), garsai ausimi, tikrų žmonių nuomonė.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

## 019. Sunkūs smūgiai turi turėti užmojį, kurį priešas spėja pamatyti
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Kodėl:** žala įvyksta ~50 ms po paspaudimo visiems. Puolėjui malonu, bet aukai neįmanoma reaguoti: meškos 36 žalos letena krenta be įspėjimo. Todėl kova laimima ne skaitymu, o tuo, kas pirmas prieina. Tai didžiausias likęs skirtumas nuo geriausių artimos kovos žaidimų.
- **Ką padaryti:** pagrindiniam puolimui užmojis simuliacijoje pagal svorį: kurmis, kobra, varlė, erelis 0–60 ms (kaip dabar); liūtas ir anakonda 120 ms; raganosis 200 ms; meška 260 ms. Poza ir garsas prasideda **tame pačiame kadre** kaip paspaudimas, žala užmojo gale, žingsnis iš smūgio zonos per tą laiką išgelbsti. Žalą per sekundę palik tą pačią. Vidutinis botas 35 % atvejų pasitraukia, sunkus 60 %.
- **Kaip tikrinsiu:** testas: priešas, per 200 ms pasitraukęs 1,5 m, meškos smūgio negauna; nuotraukoje 100 ms po paspaudimo iš 15 m matau pakeltą leteną; po to 300 rungtynių, visi 45–55 %.

## 020. Priežastis žaisti dar vieną kartą
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 009
- **Kodėl:** po rungtynių dabar tik rezultatas. Geriausi žaidimai po 10 s jau rodo, ką darysi toliau.
- **Ką padaryti:** rungtynių pabaiga: geriausias momentas (ilgiausia nukovimų serija ar išgelbėtas kiaušinis), mano 3 skaičiai palyginti su mano vidurkiu, gyvūno meistriškumas (10 lygių, atrakina **tik išvaizdą**, pvz. karčių spalvą), 3 trumpi iššūkiai („Nustumk 3 priešus į bedugnę“), mygtukas „Dar kartą“ paspaudžiamas per ≤ 2 s. Viskas naršyklės atmintyje, be paskyrų. Jokių pirkinių ir dienos spaudimo.
- **Kaip tikrinsiu:** baigiu rungtynes, per 2 paspaudimus esu kitose; perkrovus puslapį pažanga lieka; išvalius ar užblokavus atmintį žaidimas veikia.

## 021. Ilgas bandymas: pilnos rungtynės iki 7 be klaidų
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Kodėl:** kiekvienas iš mūsų tikrino 1–3 raundus. Pilnų rungtynių naršyklėje dar niekas nesužaidė iki galo.
- **Ką padaryti:** `e2e/pilnos.mjs`: rungtynės iki 7 su paspartintu laikrodžiu, tada „Dar kartą“ ir antros; matuok atmintį, Three.js geometrijų ir tekstūrų skaičių, DOM mazgus kiekvieno raundo pradžioje.
- **Kaip tikrinsiu:** 0 klaidų; geometrijų skaičius 7 raunde = 2 raundo ± 5 %; atmintis neauga > 10 % per antras rungtynes. Lygiagrečiai pats paleidžiu realiu laiku.

## 001. Balansas: liko raganosis
- **Būsena:** beveik PRIIMTA. **Svarba:** B, galutinis derinimas po 019
- **Kodėl:** 240 rungtynių (sėkla 4242): devyni gyvūnai 45,9–52,7 %, raganosis 58,1 %. `mud` dabar pataiko 65 % (buvo 3,4). Meškos `icewall` vis dar 0,11 karto per raundą, kurmio `mound` 25 %.
- **Kaip tikrinsiu:** 500 rungtynių: kiekvienas 45–55 %; meškos siena naudojama ≥ 0,5 karto per raundą.

## 005. Kiaušinis turi laimėti dažniau
- **Būsena:** GRĄŽINTA. **Svarba:** B. **Po:** 019
- **Kodėl:** kiaušiniu baigiasi 22 % raundų (buvo 26 %), raundo mediana 32,4 s (tikslas 35–65). Vis dar pelningiau tiesiog išsimušti.
- **Ką padaryti:** pirma botų elgesys: laimint skaičiumi nešti, o ne vaikytis; paskutinis likęs gynėjas traukiasi ir laukia progos. Jei neužtenka, šildymas 25 → 20 s.
- **Kaip tikrinsiu:** 300 rungtynių: kiaušiniu 30–45 %, mediana ≥ 38 s, joks gyvas botas nestovi > 8 s be priežasties.

## 009. Pradžiamokslis per 90 sekundžių
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 002, 004
- **Kodėl:** naujokas nusprendžia per pirmą minutę.
- **Ką padaryti:** pagal `DUOMENYS/pradziamokslis.md`. Mokoma veiksmu, ne tekstu; galima praleisti.
- **Kaip tikrinsiu:** pereinu su Playwright imituodamas žaidėją, kuris skaito ir spaudžia tik tai, kas parašyta: ≤ 90 s ir nė vieno ekrano, kuriame neaišku, ką daryti.

## 010. Tinklas: serveris sprendžia, žaidėjas delsos nejaučia
- **Būsena:** pagrindas VEIKIA (14:23: du langai, 100 ms ± 15 ms, abu mato tą pačią baigtį; pataisos šuolis p95 0,47 m liūtui, 0,11 m varlei, tikslas < 0,3). Dar neišbandyta: 2 % nuostoliai, prisijungimas iš naujo, sukčiavimo bandymai. **Svarba:** B. **Po:** 002
- **Kodėl:** PvP be tinklo nėra PvP.
- **Ką padaryti:** pagal `DUOMENYS/tinklas.md`. Serverio pagrindas jau yra (`server/room.ts`), delsos istorija taip pat. Kliento spėjimas ir suderinimas, kitų žaidėjų interpoliacija, serverio atsukimas atgal pataikymams, kambarys pagal kodą, tuščias vietas užpildo botai. Dirbtinės delsos nustatymas bandymams: `?delsa=100&trukdziai=20&nuostoliai=2`.
- **Kaip tikrinsiu:** du Playwright langai viename kambaryje su 100 ms delsa: savas judėjimas atsiliepia ≤ 1 kadru, abu langai mato tą pačią baigtį, suderinimo šuolis < 0,3 m (p95). Klientas, siunčiantis netikrą greitį ar žalą, nieko nelaimi.

## 011. Gyvūnų išvaizda ir animacija
- **Būsena:** pradėta, gerai. Žaidžiant pastebėjau: liūto karčiai iš tamsių spyglių panašūs į dygliuotį, reikia minkštų platesnių sruogų; vandens kraštai šventykloje – balti stačiakampiai rėmai, reikia putos pagal formą. **Svarba:** B (pradėti, kai 002–004 veikia)
- **Kodėl:** žaidėjas renkasi akimis. Kubas su vardu „liūtas“ nėra liūtas.
- **Ką padaryti:** pagal `DUOMENYS/vaizdas.md`, pradedant nuo liūto, kobros, meškos. Kūnai kuriami kodu, pėdos neslysta, gyvatės juda galvos pėdsaku.
- **Kaip tikrinsiu:** (a) siluetų lapas `?testas=1&siluetai=1`: visi gyvūnai juodi ant balto 64 px; (b) letenos poslinkis pasaulyje, kol ji ant žemės, < 3 cm; (c) nuotraukos ramybėje, bėgant, užsimojus, mirštant: pozą atpažįstu be užrašo; (d) nuotrauką dedu šalia geriausių žanro žaidimų ir rašau, kas prasčiau.

## 012. Kadrų greitis ir svoris
- **Būsena:** NEPRADĖTA. „Gintaro įlanka“ piešia 394–400 tūkst. trikampių (riba 350), „Samanų šventykla“ 310 tūkst., kvietimai 84–88 gerai. Spėju (nematavau), kad daugiausia suvalgo toli esantys gyvūnai ir augalai: jiems reikia paprastesnės versijos nuo 25 m. **Svarba:** B. **Po:** 006
- **Kodėl:** žaidimas naršyklėje pasileidžia ant silpno nešiojamojo; 60 kadrų kovoje svarbiau už šešėlius.
- **Ką padaryti:** biudžetai iš `DUOMENYS/vaizdas.md`; trys kokybės lygiai ir automatinis parinkimas pagal pirmas 5 s; pirmas atsiuntimas ≤ 3 MB suglaudinus.
- **Kaip tikrinsiu:** `kadrai()` 10 gyvūnų kovoje: simuliacija p95 < 2 ms, piešimo kvietimai ≤ 200, trikampiai ≤ 350 tūkst.; `dist` dydis; 10 min. žaidimo atmintis neauga > 10 %. Mano aplinkoje nėra vaizdo plokštės, todėl tikrą 60 kadrų patvirtins tik žmogaus kompiuteris.
