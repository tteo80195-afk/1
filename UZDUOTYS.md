# UŽDUOTYS: gyvūnų PvP žaidimas (darbinis vardas NASRAI)

Šį failą rašo projekto vadovas, tik šakoje `uzduotys`. Code jį skaito po kiekvieno baigto darbo:

```
git fetch origin uzduotys && git show origin/uzduotys:UZDUOTYS.md
git show origin/uzduotys:DUOMENYS/<failas>
```

## Tvarka

1. Imk aukščiausią užduotį, kurios būsena **NEPRADĖTA** arba **GRĄŽINTA** ir kurios priklausomybės padarytos. Užstrigai ilgiau nei 20 min.: parašyk EIGA.md, kas trukdo, ir imk kitą.
2. Dirbk savo šakoje `claude/...`. Įkelk (push) bent po kiekvienos užduoties, geriau kas 20–30 min. Įkelta versija visada turi pasileisti.
3. Savo šakoje pildyk `EIGA.md`: užduoties numeris, kas padaryta, commit, kaip pats patikrinai, **kas neveikia ar neišbandyta**.
4. Būsenas čia keičiu tik aš, kai pats paleidžiu ir patikrinu: NEPRADĖTA → PRIIMTA arba GRĄŽINTA (su priežastimi).
5. Pirma veikianti funkcija, tada grožis. Skaičių (gyvybės, žala, laikai) nerašyk į kodą: jie gyvena duomenų faile.
6. Repozicija vieša: jokių raktų, slaptažodžių, asmens duomenų. Niekur neskelbk, paskyrų nekurk, mokamų dalykų nenaudok.
7. Nieko nekopijuok iš kitų žaidimų: nei vardų, nei veikėjų, nei žemėlapių, nei garsų, nei sąsajos. Išorinis turtas tik CC0 ir surašytas `LICENCIJOS.md`; geriausia viską kurti kodu.

## Kaip tikrinsiu (vienodos komandos, prašau jų laikytis)

| Komanda | Ką turi daryti |
|---|---|
| `npm ci && npm run build` | be klaidų, TypeScript `strict` |
| `npm test` | vienetų testai, baigiasi kodu 0 |
| `npm run dev` | žaidimas http://localhost:5173, veikia be serverio prieš botus |
| `npm run sim -- --rungtynes 200 --seed 1` | botų rungtynės be vaizdo, rezultatas `sim-rezultatas.json` |
| `npm run server` | tinklo serveris (nuo 010) |

Automatiniam žaidimui reikia adreso parametrų `?testas=1&gyvunas=liutas&zemelapis=1&seed=1&botai=9` (iškart į raundą, be meniu) ir objekto `window.__nasrai`:
`busena()` grąžina paprastą JSON: `{tikas, faze, laikas, zaidejai:[{id, komanda, gyvunas, x, y, z, vx, vy, vz, kryptis, gyvybes, gyvas, gebejimai:[{id, likoMs}]}], ivykiai:[...]}`;
`kadrai()` grąžina `{fps, kadroMsP50, kadroMsP95, simMsP95, piesimoKvietimai, trikampiai}`;
`ivestis({priekin, sonu, posukis, pakreipimas, suolis, puolimas, g1, g2, g3, ypatingas})` valdo žaidėją taip pat kaip klaviatūra.
Be `?testas=1` šio objekto nebūna.

---

## 001. Pamatas: simuliacija atskirai nuo vaizdo
- **Būsena:** NEPRADĖTA. **Svarba:** A (blokuoja viską)
- **Kodėl:** ta pati simuliacija turi veikti naršyklėje prieš botus, serveryje ir balanso skaičiavimuose be vaizdo. Jei ją sulipdysim su Three.js, tinklą ir balansą teks perrašyti.
- **Ką padaryti:** Vite + TypeScript (`strict`) + Three.js. Aplankai `src/sim` (jokio importo iš `three` ar DOM), `src/vaizdas`, `src/ivestis`, `src/tinklas`, `server`, `duomenys`. Simuliacija pastoviu 60 Hz žingsniu, vaizdas interpoliuoja tarp dviejų žingsnių. Atsitiktinumas tik iš sėklos (seed). Viena funkcija `zingsnis(busena, ivestys) → busena/ivykiai`. Komandos iš lentelės viršuje.
- **Kaip tikrinsiu:** (a) `npm ci && npm run build && npm test` praeina švarioje kopijoje; (b) `grep -rE "three|document|window" src/sim` nieko neranda; (c) testas: ta pati sėkla ir įvestys 3600 žingsnių du kartus duoda identišką būsenos maišą (hash); (d) 10 žaidėjų žingsnis Node aplinkoje < 1 ms (p95).

