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

## 3 ratas, 15:27, commit e2b2a95

Paleidau pats: build, 64 testai, 240 mišrių ir 180 veidrodinių rungtynių (sėkla 31337), pilnos rungtynės iki 7 realiu laiku, pamoka kaip naujokas, vengimo matavimas visiems gyvūnams.
**Priimta iš viso:** 000, 002, 003, 004, 006, 007, 008, 009, 011, 013–018.
- **009 pamoka puiki:** skaitydamas tik ekraną (300 ms reakcija) perėjau per 47 s, 0 klaidų.
- **Pilnos rungtynės** (commit 1361d49): 9 raundai per ~5 min., 0 klaidų, atmintis 49 → 50–61 MB.
- Pusės vienodomis sudėtimis: 297:338, 355:316, 307:342. Gerai.
**Neišmatuota:** tikras kadrų greitis, garsai ausimi, tikri žmonės, tikras internetas.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

## 022. Atšokis: kad užmojį būtų galima ne tik pamatyti, bet ir išvengti
- **Būsena:** NEPRADĖTA. **Svarba:** A, didžiausia likusi kovos spraga
- **Kodėl:** užmojai (019) padaryti tvarkingai: meška 0,27 s, raganosis 0,22 s. Bet išmatavau: 2,7 m atstumu, pradėjęs trauktis **tą pačią akimirką**, meškos smūgio išvengia tik 5 iš 10 gyvūnų, reaguodamas per 0,2 s tik varlė, o liūtas niekada. Žmogus reaguoja per 0,2–0,3 s. Vadinasi, užmojis dabar tik sulėtina puolėją, o gynybos sprendimo nėra. Reikia trumpo judesio, kuriam reakcijos užtenka.
- **Ką padaryti:** vienas mygtukas visiems: trumpai spustelėtas `Shift` = atšokis judėjimo kryptimi (be krypties: atgal), laikomas `Shift` = tylus ėjimas kaip dabar. Atsinaujina per 3,5 s, neduoda nepažeidžiamumo: gelbsti tik atstumas. Kiekvienas savaip:
  - kobra, chameleonas, kurmis: šliūkštelėjimas 3,0 m per 0,18 s; liūtas, anakonda, dygliuotis: šuoliukas 2,6 m per 0,2 s; varlė: šuolis bet kuria kryptimi 3,4 m; erelis: sparno mostas 2,8 m, veikia ir ore;
  - **meška ir raganosis neatšoka**: jie *įsitvirtina* 0,45 s, žala −35 %, nepastumiami. Sunkieji turi likti sunkūs.
  - Po atšokio 0,25 s negalima pulti. Nešant kiaušinį atšokio nėra.
  - Prie gyvybių juostos mažas atšokio ženklas. Pamokoje 4 žingsnyje vietoj `S` mokyk atšokio.
- Botai: vidutinis 35 %, sunkus 60 % atvejų prieš sunkų užmojį; silpnas niekada.
- **Kaip tikrinsiu:** mano matavimas: iš 2,7 m reaguojant per 0,2 s meškos ir raganosio smūgio išvengia visi 8 lengvieji; per vėlai (0,3 s) neišvengia. Po to 300 rungtynių, visi 45–55 %.

## 020. Priežastis žaisti dar vieną kartą
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 009
- **Kodėl:** po rungtynių dabar tik rezultatas. Geriausi žaidimai po 10 s jau rodo, ką darysi toliau.
- **Ką padaryti:** rungtynių pabaiga: geriausias momentas (ilgiausia nukovimų serija ar išgelbėtas kiaušinis), mano 3 skaičiai palyginti su mano vidurkiu, gyvūno meistriškumas (10 lygių, atrakina **tik išvaizdą**, pvz. karčių spalvą), 3 trumpi iššūkiai („Nustumk 3 priešus į bedugnę“), mygtukas „Dar kartą“ paspaudžiamas per ≤ 2 s. Viskas naršyklės atmintyje, be paskyrų. Jokių pirkinių ir dienos spaudimo.
- **Kaip tikrinsiu:** baigiu rungtynes, per 2 paspaudimus esu kitose; perkrovus puslapį pažanga lieka; išvalius ar užblokavus atmintį žaidimas veikia.

