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

## 5 ratas, 16:55, commit 9d8d1af

Paleidau pats: build, 83 testai, penkių vienodų lentelė (45 poros), `naujokas.mjs`, visi 10 sąsajos ekranų, visi gyvūnai iš priekio.
**Priimta iš viso:** 000–020. Naujokas per 2 raundus nešė kiaušinį 2 kartus ir padėjo 1 kartą.
- Poros gerokai lygesnės: 100:0 nebeliko. Virš ribos liko liūtas prieš varlę 96 % ir anakonda prieš chameleoną 92 % (tikslas ≤ 85), erelis prieš kobrą 86 %.
- Ankstesnis balansas (ca51f4d, 300 rungtynių): visi 45,8–54,7 %, kiaušiniu 35,6 %.
**EIGA.md taisyk tuoj pat, jei dar liko:** neužpildytos vietos `@BAL@`, `@PILN@` ir kt. Kol skaičiaus nėra, rašyk „dar nematuota“.
**Neišmatuota:** tikras kadrų greitis, garsai, tikri žmonės, tikras internetas.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

## 022. Atšokis turi įvykti paspaudus, ne atleidus
- **Būsena:** GRĄŽINTA. **Svarba:** A+, viskas kita paruošta, trūksta 70–120 ms
- **Kodėl:** išmatavau visas poras. Reaguojant per 0,1 s meškos ir raganosio smūgio išvengia visi 8 lengvieji: atšokis pats geras. Reaguojant per 0,2 s iš 2,7 m meškos išvengia **tik varlė**, raganosio niekas. Priežastis: `movement.ts` atšokį paleidžia **atleidus** `Shift` (`p.tap < 0.2`), o žmogaus spustelėjimas trunka 80–120 ms. Ši delsa suvalgo visą užmojį. Tai pažeidžia ir taisyklę „nuo paspaudimo iki judesio ≤ 1 kadras“.
- **Kodėl tavo testas žalias, o žaidėjui neveikia (ca51f4d):** `tests/atsokis.test.ts` siunčia `B.hop`, o klaviatūra (`client/src/input.ts`) siunčia tik `B.walk` ir atšokis įvyksta atleidus. Palyginau tuo pačiu matavimu, meška, 2,7 m, reakcija 0,2 s: `B.hop` išvengia liūtas, erelis, dygliuotis, chameleonas, varlė, kurmis; `Shift` 67 ms išvengia tik varlė. Testas turi eiti per tą patį kelią kaip žaidėjas.
- Kobra ir anakonda net su `B.hop` per 0,2 s negauna išsigelbėti: jų ilgas kūnas lieka smūgio zonoje. Atšokio metu tikrink tik galvos ir kaklo sferas.
- **Ką padaryti:**
  1. `Shift` **paspaudus** atšokis iškart. Tylus ėjimas perkeliamas į kitą mygtuką: `V` (spustelėjus įjungia ir išjungia, HUD mažas ženklas). Ne `Ctrl`: su `W` uždarytų naršyklės kortelę.
  2. Užmojai truputį ilgesni, nes žmogaus reakcija ~0,25 s: meška 0,26 → 0,34 s, raganosis 0,20 → 0,30 s; žalą per sekundę palik (trumpesnis atsigavimas).
  3. Meškos ir raganosio įsitvirtinimas pagal tą patį paspaudimą.
- **Kaip tikrinsiu:** iš 2,2 ir 2,7 m, reaguojant per 0,25 s, meškos ir raganosio smūgio išvengia visi 8 lengvieji; reaguojant per 0,35 s neišvengia. Tada 300 rungtynių, visi 45–55 %.

## 024. Pamoka gali kartotis be galo
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Kodėl:** 4 žingsnyje traukiausi tik su `S`, be `Shift`. Meškos išvengiau apie 45 kartus iš eilės, bet pamoka nejudėjo: 140 s tas pats tekstas. Su `Shift` viskas gerai, visa pamoka 43 s.
- **Ką padaryti:** po 2 išvengimų einant arba 3 bandymų iš viso žingsnis baigiamas, o tekstas vieną kartą parodo „Gerai! Greičiau: Shift“. Bendra taisyklė: joks žingsnis netrunka > 20 s; po to pats praeina.
- **Kaip tikrinsiu:** pereinu spausdamas tik `W` `S`, pelę ir `F`: ≤ 90 s.