## 002. Judėjimas: trys gyvūnai, kuriuos atpažintum užsimerkęs
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 001
- **Kodėl:** tai pagrindinis žaidimo pažadas. Jei liūtas ir kobra juda vienodai, tai tik skirtingos kaukės.
- **Ką padaryti:** trečio asmens kamera su pelės užraktu (pointer lock), kamera neįlenda į sienas. Bandymų arena su siena, 3 aukščio pakopomis, siauru 0,8 m plyšiu ir šlaitu. Trys gyvūnai:
  - **liūtas:** greitas įsibėgėjimas, trumpas sprintas su ištverme, ilgas šuolis pirmyn, platus posūkis sprinte;
  - **kobra:** žema, šliaužia banguodama, telpa į plyšį, beveik nešoka, bet greitai kyla šiurkščiomis sienomis, akimirksniu apsisuka;
  - **poliarinė meška:** lėtai įsibėgėja, sunkiai sustoja (inercija), įsibėgėjusi pralaužia silpnas sienas, žingsniai purto kamerą šalia esantiems.
  Kiekvienas turi savo kapsulės plotį ir aukštį, kameros aukštį, atstumą ir regos lauką. Tikslūs skaičiai: `DUOMENYS/gyvunai.json`, kortelės `DUOMENYS/gyvunai.md`.
- **Kaip tikrinsiu:** per `ivestis()` matuoju 5 dydžius: laiką iki 90 % didžiausio greičio, didžiausią greitį, stabdymo kelią, posūkio spindulį bėgant, šuolio aukštį ir ilgį. Kiekvienai gyvūnų porai bent 3 iš 5 turi skirtis ≥ 25 %. Kobra pralenda pro 0,8 m plyšį, kiti du ne. Per 60 s atsitiktinės įvesties niekas neiškrenta už žemėlapio ir neįstringa sienoje.

## 003. Kova: pagrindinis smūgis, 3 gebėjimai, ypatingas, mirtis
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 002
- **Kodėl:** be aiškaus „pataikiau / mane pataikė“ nėra žaidimo.
- **Ką padaryti:** duomenimis aprašoma gebėjimų sistema su trimis fazėmis (užmojis, aktyvu, atsigavimas), kad priešas matytų ženklą ir spėtų reaguoti. Smūgio tūris (kūgis, sfera, sviedinys, linija), kliūtys stabdo žalą. Būsenos: sulėtinimas, nuodai, apsvaiginimas, pastūmimas, sugriebimas, nematomumas. Komandos draugų nežeidžia. Trys gyvūnai iš 002 su pilnais rinkiniais. Mirus rodoma: kas nukovė, kuriuo gebėjimu, kiek žalos iš kiekvieno priešo, ir 3 s žvilgsnis į nukovėją.
- **Kaip tikrinsiu:** vienetų testas kiekvienam gebėjimui (pataiko, nepataiko už nuotolio ribos, siena sustabdo). Ekrano nuotraukoje po mirties per 2 s suprantu, kas ir kuo mane nukovė. Joks smūgis > 40 % priešo gyvybių neturi trumpesnio nei 300 ms užmojo.