## 021. Ilgas bandymas
- **Būsena:** pusiau: vienas pilnas mačas be klaidų (žr. viršuje). **Svarba:** B
- **Ką padaryti:** `e2e/pilnos.mjs`: dvi rungtynės iš eilės per „Dar kartą“, kiekvieno raundo pradžioje geometrijų, tekstūrų ir DOM skaičius (`renderer.info.memory`).
- **Kaip tikrinsiu:** geometrijų skaičius 7 raunde = 2 raundo ± 5 %, antrose rungtynėse atmintis neauga > 10 %.

## 001. Galutinis balansas
- **Būsena:** beveik PRIIMTA: 240 rungtynių, visi 45,5–57,0 % (kobra 57,0). **Svarba:** B, galutinis derinimas po 022
- **Kaip tikrinsiu:** 500 rungtynių: kiekvienas 45–55 %, penkių vienodų lentelėje nė viena pora ne kraštutinesnė nei 85/15.

## 005. Kiaušinis turi laimėti dažniau
- **Būsena:** GRĄŽINTA. **Svarba:** A
- **Kodėl:** dvi skirtingos sėklos, tas pats: 22 % raundų baigiasi kiaušiniu, 78 % išnaikinimu, mediana 32,4 s. Tikslas yra mūsų žaidimo skirtumas nuo visų kitų; jei jis neapsimoka, lieka paprastos muštynės.
- **Ką padaryti:** išbandyk po vieną ir užrašyk skaičius: (a) šildymas 25 → 18 s; (b) šildanti komanda gauna 3 gyvybes/s Lizdo rate, tad verta stovėti prie jo, o ne vaikytis; (c) nukritęs kiaušinis švyti kiaurai sienų 3 s. Palik mažiausią pakeitimą, kuris pasiekia tikslą.
- **Kaip tikrinsiu:** 300 rungtynių: kiaušiniu 35–50 %, mediana 38–60 s.

## 023. Smulkmenos, kurias pajusi per pirmą valandą
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Ką padaryti:** (1) laikant `F` puolimo mygtukas nenutraukia kiaušinio ėmimo arba parodo „Nepulk, kol imi“: dabar juosta tyliai grįžta į nulį; (2) pamokoje liūto sprintas prabėga pro varlę ir kiaušinį: pirmuose žingsniuose sprinto nejunk; (3) klavišų keitimas ir žaidimų pultelis (Gamepad API); (4) spalvų neskiriantiems: komandų ženklai skiriasi forma, ne tik spalva; (5) kamera prie sienos artėja per kūną: liūto galva užstoja pusę ekrano (mačiau pamokos 5 žingsnyje), arčiau 1,2 m kūną daryk beveik visai permatomą; (6) siluetų lape aštuoni gyvūnai atpažįstami iškart, bet kobra ir anakonda iš šono panašios: kobros gobtą pasuk ar paplatink taip, kad matytųsi ir iš šono, o anakondą daryk bent dvigubai storesnę.
- **Kaip tikrinsiu:** kiekvieną punktą atskirai naršyklėje.

## 010. Tinklas blogomis sąlygomis
- **Būsena:** GRĄŽINTA iš dalies. **Svarba:** B
- **Kodėl:** paleidau tavo `e2e/tinklas.mjs` pats: `suderinimas: false`. Pataisa p95 0,35 ir 0,33 m (riba 0,3), didžiausia 4,8 m; kambarys, atsakas per 1 kadrą, ta pati baigtis ir sugrįžimas veikia. Išmatuotas RTT 668 ir 801 ms, nors prašyta 100: greičiausiai kalta mano lėta aplinka be vaizdo plokštės, bet tada bandymas nieko neįrodo.
- **Ką padaryti:** bandyme užrašyk tikrą RTT ir, jei jis > 1,5 × prašyto, pakartok su mažu langu bei išjungtu piešimu, kad matuotum tinklą, ne piešimą. Kas buvo 4,8 m šuolis 60 sekundę: atgimimas (tada neskaičiuok) ar tikra klaida?
- **Kaip tikrinsiu:** tas pats bandymas pas mane: RTT 100–160 ms, p95 < 0,3 m.

## 012. Kadrų greitis ir svoris
- **Būsena:** beveik PRIIMTA: tavo skaičiai 187–255 tūkst. trikampių, ≤ 81 kvietimas, ~0,4 MB. **Svarba:** B
- **Liko:** 10 min. atmintis (su 021). Silpnam kompiuteriui: jei pirmas 5 s kadras > 20 ms, kokybė sumažinama pati ir apie tai pasakoma viena eilute.
- **Kaip tikrinsiu:** `renderer.info`, dirbtinai sulėtintas procesorius (CDP 4×): kokybė nukrenta pati.
