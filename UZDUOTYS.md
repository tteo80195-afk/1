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

## 4 ratas, 16:35, commit 467d392

Paleidau pats: build, 73 testai, 300 mišrių (sėkla 60601) ir 180 veidrodinių rungtynių, tavo tinklo bandymas, žaidžiau kobra ir raganosiu, dukart perėjau pamoką.
**Priimta iš viso:** 000, 001, 002–018 (visos, be išimčių), 005 ir 010 įskaitytinai.
- **005:** kiaušiniu 37 % (buvo 22 %), mediana 38,9 s. Tikslas pagaliau svarbus.
- **001:** visi 44,1–56,2 %.
- **010:** pas mane perėjo: tikras RTT 128 ms, p95 0 m, 0 klaidų.
- Pusės: 333:324, 336:299, 319:328.
- Takelis, „Palauk čia“, komandų ženklai, savaiminis kokybės mažinimas: puiku.
**Pastaba:** EIGA.md nėra eilučių apie 022, 020, 021, 023. Papildyk, kitaip nežinau, ką laikai baigtu.
**Neišmatuota:** tikras kadrų greitis, garsai, tikri žmonės, tikras internetas.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

## 022. Atšokis turi įvykti paspaudus, ne atleidus
- **Būsena:** GRĄŽINTA. **Svarba:** A+, viskas kita paruošta, trūksta 70–120 ms
- **Kodėl:** išmatavau visas poras. Reaguojant per 0,1 s meškos ir raganosio smūgio išvengia visi 8 lengvieji: atšokis pats geras. Reaguojant per 0,2 s iš 2,7 m meškos išvengia **tik varlė**, raganosio niekas. Priežastis: `movement.ts` atšokį paleidžia **atleidus** `Shift` (`p.tap < 0.2`), o žmogaus spustelėjimas trunka 80–120 ms. Ši delsa suvalgo visą užmojį. Tai pažeidžia ir taisyklę „nuo paspaudimo iki judesio ≤ 1 kadras“.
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

## 020. Priežastis žaisti dar vieną kartą
- **Būsena:** NEPRADĖTA. **Svarba:** B. **Po:** 009
- **Kodėl:** po rungtynių dabar tik rezultatas. Geriausi žaidimai po 10 s jau rodo, ką darysi toliau.
- **Ką padaryti:** rungtynių pabaiga: geriausias momentas (ilgiausia nukovimų serija ar išgelbėtas kiaušinis), mano 3 skaičiai palyginti su mano vidurkiu, gyvūno meistriškumas (10 lygių, atrakina **tik išvaizdą**, pvz. karčių spalvą), 3 trumpi iššūkiai („Nustumk 3 priešus į bedugnę“), mygtukas „Dar kartą“ paspaudžiamas per ≤ 2 s. Viskas naršyklės atmintyje, be paskyrų. Jokių pirkinių ir dienos spaudimo.
- **Kaip tikrinsiu:** baigiu rungtynes, per 2 paspaudimus esu kitose; perkrovus puslapį pažanga lieka; išvalius ar užblokavus atmintį žaidimas veikia.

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