## 004. Raundas 5 prieš 5 su botais, nuo pradžios iki pabaigos
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 003
- **Kodėl:** botai yra ir žaidimo turinys be interneto, ir balanso matuoklis.
- **Ką padaryti:** raundo taisyklės iš `DUOMENYS/SPRENDIMAI.md` (Gintaro širdis); priedai ir lašai iš `DUOMENYS/ekonomika.md`. Fazės: pasirengimas 15 s, kova iki 100 s, pabaiga 5 s; rungtynės iki 7 laimėtų raundų. Botai: kelio paieška (navigacijos tinklas ar taškų grafas, atsižvelgiant į gyvūno plotį ir laipiojimą), taikinio pasirinkimas, gebėjimai pagal situaciją, atsitraukimas kai mažai gyvybių, Širdies nešimas ir gynimas. Trys lygiai: reakcija 450 / 300 / 200 ms ir taiklumo paklaida; botai nemato kiaurai sienų.
- **Kaip tikrinsiu:** `npm run sim -- --rungtynes 50` baigia visas rungtynes be klaidų ir be užstrigusių botų (nė vienas gyvas botas nestovi > 8 s be priežasties). Raundo mediana 35–75 s. Bent 25 % raundų baigiasi Širdimi, ne išnaikinimu. Naršyklėje pats sužaidžiu 3 raundus.

## 005. Smūgio pojūtis
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 003
- **Kodėl:** skirtumas tarp prototipo ir žaidimo, prie kurio grįžti, yra pirmos 100 ms po pataikymo.
- **Ką padaryti:** pagal `DUOMENYS/smugio-pojutis.md`. Bent: smūgio sustabdymas (hitstop) tik vaizde, ne simuliacijoje; kameros smūgis pagal kryptį; taikinio blyksnis ir atšokimo poza; dalelės kontakto taške; žalos skaičius; pataikymo ženklas; atskiras garsas pataikymui, kritiniam, nukovimui (WebAudio, kuriama kodu); krypties ženklas, iš kur gavai. Nustatymuose galima mažinti kameros purtymą ir blyksnius.
- **Kaip tikrinsiu:** nuotraukų seka kas 16 ms aplink pataikymą: blyksnis ir pataikymo ženklas per ≤ 2 kadrus nuo įvykio. Garsas paleidžiamas tame pačiame kadre (tikrinu `ivykiai` ir WebAudio laiką). Pataikymo ir nukovimo ženklai skiriasi iš pirmo žvilgsnio.

## 006. Pirmas žemėlapis: siauri, vertikalūs, laužomi keliai
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 002
- **Kodėl:** gyvūnų skirtumai įgauna prasmę tik tada, kai skirtingi gyvūnai eina skirtingais keliais.
- **Ką padaryti:** žemėlapis Nr. 1 iš `DUOMENYS/zemelapiai.json` (paaiškinimai `zemelapiai.md`, vaizdas `zemelapiai.png`). 2 ir 3 paruošti, bet juos daryk tik priėmus pirmą. Žemėlapis aprašytas duomenimis, ne kodu. Kelių žymos: `siauras` (plotis < 1 m), `vertikalus` (laipiojama siena), `lauzomas` (siena su gyvybėmis, lūžta sunkiam gyvūnui ar nuo žalos), `vanduo`.
- **Kaip tikrinsiu:** automatinis pasiekiamumo testas: ilgiai sutampa su lentele `zemelapiai.md` (± 5 %); iš kiekvienos bazės pasiekiami abu Lizdai visiems gyvūnams; bent 3 atskiri keliai į kiekvieną; bent po vieną kelią, kuriuo gali tik maži, tik laipiojantys ir tik laužantys. Laikas iki centro abiem komandoms skiriasi < 3 %. Nuotrauka iš viršaus ir iš žaidėjo akių 6 taškuose.

## 007. Visi 10 gyvūnų
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 003 ir `DUOMENYS/gyvunai.json`
- **Kodėl:** 5 prieš 5 be pasikartojimų reikia bent 10.
- **Ką padaryti:** likę 7 gyvūnai pagal korteles: skaičiai, 3 gebėjimai ir ypatingas, savas judėjimas ir savas siluetas.
- **Kaip tikrinsiu:** visų 10 siluetai juodai ant balto 64 px aukščio: atpažįstu kiekvieną be užrašo. Kiekvienas gebėjimas turi testą. Judėjimo matavimas kaip 002: joks gyvūnas nesutampa su kitu daugiau nei 2 iš 5 dydžių.

