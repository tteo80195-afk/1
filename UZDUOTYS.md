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

## 2 ratas, 14:40, commit 5919267

Paleidau pats: build, 51 testas, 240 + 270 botų rungtynių su savo sėklomis, žaidžiau meška ir liūtu, du langai tinkle su 100 ms delsa.
**Puiku:** dulkės sutvarkytos, žemėlapiai įgavo veidą, mirties kortelė rodo visą žalą, konsolėje 0 klaidų. Tinkle abu langai matė tą patį nukovimą toje pačioje vietoje.
**Priimta iš viso:** 000, 002, 003, 006, 007, 013, 014, 017, 018 (pastaba dėl trikampių 012).
**Raundo tempas:** mediana 35 s, kiaušiniu 26 %.
**Neišmatuota:** tikras kadrų greitis (nėra vaizdo plokštės), garsai.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

## 015. „Gintaro įlanka“ neteisinga: vakarai laimi tik 25–33 % rungtynių
- **Būsena:** NEPRADĖTA. **Svarba:** A+, svarbiausia likusi klaida
- **Kodėl:** nauja versija, 80 rungtynių `coast`: vakarai 25 %. Vienodos sudėtys, 608 raundai: 202:406. `ice` ir `jungle` lygūs (175:160, 169:168).
- **Ką jau patikrinau, kad tau nereikėtų:**
  - sienos, bazės, Lizdai, laukimo taškai: simetriški;
  - navigacijos grafas pasukus sutampa visiems 10 gyvūnų, kelių ilgiai vienodi: ne jis;
  - apvertus rytų laukimo vietas (`side`, `around`, z poslinkį) niekas nepasikeitė: 202:406;
  - rytai anksčiau pasiekia centrą (raganosis ~0,55 s, liūtas ~0,2 s) ir kiaušinį paima 249 kartus prieš 146.
- **Kas liko:** `nav.next()` pasirenka pirmą iš lygių kelių (vakarai ir rytai nueina skirtingais); susidūrimų sprendimo eilė (x prieš z, `space.query` tvarka) prie laiptų ir rampų; rampų kryptys po pasukimo; `teamSees` skaičiavimo eilė. Greičiausias būdas: užrašyk abiejų pusių tų pačių gyvūnų trajektorijas, vieną pasuk 180° ir rask pirmą žingsnį, kuriame išsiskiria.
- **Kartu pataisyk mano klaidą:** `COAST` 21 ir 20 eilutėse (16 ir 15 nuo nulio) vartuose stovi stulpas `o`. Dėl jo meška ir raganosis į centrą eina **76 m vietoj 47 m**. Stulpus išimk (duomenyse jau pataisyta). Bendras testas: visiems gyvūnams kelias iki centro ≤ 1,15 × trumpiausio gyvūno kelio.
- **Kaip tikrinsiu:** vienodos sudėtys, 200 rungtynių kiekviename žemėlapyje: vakarai 45–55 % raundų.

## 016. Apakimas lieka ekrane mirus
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Kodėl:** žuvau apakintas; mirties kortelė ir stebimas draugas matomi per geltoną rūką. Atkartojau 14:35: po mirties `hud.blind` = 3,8 ir laukia, kol baigsis.
- **Ką padaryti:** mirus ir stebint `blind` nulinamas. Gyvam apakimas ne ilgesnis nei 1,2 s ir ne 97 % baltumo: palik ~25 % matomumo ekrano kraštuose, kad galėtum trauktis.
- **Kaip tikrinsiu:** nuotrauka 200 ms po mirties apakintam: kortelė ir pasaulis aiškūs.

## 001. Balansas: liko kobra
- **Būsena:** beveik PRIIMTA. **Svarba:** B, galutinis derinimas po 015
- **Kodėl:** mano 240 rungtynių (sėkla 777): devyni gyvūnai 44,7–52,3 %, tik kobra 61,5 %. Pirma auka: liūtas 34,7 %, raganosis 28,9 % (buvo 55 ir 61). Puiku.
- **Ką padaryti:** kobrai žala ties nuotolio riba ≤ 40 %. Patikrink gebėjimus, kurie beveik nepataiko: varlės `mud` 3,4 %, kurmio `mound` 21,7 %, dygliuočio `roll` 30 %: ar botas mėto blogai, ar gebėjimas neveikia? Meškos `icewall` naudojama 0,13 karto per raundą: botas nemoka.
- **Kaip tikrinsiu:** 300 rungtynių: kiekvienas 45–55 %, `mud` ir `mound` pataiko ≥ 35 %.

## 004. Smūgio pojūtis
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 002
- **Kodėl:** skirtumas tarp prototipo ir žaidimo, prie kurio grįžti, yra pirmos 100 ms po pataikymo.
- **Ką padaryti:** pagal `DUOMENYS/smugio-pojutis.md`: sustabdymas tik vaizde, kameros smūgis pagal kryptį, blyksnis, dalelės, pataikymo ir atskiras nukovimo ženklas, garsai kuriami kodu, krypties ženklas, iš kur gavai. Smūgio fazės (užmojis, aktyvu, atsigavimas) matomos poza: joks smūgis neturi pataikyti be ženklo.
- **Kaip tikrinsiu:** vaizdai kas 16 ms aplink pataikymą: blyksnis ir ženklas per ≤ 2 kadrus; garsas tame pačiame kadre.

