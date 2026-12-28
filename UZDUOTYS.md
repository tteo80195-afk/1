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

## 6 ratas, 17:29, commit ca072f2

Paleidau pats: build, 87 testai, `e2e/garsai.mjs` (75 garsai, blogų 0), telefonas (iPhone 13 dydis), 8 rungtynės iš eilės, `e2e/pilnos.mjs`.
**Priimta iš viso:** 000–022, 024–031.
- **021:** po 8 rungtynių atmintis 24,0 → 26,5 MB, geometrijų 56–58, 0 klaidų. Nuotėkio nėra.
- **Balansas prieš paskutinį derinimą** (2d694ca, 300 rungtynių, sėkla 171500): visi 47,3–52,6 %, kiaušiniu 37 %, mediana 38,8 s. Tai geriausia būsena iki šiol: **daugiau balanso šiandien nekeisk.** ca072f2 dar pamatuosiu.
- **031, 030, 027:** puiku.

### Pristatymas
- **Nuo dabar iki 17:40 tik klaidos.** 17:40 versija turi būti žalia iš švarios kopijos; jos commit įrašyk EIGA.md viršuje eilute „Pristatoma versija: …“.
- **Po 17:40** dirbk toliau pagal „Kitas etapas“ žemiau. Kiekvienas įkėlimas ir toliau turi būti žalias.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

# Kitas etapas

## 032. Našumo matuoklis tikram kompiuteriui
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Kodėl:** svarbiausias dalykas, kurio nė vienas iš mūsų negali patikrinti: ar tikrame kompiuteryje yra 60 kadrų. Užsakovas gali, jei jam užteks vieno paspaudimo.
- **Ką padaryti:** nustatymuose mygtukas „Išmatuoti kompiuterį (30 s)“: ta pati scena, 10 gyvūnų grumtynės visuose trijuose kokybės lygiuose po 10 s. Rezultatas lentelėje: vidutiniai ir blogiausi 1 % kadrų, vaizdo plokštės vardas, siūloma kokybė, mygtukas „Kopijuoti“. Niekur nesiunčiama.
- **Kaip tikrinsiu:** pas mane parodo ~10 kadrų ir siūlo žemą; „Kopijuoti“ duoda tekstą be asmens duomenų.

## 033. Bandymas su draugu: ko trūksta pirmam kartui
- **Būsena:** NEPRADĖTA. **Svarba:** A
- **Ką padaryti:** kambaryje mygtukas „Kopijuoti nuorodą“ (`?room=KODAS`), atidaręs ją draugas iškart mato gyvūnų rinkimąsi; jei kambario nebėra, aiškus sakinys ir „Sukurti naują“; ryšio kokybė ir delsa matoma prie vardo.
- **Kaip tikrinsiu:** du langai: nuo nuorodos iki kovos ≤ 3 paspaudimai antram žaidėjui.

## 034. Penkių vienodų kraštutinės poros
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Kodėl:** 9d8d1af: liūtas prieš varlę 96 %, anakonda prieš chameleoną 92 %, erelis prieš kobrą 86 %. Po to keitei atšokį ir atsparumus; reikia matuoti iš naujo.
- **Ką padaryti:** `npm run sim -- --dvikovos` su ≥ 40 raundų porai; taisyk tik tas, kurios > 85 %, elgesiu ar gebėjimu, ne gyvybėmis.
- **Kaip tikrinsiu:** ta pati lentelė mano sėklomis; mišrios rungtynės lieka 45–55 %.

## 035. Sunkūs botai turi galvoti, ne tik taikytis
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Ką padaryti:** sunkus lygis naudoja savo gyvūno kelius (kobra siauras angas, meška laužo sieną į Lizdą, erelis stebi iš aukščio), puola dviese tą patį taikinį, atsitraukia prie varlės pasigydyti, taupo ypatingą Lizdui.
- **Kaip tikrinsiu:** sunkūs prieš vidutinius 100 rungtynių: 70–85 % laimėjimų; reakcijos laikas ir taiklumas tokie patys abiem, kad skirtumas būtų iš sprendimų.

## 023. Smulkmenos, kurias pajusi per pirmą valandą
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Ką padaryti:** (1) laikant `F` puolimo mygtukas nenutraukia kiaušinio ėmimo arba parodo „Nepulk, kol imi“: dabar juosta tyliai grįžta į nulį; (2) pamokoje liūto sprintas prabėga pro varlę ir kiaušinį: pirmuose žingsniuose sprinto nejunk; (3) klavišų keitimas ir žaidimų pultelis (Gamepad API); (4) spalvų neskiriantiems: komandų ženklai skiriasi forma, ne tik spalva; (5) kamera prie sienos artėja per kūną: liūto galva užstoja pusę ekrano (mačiau pamokos 5 žingsnyje), arčiau 1,2 m kūną daryk beveik visai permatomą; (6) siluetų lape aštuoni gyvūnai atpažįstami iškart, bet kobra ir anakonda iš šono panašios: kobros gobtą pasuk ar paplatink taip, kad matytųsi ir iš šono, o anakondą daryk bent dvigubai storesnę.
- **Kaip tikrinsiu:** kiekvieną punktą atskirai naršyklėje.

## 012. Kadrų greitis ir svoris
- **Būsena:** beveik PRIIMTA: išmatavau 118–179 tūkst. trikampių ir 38–67 kvietimus sumažinta kokybe; kokybė pati sumažėja ir pasako. **Svarba:** B
- **Liko:** 10 min. atmintis (su 021). Silpnam kompiuteriui: jei pirmas 5 s kadras > 20 ms, kokybė sumažinama pati ir apie tai pasakoma viena eilute.
- **Kaip tikrinsiu:** `renderer.info`, dirbtinai sulėtintas procesorius (CDP 4×): kokybė nukrenta pati.
