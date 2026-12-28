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

## Kas jau peržiūrėta (13:25, commit b61eb4f)

Paleidau 60 botų rungtynių (610 raundų). **Gerai ir lieka:** vardas „Laukinis lizdas“, Saulės kiaušinis, atskira `shared/` simuliacija be Three.js, 10 gyvūnų rinkinys, kurmio rausimasis, 0,09 ms žingsniui, serveris sprendžia viską. Mano ankstesnis `gyvunai.json` buvo rašytas nematant tavo kodo: **tiesa yra `shared/animals.ts`**, mano failas tik idėjų nuoroda.

**Blogai:** puolėjai laimi 64 % raundų; 95 % raundų baigiasi išnaikinimu, kiaušinis išsirita 3 kartus iš 610; erelio K/D 1,89, kobros 1,62, o liūto 0,46 ir raganosio 0,32. Ekonomikos skaičiai sutampa su kito žaidimo skaičiais.

## 1 ratas (14:05, commit a24efa8): pats sužaidžiau liūtu ir meška

Kad galėčiau žaisti, savo kopijoje apėjau 013 ir 014. **Labai gerai:** trečio asmens kamera, HUD, meniu, žudymų sąrašas, mirties patarimas apie nukovėjo silpnybę, prognozė su žingsnio dalimi (mano prašymą dėl 60 Hz **atšaukiu**, `TICK = 30` lieka), gyvūnų modeliai atpažįstami, konsolėje po pataisų 0 klaidų. Piešimo kvietimų 20–42, 137–172 tūkst. trikampių, kadro skaičiavimas 2,4–6,3 ms.
**Blogai:** 013, 014, gyvūnai juda beveik vienodai (003), `npm test` neturi nė vieno testo, EIGA.md nėra, ekonomika vis dar svetima (000).
**Neišmatuota:** tikras kadrų greitis. Čia nėra vaizdo plokštės, 10 kadrų/s nieko nereiškia.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju tavo `window.__ui`, `__game`, `__perf`: nekeisk jų vardų. Mano anksčiau prašyto `__nasrai` nereikia.

---

## 013. SKUBU: serveris nukrinta kiekvienose rungtynėse su botais
- **Būsena:** NEPRADĖTA. **Svarba:** A++, daryk pirmą. Rasta 13:57, commit a24efa8
- **Kodėl:** žaisti neįmanoma: prasidėjus kovai (195 žingsnis) serverio procesas miršta, visi mato „Ryšys nutrūko“. Atkartojau 20 iš 20 kartų.
- **Priežastis:** `server/room.ts` botams duoda neigiamus id (`bid = -100`), o `shared/bots.ts` juos naudoja kaip indeksus: `L[(id * 3 + w.round) % L.length]`, `near[(id * 7) % …]`, `posts` ir kt. JavaScript `%` su neigiamu skaičiumi duoda neigiamą, todėl `obj.at` yra `undefined` (`think`, 164 eil.). `tools/match.ts` naudoja id 0–9, todėl simuliacija klaidos nerodo.
- **Ką padaryti:** (1) teigiama liekana visur (`mod(n, m)` faile `math.ts`), (2) `Room.tick` su `try/catch`: vieno kambario klaida užrašoma į žurnalą ir uždaro tik tą kambarį, ne visą serverį, (3) `tools/match.ts` tegu naudoja tokius pat id kaip serveris.
- **Kaip tikrinsiu:** pilnos rungtynės naršyklėje iki galo; 20 rungtynių su neigiamais id be klaidų; tyčia mestas `throw` viename kambaryje kito nenutraukia.