## 008. Balanso matuoklis
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 004, 007
- **Kodėl:** 10 gyvūnų rankomis nesubalansuosi.
- **Ką padaryti:** `npm run sim` rašo `sim-rezultatas.json`: kiekvieno gyvūno laimėjimų %, nukovimai ir mirtys, žala, gyvenimo trukmė, kiekvieno gebėjimo pataikymo %, 10×10 dvikovų lentelė, raundų trukmės, pabaigos būdai, laimėjimų % pagal pusę. Atsitiktinės sudėtys, keičiamos pusės.
- **Kaip tikrinsiu:** pats paleidžiu 1000 rungtynių. Tikslas: kiekvieno gyvūno laimėjimų dalis 45–55 %, nė viena dvikova ne kraštutinesnė nei 75/25, pusių skirtumas < 3 %. Du paleidimai su ta pačia sėkla sutampa.

## 009. Pradžiamokslis per 90 sekundžių
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 004, 005
- **Kodėl:** naujokas nusprendžia per pirmą minutę.
- **Ką padaryti:** pagal `DUOMENYS/pradziamokslis.md`. Mokoma veiksmu, ne tekstu; galima praleisti.
- **Kaip tikrinsiu:** pereinu su Playwright imituodamas žaidėją, kuris skaito ir spaudžia tik tai, kas parašyta: ≤ 90 s ir nė vieno ekrano, kuriame neaišku, ką daryti.

## 010. Tinklas: serveris sprendžia, žaidėjas delsos nejaučia
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 004
- **Kodėl:** PvP be tinklo nėra PvP.
- **Ką padaryti:** pagal `DUOMENYS/tinklas.md`. Node + `ws`, ta pati `src/sim`. Kliento spėjimas ir suderinimas, kitų žaidėjų interpoliacija, serverio atsukimas atgal pataikymams, kambarys pagal kodą, tuščias vietas užpildo botai. Dirbtinės delsos nustatymas bandymams: `?delsa=100&trukdziai=20&nuostoliai=2`.
- **Kaip tikrinsiu:** du Playwright langai viename kambaryje su 100 ms delsa: savas judėjimas atsiliepia ≤ 1 kadru, abu langai mato tą pačią baigtį, suderinimo šuolis < 0,3 m (p95). Klientas, siunčiantis netikrą greitį ar žalą, nieko nelaimi.

## 011. Gyvūnų išvaizda ir animacija
- **Būsena:** NEPRADĖTA. **Svarba:** B (pradėti tik kai 002–005 veikia). **Po:** 005
- **Kodėl:** žaidėjas renkasi akimis. Kubas su vardu „liūtas“ nėra liūtas.
- **Ką padaryti:** pagal `DUOMENYS/vaizdas.md`, pradedant nuo liūto, kobros, meškos. Kūnai kuriami kodu, pėdos neslysta, gyvatės juda galvos pėdsaku.
- **Kaip tikrinsiu:** (a) siluetų lapas `?testas=1&siluetai=1`: visi gyvūnai juodi ant balto 64 px; (b) letenos poslinkis pasaulyje, kol ji ant žemės, < 3 cm; (c) nuotraukos ramybėje, bėgant, užsimojus, mirštant: pozą atpažįstu be užrašo; (d) nuotrauką dedu šalia geriausių žanro žaidimų ir rašau, kas prasčiau.

## 012. Kadrų greitis ir svoris
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 006
- **Kodėl:** žaidimas naršyklėje pasileidžia ant silpno nešiojamojo; 60 kadrų kovoje svarbiau už šešėlius.
- **Ką padaryti:** biudžetai iš `DUOMENYS/vaizdas.md`; trys kokybės lygiai ir automatinis parinkimas pagal pirmas 5 s; pirmas atsiuntimas ≤ 3 MB suglaudinus.
- **Kaip tikrinsiu:** `kadrai()` 10 gyvūnų kovoje: simuliacija p95 < 2 ms, piešimo kvietimai ≤ 200, trikampiai ≤ 350 tūkst.; `dist` dydis; 10 min. žaidimo atmintis neauga > 10 %. Mano aplinkoje nėra vaizdo plokštės, todėl tikrą 60 kadrų patvirtins tik žmogaus kompiuteris.