## 005. Botai žaidžia dėl kiaušinio, ne tik mušasi
- **Būsena:** beveik PRIIMTA (kiaušiniu 25,7–29,7 %, raundo mediana 34–36 s). **Svarba:** B. Liko: joks botas nestovi > 8 s be priežasties, palyda eina kartu su nešėju
- **Kodėl:** 610 raundų: 579 išnaikinimai, 28 atšaldymai, 3 išritinimai; raundas vidutiniškai 27 s. Tikslas botams nesvarbus, todėl žaidėjui atrodys kaip muštynės be prasmės.
- **Ką padaryti:** vaidmenys (nešėjas, palyda, gynėjas, šoninis), traukimasis kai < 30 % gyvybių, sprendimas apleisti Lizdą, gebėjimai pagal progą. Lygiai skiriasi reakcija 450 / 300 / 200 ms ir taiklumu, ne gyvybėmis.
- **Kaip tikrinsiu:** ≥ 25 % raundų baigiasi kiaušiniu; joks gyvas botas nestovi > 8 s be priežasties; raundo mediana 35–65 s.

## 008. Balanso matuoklis
- **Būsena:** beveik PRIIMTA: `npm run sim` veikia ir aiškus. Trūksta pusių eilutės su vienodomis sudėtimis (015). **Svarba:** B. **Po:** 001, 005
- **Kodėl:** 10 gyvūnų rankomis nesubalansuosi.
- **Ką padaryti:** `npm run sim` rašo `sim-rezultatas.json`: kiekvieno gyvūno laimėjimų %, nukovimai ir mirtys, žala, gyvenimo trukmė, kiekvieno gebėjimo pataikymo %, 10×10 dvikovų lentelė, raundų trukmės, pabaigos būdai, laimėjimų % pagal pusę. Atsitiktinės sudėtys, keičiamos pusės.
- **Kaip tikrinsiu:** pats paleidžiu 500 rungtynių. Tikslas: kiekvieno gyvūno laimėjimų dalis 45–55 %, nė viena dvikova ne kraštutinesnė nei 75/25, pusių skirtumas < 3 %. Du paleidimai su ta pačia sėkla sutampa.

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
- **Būsena:** NEPRADĖTA. Peržiūrėjau `viewer.html?pose=run`: visi 10 atpažįstami, geras pagrindas. Taisyti: erelio suglausti sparnai atrodo kaip juodų šakų kuokštas; anakondos dėmės prie uodegos kabo ore šalia kūno; kobra be gobto bėgdama panaši į mažą anakondą (gobtą rodyk visada, bent pusiau); liūto kojos iš nugaros per plonos. **Svarba:** B (pradėti, kai 002–004 veikia)
- **Kodėl:** žaidėjas renkasi akimis. Kubas su vardu „liūtas“ nėra liūtas.
- **Ką padaryti:** pagal `DUOMENYS/vaizdas.md`, pradedant nuo liūto, kobros, meškos. Kūnai kuriami kodu, pėdos neslysta, gyvatės juda galvos pėdsaku.
- **Kaip tikrinsiu:** (a) siluetų lapas `?testas=1&siluetai=1`: visi gyvūnai juodi ant balto 64 px; (b) letenos poslinkis pasaulyje, kol ji ant žemės, < 3 cm; (c) nuotraukos ramybėje, bėgant, užsimojus, mirštant: pozą atpažįstu be užrašo; (d) nuotrauką dedu šalia geriausių žanro žaidimų ir rašau, kas prasčiau.

## 012. Kadrų greitis ir svoris
- **Būsena:** NEPRADĖTA. „Gintaro įlanka“ po pagražinimo piešia 399 576 trikampius (riba 350 tūkst.), kvietimai 84 gerai. **Svarba:** B. **Po:** 006
- **Kodėl:** žaidimas naršyklėje pasileidžia ant silpno nešiojamojo; 60 kadrų kovoje svarbiau už šešėlius.
- **Ką padaryti:** biudžetai iš `DUOMENYS/vaizdas.md`; trys kokybės lygiai ir automatinis parinkimas pagal pirmas 5 s; pirmas atsiuntimas ≤ 3 MB suglaudinus.
- **Kaip tikrinsiu:** `kadrai()` 10 gyvūnų kovoje: simuliacija p95 < 2 ms, piešimo kvietimai ≤ 200, trikampiai ≤ 350 tūkst.; `dist` dydis; 10 min. žaidimo atmintis neauga > 10 %. Mano aplinkoje nėra vaizdo plokštės, todėl tikrą 60 kadrų patvirtins tik žmogaus kompiuteris.