## 014. SKUBU: visos dalelės ir žemės žiedai nerodomi, o pataisius apakina
- **Būsena:** NEPRADĖTA. **Svarba:** A+. Rasta 13:57, sprendimas išbandytas 14:05
- **Kodėl:** nėra nei kibirkščių, nei dulkių, nei gebėjimų zonų. Pataisius vien pirmą klaidą, dulkės po letenomis tampa balta liepsna per pusę ekrano.
- **Trys priežastys faile `client/src/render/fx.ts`:**
  1. 18 ir 34 eil. `#include <colorspace_fragment>` stovi eilutės viduryje; Three.js jį pakeičia tik eilutės pradžioje. Reikia `\n#include <colorspace_fragment>\n`.
  2. Dalelių spalva padauginama iš skaidrumo **prieš** spalvų erdvės vertimą, todėl silpnos dalelės sušvinta baltai. Pirma `gl_FragColor=vec4(spalva, a*(1.-vM.z));`, tada `#include`, tada `gl_FragColor.rgb*=a;`
  3. Dydžio `h` visada 900, nors piešiama mažesne raiška (`scale 0.55`), todėl dalelės iki 3 kartų per didelės. `onBeforeRender` metu `h = piešimo aukštis / (2 * tan(fov / 2))`.
- **Kaip tikrinsiu:** konsolėje 0 klaidų meniu ir per visas rungtynes; bėgant dulkės neuždengia gyvūno; dalelių dydis nesikeičia keičiant kokybę.

## 000. Atsikratyti svetimų skaičių ir svetimo raundo
- **Būsena:** NEPRADĖTA. **Svarba:** A+, prieš kuriant sąsają. **Kodėl:** užsakovas aiškiai prašė nieko nekopijuoti iš Valorant. Dabar `ECON` ir `SHOP` sutampa skaičius į skaičių: 3000 / 1900 / 200 už nukovimą / 300 už padėjimą / riba 9000 / šarvai 25 už 400 ir 50 už 1000 / raundas 100 s, o tikslas yra bombos padėjimas dviejuose taškuose A ir B. Kol nėra sąsajos ir HUD, tai pakeisti pigu.
- **Ką padaryti:**
  1. **Ekonomika** pagal `DUOMENYS/ekonomika.md`: gintaro lašai (pradžia 4, laimėjus +3, pralaimėjus +4/+5/+6, riba 12), priedai po 2 ir 4, trys vietos. Už nukovimą lašų nėra. Gebėjimai **neperkami**: visi trys prieinami visada ir atsinaujina laiku; skiriasi tik priedai.
  2. **Tikslas simetriškas:** Saulės kiaušinis atsiranda žemėlapio **centre** po 10 s. Paima **bet kuri** komanda (1 s) ir neša į **bet kurį** iš dviejų Lizdų (2 s įdėti). Ten šildomas 25 s; laikas komandai kaupiasi ir išlieka. Priešai gali išplėšti (3 s, žala pertraukia) ir neštis patys. Raundas 90 s; laimi išnaikinusi arba išritinusi; laikui pasibaigus laimi ilgiau šildžiusi, lygiosios: 20 s pratęsimas, visų gyvybės senka 3 %/s. Puolėjų ir gynėjų nebėra, pusės nesikeičia.
  3. Lizdai turi vardus, ne raides A ir B (pvz. „Kopų lizdas“, „Molo lizdas“).
- **Kaip tikrinsiu:** `grep -nE "3000|1900|9000|attacker|defus" shared/` nieko neranda; 200 botų rungtynių: vakarų ir rytų komandų skirtumas < 3 %, bent 25 % raundų baigiasi kiaušiniu.

## 001. Artimi gyvūnai neturi mirti pirmi
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 000
- **Kodėl:** 80 rungtynių: liūtas laimi 40 %, K/D 0,46, raganosis 0,32, o erelis 61 % ir 1,87. *(Pataisymas: anksčiau rašiau, kad žudoma iš 45 m. Išmatavau: nukovimo nuotolio mediana 3,6 m. Liūtas ir raganosis 55–61 % raundų žūsta pirmi savo komandoje, nes į įlekiantį susitelkia visa ugnis.)*
- **Ką padaryti:** perkelk skaičius iš `DUOMENYS/balansas.json` (laukai tokie patys kaip `animals.ts`; tavo variklyje davė visiems 45–55 %). Papildomai: judėjimo gebėjimų metu (šuolis, taranas, kandis) gaunama žala −40 %; raganosiui 450 ms užmojis ir 1,2 s apsvaigimas trenkus į sieną; varlės `venom` 0,85; vietoj galvos daugiklio 1,25 iš nugaros visiems. Kodėl: `DUOMENYS/balansas.md` ir `kas-ka-iveikia.md`.
- **Kaip tikrinsiu:** 300 rungtynių: kiekvienas gyvūnas 43–57 %; liūto ir raganosio K/D ≥ 0,75, o pirmi komandoje žūsta ne dažniau kaip 35 % raundų; penkių vienodų lentelėje nė viena pora ne kraštutinesnė nei 85/15.

