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

## Peržiūra 14:17, commit c90be93

Paleidau pats: `npm ci`, `typecheck`, `build` be klaidų, 49 testai žali, 360 botų rungtynių su savo sėklomis, žaidžiau meška ir varle, žiūrėjau nuotraukas.
**Didžiulis žingsnis pirmyn**, EIGA.md sąžininga, taip ir toliau. Sprendimai per vieną valandą: savas tikslas, sava ekonomika, žaidimas be serverio, trys žemėlapiai, tikrai skirtingas judėjimas.
**Raundo tempas geras:** kiaušinis 10 s, pirma žala ~10 s, pirmas nukovimas ~13 s, raundo pabaiga ~31 s (mediana).
**Blogai:** 014 pataisyta tik trečdaliu (ekranas baltas), vienas žemėlapis neteisingas (015), apakimas lieka mirus (016), kobra ir erelis per stiprūs (001).
**Neišmatuota:** tikras kadrų greitis; čia nėra vaizdo plokštės.

| Nr. | Būsena |
|---|---|
| 000 | **PRIIMTA** (kiaušiniu 25,7–29,7 %; pusių skirtumas perkeltas į 015) |
| 002 | **PRIIMTA** su papildymu 017 |
| 003 | **PRIIMTA**: meška 1,05 s ir 3,9 m, kobra 0,03 s ir 0,25 m. Pastaba: raganosis stabdo 8,9 m, tai per daug, tikslas 4–5 m |
| 006 | **PRIIMTA** kaip išdėstymas; pusių skirtumas 015, išvaizda 018 |
| 007 | **PRIIMTA** (49 testai). Naujiems radiniams pridėk testus |
| 013 | beveik: 20 iš 20 rungtynių su neigiamais id baigėsi. **Liko** `try/catch` kiekvienam kambariui: dabar viena klaida vis dar nužudo visus |

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

## 013. Vieno kambario klaida neturi nužudyti serverio
- **Būsena:** GRĄŽINTA (id pataisyta, apsauga ne). **Svarba:** A
- **Ką padaryti:** `Room.tick` kvietimas su `try/catch`: klaida į žurnalą, tas kambarys gauna žinutę ir uždaromas, kiti žaidžia toliau.
- **Kaip tikrinsiu:** tyčia mestas `throw` viename kambaryje; kitas kambarys baigia rungtynes.

## 014. SKUBU: dulkės apakina, gyvūno nesimato
- **Būsena:** GRĄŽINTA 14:17. **Svarba:** A+. Pataisyta tik 1 priežastis iš 3, todėl dabar blogiau nei prieš: meškos ir varlės kojos dingsta baltame sprogime kas antrą žingsnį. Punktus 2 ir 3 išbandžiau savo kopijoje, veikia
- **Kodėl:** nėra nei kibirkščių, nei dulkių, nei gebėjimų zonų. Pataisius vien pirmą klaidą, dulkės po letenomis tampa balta liepsna per pusę ekrano.
- **Trys priežastys faile `client/src/render/fx.ts`:**
  1. 18 ir 34 eil. `#include <colorspace_fragment>` stovi eilutės viduryje; Three.js jį pakeičia tik eilutės pradžioje. Reikia `\n#include <colorspace_fragment>\n`.
  2. Dalelių spalva padauginama iš skaidrumo **prieš** spalvų erdvės vertimą, todėl silpnos dalelės sušvinta baltai. Pirma `gl_FragColor=vec4(spalva, a*(1.-vM.z));`, tada `#include`, tada `gl_FragColor.rgb*=a;`
  3. Dydžio `h` visada 900, nors piešiama mažesne raiška (`scale 0.55`), todėl dalelės iki 3 kartų per didelės. `onBeforeRender` metu `h = piešimo aukštis / (2 * tan(fov / 2))`.
- **Kaip tikrinsiu:** konsolėje 0 klaidų meniu ir per visas rungtynes; bėgant dulkės neuždengia gyvūno; dalelių dydis nesikeičia keičiant kokybę.

