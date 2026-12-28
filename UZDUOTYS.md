# UŽDUOTYS: „Laukinis lizdas“

> **EILĖ UŽDARYTA (2026-12-28, užsakovo sprendimas).** Užduotį, kurią jau pradėjai, ramiai užbaik, patikrink ir įkelk; EIGA.md įrašyk, kas liko nebaigta. **Naujų užduočių iš šio failo nebeimk** ir jų čia nebus. Skyrius „Kitas etapas“ žemiau yra tik idėjų sąrašas ateičiai, ne darbas.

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

## Pristatyta 17:43: versija 9b056f4

Švari kopija: diegimas, tipai, 87 testai, surinkimas ir `npm start` be klaidų; pamoka 45 s, žaista liūtu, konsolėje 0 klaidų. Tinklas (ca072f2): RTT 124–129 ms, p95 0 m. Balansas (ca072f2, 260 rungtynių, sėkla 173000): visi 45,4–55,0 %, kiaušiniu 34,1 %, mediana 37,8 s.
**Priimta:** 000–022, 024–031. **Žinomi trūkumai:** erelis per stiprus penkiais vienodais (vidurkis 68 %, silpnos poros neturi), žr. 034.
**Neišbandyta niekieno:** kadrų greitis su vaizdo plokšte, garsai ausimi, tikri žmonės, tikras internetas, tikras pultelis.
Eilė uždaryta, žr. failo viršų. Paskutinis įkėlimas turi likti žalias.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

# Kitas etapas (idėjos ateičiai, NEPRADĖTI)

## 032. Našumo matuoklis tikram kompiuteriui
- **Būsena:** ATIDĖTA (nepradėk; jei jau pradėjai, baik). **Svarba:** A
- **Kodėl:** svarbiausias dalykas, kurio nė vienas iš mūsų negali patikrinti: ar tikrame kompiuteryje yra 60 kadrų. Užsakovas gali, jei jam užteks vieno paspaudimo.
- **Ką padaryti:** nustatymuose mygtukas „Išmatuoti kompiuterį (30 s)“: ta pati scena, 10 gyvūnų grumtynės visuose trijuose kokybės lygiuose po 10 s. Rezultatas lentelėje: vidutiniai ir blogiausi 1 % kadrų, vaizdo plokštės vardas, siūloma kokybė, mygtukas „Kopijuoti“. Niekur nesiunčiama.
- **Kaip tikrinsiu:** pas mane parodo ~10 kadrų ir siūlo žemą; „Kopijuoti“ duoda tekstą be asmens duomenų.

## 033. Bandymas su draugu: ko trūksta pirmam kartui
- **Būsena:** ATIDĖTA (nepradėk; jei jau pradėjai, baik). **Svarba:** A
- **Ką padaryti:** kambaryje mygtukas „Kopijuoti nuorodą“ (`?room=KODAS`), atidaręs ją draugas iškart mato gyvūnų rinkimąsi; jei kambario nebėra, aiškus sakinys ir „Sukurti naują“; ryšio kokybė ir delsa matoma prie vardo.
- **Kaip tikrinsiu:** du langai: nuo nuorodos iki kovos ≤ 3 paspaudimai antram žaidėjui.

## 034. Penkių vienodų kraštutinės poros
- **Būsena:** ATIDĖTA (nepradėk; jei jau pradėjai, baik). **Svarba:** B
- **Kodėl:** ca072f2 lentelė (`DUOMENYS/kas-ka-iveikia.md`): erelis prieš varlę 89 %, liūtas prieš varlę 86 %, anakonda prieš kobrą 86 %. Erelio vidurkis 68 %, jis laimi prieš 7 iš 9 ir neturi nė vieno, kuris jį aiškiai įveiktų.
- **Ką padaryti:** erelis turi turėti atsaką: chameleono liežuvis ir varlės burbulas ore nutupdo 1,5 s. Kitas poras taisyk elgesiu ar gebėjimu, ne gyvybėmis.
- **Kaip tikrinsiu:** ta pati lentelė mano sėklomis: nė viena pora > 85 %, joks vidurkis > 62 %; mišrios rungtynės lieka 45–55 %.

## 035. Sunkūs botai turi galvoti, ne tik taikytis
- **Būsena:** ATIDĖTA (nepradėk; jei jau pradėjai, baik). **Svarba:** B
- **Ką padaryti:** sunkus lygis naudoja savo gyvūno kelius (kobra siauras angas, meška laužo sieną į Lizdą, erelis stebi iš aukščio), puola dviese tą patį taikinį, atsitraukia prie varlės pasigydyti, taupo ypatingą Lizdui.
- **Kaip tikrinsiu:** sunkūs prieš vidutinius 100 rungtynių: 70–85 % laimėjimų; reakcijos laikas ir taiklumas tokie patys abiem, kad skirtumas būtų iš sprendimų.

## 023. Smulkmenos, kurias pajusi per pirmą valandą
- **Būsena:** ATIDĖTA (nepradėk; jei jau pradėjai, baik). **Svarba:** B
- **Ką padaryti:** (1) laikant `F` puolimo mygtukas nenutraukia kiaušinio ėmimo arba parodo „Nepulk, kol imi“: dabar juosta tyliai grįžta į nulį; (2) pamokoje liūto sprintas prabėga pro varlę ir kiaušinį: pirmuose žingsniuose sprinto nejunk; (3) klavišų keitimas ir žaidimų pultelis (Gamepad API); (4) spalvų neskiriantiems: komandų ženklai skiriasi forma, ne tik spalva; (5) kamera prie sienos artėja per kūną: liūto galva užstoja pusę ekrano (mačiau pamokos 5 žingsnyje), arčiau 1,2 m kūną daryk beveik visai permatomą; (6) siluetų lape aštuoni gyvūnai atpažįstami iškart, bet kobra ir anakonda iš šono panašios: kobros gobtą pasuk ar paplatink taip, kad matytųsi ir iš šono, o anakondą daryk bent dvigubai storesnę.
- **Kaip tikrinsiu:** kiekvieną punktą atskirai naršyklėje.

## 012. Kadrų greitis ir svoris
- **Būsena:** beveik PRIIMTA: išmatavau 118–179 tūkst. trikampių ir 38–67 kvietimus sumažinta kokybe; kokybė pati sumažėja ir pasako. **Svarba:** B
- **Liko:** 10 min. atmintis (su 021). Silpnam kompiuteriui: jei pirmas 5 s kadras > 20 ms, kokybė sumažinama pati ir apie tai pasakoma viena eilute.
- **Kaip tikrinsiu:** `renderer.info`, dirbtinai sulėtintas procesorius (CDP 4×): kokybė nukrenta pati.