## 002. Klientas: pilnas raundas naršyklėje prieš botus
- **Būsena:** GRĄŽINTA (14:05): pagrindas puikus, bet dėl 013 raundo sužaisti neįmanoma. Dar trūksta: mirties ekrane kiek žalos ir kokiais gebėjimais gavau; rinkimosi langas 960 × 540 uždengia mygtuką „Į lauką“ gebėjimų juosta; meniu dešinėje tuščia vieta vietoj gyvūno. **Svarba:** A
- **Kodėl:** kol nėra ką paspausti, žaidimo nėra. Tai svarbiau už bet kokį balansą.
- **Ką padaryti:** Three.js klientas, veikiantis ir **be serverio** (simuliacija toje pačioje naršyklėje prieš botus). **Trečio asmens kamera**: žaidėjas turi matyti savo gyvūną; kiekvienam savas atstumas, aukštis ir regos laukas; kamera neįlenda į sienas ir žemas lubas. HUD: gyvybės, gebėjimai su laiku, kiaušinio būsena, komandos, žemėlapis. Mirus: kas, kuo ir kiek žalos, 3 s žvilgsnis į nukovėją.
- **Kaip tikrinsiu:** `npm run dev`, atidarau, per ≤ 2 paspaudimus esu raunde; su Playwright sužaidžiu 3 raundus be klaidų konsolėje; iš mirties ekrano nuotraukos per 2 s suprantu, kas mane nukovė.

## 003. Judėjimas: gyvūnai, kuriuos atpažintum užsimerkęs
- **Būsena:** NEPRADĖTA. **Svarba:** A (iškart po 013, 014, 000)
- **Kodėl:** išmatavau `stepBody` tiesiogiai. Meška didžiausią greitį pasiekia per 0,20 s ir sustoja per 0,48 m, kobra per 0,17 s ir 0,39 m. **26 iš 45 porų skiriasi mažiau nei 3 iš 6 dydžių**; kobra, dygliuotis, chameleonas ir kurmis žemėje juda vienodai. Tik raganosis (1,20 s, 1,50 m) tikrai kitoks. Vaizdas skirtingas, rankose tas pats.
- **Ką padaryti:** kiekvienam gyvūnui savas įsibėgėjimas, stabdymas ir apsisukimas, ne bendra trintis. Taikiniai:

| Gyvūnas | Iki 90 % (s) | Greitis (m/s) | Stabdymas (m) | Apsisukti 180° (s) | Kas dar |
|---|---|---|---|---|---|
| Liūtas | 0,45 | 6,6, sprinte 8,8 | 1,4 | 0,45 | sprintas 3 s, tada 2 s 5,2 |
| Kobra | 0,10 | 6,0 | 0,2 | 0,12 | greičiausiai apsisuka |
| Anakonda | 0,55 | 5,0 | 0,9 | 0,60 | vandenyje 8 |
| Meška | 1,00 | 7,4 | 3,0 | 1,00 | pirmą pusę sekundės lėčiausia iš visų |
| Erelis | 0,20 | 4,6 žemėje, 9 ore | 0,4 | 0,25 | greitis iš aukščio |
| Dygliuotis | 0,25 | 4,6 | 0,25 | 0,20 | kamuoliu 10,5 |
| Raganosis | 1,30 | 8,8 | 4,0 | 1,50 | posūkiuose praranda greitį |
| Chameleonas | 0,12 | 5,2 | 0,15 | 0,15 | sienomis tokiu pat greičiu |
| Varlė | šuolis | 7,0 šuoliuose | 0,3 | tarp šuolių | bėgti negali, tik šokuoja 4,5 m |
| Kurmis | 0,15 | 5,0 | 0,2 | 0,20 | po žeme 8,6 |