## 015. „Gintaro įlanka“ neteisinga: vakarai laimi tik 32 % rungtynių
- **Būsena:** NEPRADĖTA. **Svarba:** A+
- **Kodėl:** 200 rungtynių `coast` (sėklos 901 ir 902): vakarai 33 % ir 31 %. `ice` ir `jungle` maždaug lygu. Tavo 40 rungtynių imties neužteko tam pamatyti.
- **Kas jau atmesta:** siena, bazės, Lizdai ir laukimo taškai pasukus sutampa. **Vienodos** sudėtys abiejose pusėse duoda 140:265 raundus; rytai kiaušinį paima 249 kartus, vakarai 146. Raganosis iš rytų iki centro ateina ~0,5 s greičiau.
- **Kur ieškoti:** (1) `nav.ts` vienodo atstumo kelių parinkimas priklauso nuo tinklelio eilės, todėl pusės eina skirtingai; (2) `bots.ts` `around()` ir `side` poslinkiai: rytams pridedamas `+0.4`, vakarams 0, o `((slot * 5) % 3) * 3 - 3` pasukus neapsiverčia; (3) žaidėjų apdorojimo eilė žingsnyje: komanda 0 visada pirma.
- **Kaip tikrinsiu:** vienodos sudėtys, 200 rungtynių kiekviename žemėlapyje: vakarai 45–55 % raundų. Įdėk į `npm run sim` atskirą eilutę ir testą.

## 016. Apakimas lieka ekrane mirus
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Kodėl:** žuvau apakintas; mirties kortelė ir stebimas draugas dar 4+ s matomi per baltą rūką. Negali suprasti, kas nutiko.
- **Ką padaryti:** mirus ir stebint `blind` nulinamas. Gyvam apakimas ne ilgesnis nei 1,2 s ir ne 97 % baltumo: palik ~25 % matomumo ekrano kraštuose, kad galėtum trauktis.
- **Kaip tikrinsiu:** nuotrauka 200 ms po mirties apakintam: kortelė ir pasaulis aiškūs.

## 001. Balansas: kobra ir erelis per stiprūs, liūtas ir raganosis žūsta pirmi
- **Būsena:** GRĄŽINTA. **Svarba:** A. Daryk po 015, nes šališkas žemėlapis iškreipia skaičius
- **Kodėl:** mano 160 rungtynių (sėkla 500): kobra laimi 63,7 % (K/D 1,8), erelis 61,4 % (1,48); anakonda 39,3 %, kurmis 39,6 %; liūtas pirmas žūsta 35,7 % raundų (buvo 55 %, gerėja), jo K/D 0,57.
- **Ką padaryti:** kobrai ir ereliui mažinti ne gyvybes, o saugų atstumą: pagrindinio puolimo žala ties riba ≤ 40 %, erelis ore ne ilgiau 3 s be nusileidimo. Anakondai ir kurmiui didinti pataikymo tikimybę: `coil` 69,6 %, `burrow` 55,7 %, `mound` 21,5 %. Varlės `mud` pataiko tik 3,4 %: botas mėto netaikliai arba gebėjimas neveikia, patikrink.
- **Kaip tikrinsiu:** 300 rungtynių trijuose žemėlapiuose: kiekvienas gyvūnas 43–57 %, liūto ir raganosio K/D ≥ 0,75, pirma auka ≤ 35 % raundų.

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

## 017. Mirties kortelė ir pirmi kadrai
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Kodėl:** kortelė puiki, bet rodo tik nukovėjo žalą („90 žalos iš 260“): iš ko gavau kitas 170, nežinau. Pirmas kovos kadras juodas (matosi tik HUD), nes šeideriai kompiliuojami jau prasidėjus.
- **Ką padaryti:** eilutė kiekvienam priešui: portretas, gebėjimas, žala. Šeiderius sukompiliuoti (`renderer.compile`) per pasirengimą, kol rodomas priedų langas.
- **Kaip tikrinsiu:** eilučių suma = mano gyvybės ± 1; nuotrauka 100 ms nuo kovos pradžios ne juoda.