## 027. Liūtas yra žaidimo veidas, o atrodo kaip kankorėžis
- **Būsena:** NEPRADĖTA. **Svarba:** A (po 022 ir 024)
- **Kodėl:** liūtas pirmas meniu, pamokoje ir numatytasis. Iš priekio jo karčiai yra ~60 vienodų rudų žvynų, snukis lokio, akys kaip smeigtuko galvutės. Varlė, chameleonas, raganosis ir meška padaryti daug geriau: sek jais.
- **Ką padaryti:**
  - **Karčiai:** 3 sluoksniai ilgų smailėjančių sruogų (22–28 vnt.), krentančių žemyn ir atgal, ne aplink kaip gėlė; prie snukio šviesus gintaras, toliau tamsėja; viršuje kuokštas. Tarp sruogų tarpų nematyti, apačioje pereina į krūtinę. Bėgant vėluoja 100 ms.
  - **Galva:** platesnis ir ilgesnis snukis, trikampė rausva nosis, akys 2× didesnės su gintaro rainele ir antakio lanku, matoma apatinė lūpa ir smakro kuokštas. Dabartinės akys rainelės beveik neturi.
  - **Kojos:** petys ir alkūnė, ne tiesūs vamzdžiai; letena platesnė, nagai trumpesni.
  - **Anakonda:** po pastorinimo iš priekio matosi atskiri segmentai lyg lervos: kūnas turi būti vientisas, dėmės tekstūroje, ne geometrijoje.
  - **Erelis:** krūtinė iš karančių juostelių, sparne tarpai: plunksnos turi persidengti.
- **Kaip tikrinsiu:** meniu nuotrauka 1440 × 900 ir `viewer.html?ang=1.2`: parodau be užrašo ir liūtas atpažįstamas iš veido, ne tik iš karčių. Liūtas ≤ 9 tūkst. trikampių.

## 021. Ilgas bandymas
- **Būsena:** pusiau: vienas pilnas mačas be klaidų (žr. viršuje). **Svarba:** B
- **Ką padaryti:** `e2e/pilnos.mjs`: dvi rungtynės iš eilės per „Dar kartą“, kiekvieno raundo pradžioje geometrijų, tekstūrų ir DOM skaičius (`renderer.info.memory`).
- **Kaip tikrinsiu:** geometrijų skaičius 7 raunde = 2 raundo ± 5 %, antrose rungtynėse atmintis neauga > 10 %.

## 023. Smulkmenos, kurias pajusi per pirmą valandą
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Ką padaryti:** (1) laikant `F` puolimo mygtukas nenutraukia kiaušinio ėmimo arba parodo „Nepulk, kol imi“: dabar juosta tyliai grįžta į nulį; (2) pamokoje liūto sprintas prabėga pro varlę ir kiaušinį: pirmuose žingsniuose sprinto nejunk; (3) klavišų keitimas ir žaidimų pultelis (Gamepad API); (4) spalvų neskiriantiems: komandų ženklai skiriasi forma, ne tik spalva; (5) kamera prie sienos artėja per kūną: liūto galva užstoja pusę ekrano (mačiau pamokos 5 žingsnyje), arčiau 1,2 m kūną daryk beveik visai permatomą; (6) siluetų lape aštuoni gyvūnai atpažįstami iškart, bet kobra ir anakonda iš šono panašios: kobros gobtą pasuk ar paplatink taip, kad matytųsi ir iš šono, o anakondą daryk bent dvigubai storesnę.
- **Kaip tikrinsiu:** kiekvieną punktą atskirai naršyklėje.

## 012. Kadrų greitis ir svoris
- **Būsena:** beveik PRIIMTA: išmatavau 118–179 tūkst. trikampių ir 38–67 kvietimus sumažinta kokybe; kokybė pati sumažėja ir pasako. **Svarba:** B
- **Liko:** 10 min. atmintis (su 021). Silpnam kompiuteriui: jei pirmas 5 s kadras > 20 ms, kokybė sumažinama pati ir apie tai pasakoma viena eilute.
- **Kaip tikrinsiu:** `renderer.info`, dirbtinai sulėtintas procesorius (CDP 4×): kokybė nukrenta pati.

## 025. Kovos vaizdo triukšmas
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Kodėl:** kai centre susitinka 10 gyvūnų, ekrane vienu metu nuodų bala, apskritimai, vardai, tikslo lentelė ir antraštė „Kiaušinį paėmė priešai“ per vidurį. Nebematyti, kas užsimojo.
- **Ką padaryti:** antraštės kovos metu viršuje, mažesnės ir ≤ 1,2 s; sunkaus priešo užmojis turi ryškiausią kontrastą ekrane (kontūras sušvinta); savų gebėjimų zonos 40 % skaidresnės už priešų; ekrano krašte tikslo lentelė nenukerpama („k kiaušinį · 13 m“ dabar be pradžios).
- **Kaip tikrinsiu:** 10 nuotraukų iš grumtynių centre: per 1 s parodau, kas mane puola.

## 026. Išleidimo paruošimas (niekur neskelbti)
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Kodėl:** užsakovas turi galėti pats pasileisti ir parodyti draugui.
- **Ką padaryti:** README lietuviškai: paleidimas trimis komandomis, žaidimas prieš botus be serverio, žaidimas su draugu tame pačiame tinkle; `npm start` vienu metu duoda ir puslapį, ir serverį. Sujungimo užklausos į `main` aprašas: kas veikia, kas ne. Pats į `main` nejunk.
- **Kaip tikrinsiu:** švari kopija, darau tik tai, kas parašyta README: per 3 min. žaidžiu.