- **Kaip tikrinsiu:** tas pats matavimas: kiekvienai porai bent 3 iš 6 dydžių (įsibėgėjimas, greitis, stabdymas, apsisukimas, šuolio aukštis ir ilgis) skiriasi ≥ 25 %. Įtrauk jį kaip `npm test` testą. Po to balansą matuoti iš naujo.

## 004. Smūgio pojūtis
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 002
- **Kodėl:** skirtumas tarp prototipo ir žaidimo, prie kurio grįžti, yra pirmos 100 ms po pataikymo.
- **Ką padaryti:** pagal `DUOMENYS/smugio-pojutis.md`: sustabdymas tik vaizde, kameros smūgis pagal kryptį, blyksnis, dalelės, pataikymo ir atskiras nukovimo ženklas, garsai kuriami kodu, krypties ženklas, iš kur gavai. Smūgio fazės (užmojis, aktyvu, atsigavimas) matomos poza: joks smūgis neturi pataikyti be ženklo.
- **Kaip tikrinsiu:** vaizdai kas 16 ms aplink pataikymą: blyksnis ir ženklas per ≤ 2 kadrus; garsas tame pačiame kadre.

## 005. Botai žaidžia dėl kiaušinio, ne tik mušasi
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 000
- **Kodėl:** 610 raundų: 579 išnaikinimai, 28 atšaldymai, 3 išritinimai; raundas vidutiniškai 27 s. Tikslas botams nesvarbus, todėl žaidėjui atrodys kaip muštynės be prasmės.
- **Ką padaryti:** vaidmenys (nešėjas, palyda, gynėjas, šoninis), traukimasis kai < 30 % gyvybių, sprendimas apleisti Lizdą, gebėjimai pagal progą. Lygiai skiriasi reakcija 450 / 300 / 200 ms ir taiklumu, ne gyvybėmis.
- **Kaip tikrinsiu:** ≥ 25 % raundų baigiasi kiaušiniu; joks gyvas botas nestovi > 8 s be priežasties; raundo mediana 35–65 s.

## 006. Simetriškas žemėlapis su ypatingais keliais
- **Būsena:** NEPRADĖTA. **Svarba:** A. **Po:** 000
- **Kodėl:** naujam tikslui „Gintaro įlanka“ netinka: abu lizdai arčiau rytų. Tavo tuneliai, laužomos sienos ir laipiojimas geri, juos išlaikyk.
- **Ką padaryti:** statyk vakarų pusę, rytus gauk pasukęs 180° apie centrą. Išdėstymas iš `DUOMENYS/zemelapiai.json` nr. 1, langelis 2 × 2 m, tema tavo „Gintaro įlanka“. Kiti du po to.
- **Kaip tikrinsiu:** pasiekiamumo testas: visi gyvūnai pasiekia abu Lizdus, bent 3 atskiri keliai, siauras, laipiojamas ir laužomas kelias trumpesni už paprastą; abiejų komandų laikas iki centro skiriasi < 1 %. Nuotraukos iš viršaus ir iš žaidėjo akių 6 taškuose.

## 007. Testai
- **Būsena:** NEPRADĖTA. **Svarba:** A (daryk kartu su kiekviena užduotimi)
- **Kodėl:** `npm test` ir `npm run sim` nurodyti `package.json`, bet failų nėra (`tools/sim.ts`, `e2e/run.mjs`).
- **Ką padaryti:** testas kiekvienam gebėjimui (pataiko, nepataiko už ribos, siena sustabdo), determinizmo testas (ta pati sėkla, 3600 žingsnių, ta pati maiša), raundo taisyklių testai.
- **Kaip tikrinsiu:** `npm test` baigiasi 0; tyčia sugadinu vieną gebėjimą, testas turi nukristi.

## 008. Balanso matuoklis
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 001, 005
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