## 018. Žemėlapiai turi turėti veidą
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 014, 015
- **Kodėl:** „Šerkšno uostas“ ir „Samanų šventykla“ dabar yra vienodi didžiuliai blokai: stovėdamas prie sienos nežinau, kurioje vietoje esu. „Gintaro įlanka“ (namai, laivas, vėliavos) daug geresnė, sek ja.
- **Ką padaryti:** kiekviename žemėlapyje 4 skirtingi orientyrai, matomi iš bet kur (bokštas, laivas, statula, medis); kiekvienas kambarys savo spalvos akcento; Lizdai šviečia ir matosi iš 40 m; laužoma, laipiojama ir siaura vieta pažymėta visur vienodai.
- **Kaip tikrinsiu:** 6 nuotraukos iš žaidėjo akių kiekviename žemėlapyje be HUD: pasakau, kur esu. Kvietimų ≤ 200.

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
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 002
- **Kodėl:** PvP be tinklo nėra PvP.
- **Ką padaryti:** pagal `DUOMENYS/tinklas.md`. Serverio pagrindas jau yra (`server/room.ts`), delsos istorija taip pat. Kliento spėjimas ir suderinimas, kitų žaidėjų interpoliacija, serverio atsukimas atgal pataikymams, kambarys pagal kodą, tuščias vietas užpildo botai. Dirbtinės delsos nustatymas bandymams: `?delsa=100&trukdziai=20&nuostoliai=2`.
- **Kaip tikrinsiu:** du Playwright langai viename kambaryje su 100 ms delsa: savas judėjimas atsiliepia ≤ 1 kadru, abu langai mato tą pačią baigtį, suderinimo šuolis < 0,3 m (p95). Klientas, siunčiantis netikrą greitį ar žalą, nieko nelaimi.

## 011. Gyvūnų išvaizda ir animacija
- **Būsena:** NEPRADĖTA. Peržiūrėjau `viewer.html?pose=run`: visi 10 atpažįstami, geras pagrindas. Taisyti: erelio suglausti sparnai atrodo kaip juodų šakų kuokštas; anakondos dėmės prie uodegos kabo ore šalia kūno; kobra be gobto bėgdama panaši į mažą anakondą (gobtą rodyk visada, bent pusiau); liūto kojos iš nugaros per plonos. **Svarba:** B (pradėti, kai 002–004 veikia)
- **Kodėl:** žaidėjas renkasi akimis. Kubas su vardu „liūtas“ nėra liūtas.
- **Ką padaryti:** pagal `DUOMENYS/vaizdas.md`, pradedant nuo liūto, kobros, meškos. Kūnai kuriami kodu, pėdos neslysta, gyvatės juda galvos pėdsaku.
- **Kaip tikrinsiu:** (a) siluetų lapas `?testas=1&siluetai=1`: visi gyvūnai juodi ant balto 64 px; (b) letenos poslinkis pasaulyje, kol ji ant žemės, < 3 cm; (c) nuotraukos ramybėje, bėgant, užsimojus, mirštant: pozą atpažįstu be užrašo; (d) nuotrauką dedu šalia geriausių žanro žaidimų ir rašau, kas prasčiau.

## 012. Kadrų greitis ir svoris
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 006
- **Kodėl:** žaidimas naršyklėje pasileidžia ant silpno nešiojamojo; 60 kadrų kovoje svarbiau už šešėlius.
- **Ką padaryti:** biudžetai iš `DUOMENYS/vaizdas.md`; trys kokybės lygiai ir automatinis parinkimas pagal pirmas 5 s; pirmas atsiuntimas ≤ 3 MB suglaudinus.
- **Kaip tikrinsiu:** `kadrai()` 10 gyvūnų kovoje: simuliacija p95 < 2 ms, piešimo kvietimai ≤ 200, trikampiai ≤ 350 tūkst.; `dist` dydis; 10 min. žaidimo atmintis neauga > 10 %. Mano aplinkoje nėra vaizdo plokštės, todėl tikrą 60 kadrų patvirtins tik žmogaus kompiuteris.
