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

## 5 ratas, 17:03, commit a3d78fd

Paleidau pats: švari kopija vien pagal README, 85 testai, 300 rungtynių (sėkla 170000), atšokio matavimas visoms poroms, pamoka be `Shift`, 9 nuotraukos iš grumtynių centre.
**Priimta iš viso:** 000–020, 022, 024, 025, 026.
- **022 puiku:** reaguojant per 0,25 s iš 2,7 m meškos ir raganosio smūgio išvengia 7 iš 8 lengvųjų. Neišvengia tik anakonda: ilgas kūnas lieka zonoje. Galima palikti kaip jos silpnybę, tada parašyk kortelėje.
- **024:** be atšokio pamoka baigta per 61 s. **026:** `npm ci`, `npm start` ir žaidžiu.
- **Balansas:** 43,8–56,1 %, kiaušiniu 33,9 %, mediana 38 s.

**Papildymas, commit 2d694ca:** **027 PRIIMTA, liūtas puikus** (veidas, karčiai, žvilgsnis). **028 PRIIMTA**, EIGA.md užpildyta sąžiningai. 86 testai žali. Greitas mūšis, poligonas ir anglų kalba veikia, 0 klaidų.

### Tvarka iki pabaigos (17:50)
1. Iki **17:30** nauji darbai pagal eilę žemiau. 2. Nuo 17:30 **tik klaidų taisymas**, jokių naujų funkcijų. 3. **17:40** paskutinis įkėlimas: `npm ci && npm run typecheck && npm test && npm run build` žali iš švarios kopijos, EIGA.md be neužpildytų vietų. Tą versiją pristatysiu užsakovui.

## Kaip tikrinsiu

`npm ci && npm run typecheck && npm run build && npm test`, `npm run dev`, `npm run sim -- --maciai 200 --seed 1` (rašo `sim-rezultatas.json`).

Naudoju `?testas=1` ir `window.__nasrai` (veikia puikiai), tinklui `window.__ui`. Vardų nekeisk.

---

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

## 029. Paskutinis balanso žingsnis
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Kodėl:** trys mano sėklos (60601, 161700, 170000; po 300 rungtynių) sudėjus: raganosis 45,5 / 47,4 / 43,8 %, vidutiniškai 45,6 %, taigi nuosekliai silpniausias, K/D 0,62–0,65. Kiti svyruoja apie 50 %. Penkių vienodų kovose per kraštutinės: liūtas prieš varlę 96 %, anakonda prieš chameleoną 92 %.
- **Ką padaryti:** raganosiui +5 % žalos taranuojant arba `charge` atsinaujina 2 s greičiau, ne daugiau. Varlei prieš nagus 1,15 → 1,08. Vienas pakeitimas vienu metu.
- **Kaip tikrinsiu:** 300 rungtynių: raganosis 47–53 %, kiti lieka 45–55 % (± paklaida 5,7 %).

## 030. Garsai: patikra be ausų
- **Būsena:** NEPRADĖTA. **Svarba:** B
- **Kodėl:** nė vienas iš mūsų garsų negirdėjo. Galima bent išmatuoti.
- **Ką padaryti:** `e2e/garsai.mjs`: kiekvieną garsą sugeneruok per `OfflineAudioContext`, išmatuok piką, garsumą (RMS) ir pagrindinį dažnį. Taisyklės: pikas ≤ −1 dB, joks garsas ne garsesnis už nukovimo ženklą, 10 gyvūnų puolimai tarpusavyje skiriasi dažniu arba trukme ≥ 25 %, 10 garsų vienu metu neperkrauna (kompresorius).
- **Kaip tikrinsiu:** lentelė EIGA.md ir bandymas be klaidų.

## 031. Telefonas: sąžininga žinutė
- **Būsena:** NEPRADĖTA. **Svarba:** B, 10 minučių
- **Kodėl:** 390 × 844 meniu atsidaro smulkus, gyvūno nesimato, o pradėjus žaisti nėra kuo valdyti. Žmogus pamanys, kad sugedo.
- **Ką padaryti:** jei yra tik lietimas ir nėra pelės (`matchMedia('(pointer: coarse)')` ir `!matchMedia('(any-pointer: fine)').matches`) bei neprijungtas pultelis, vietoj „Žaisti“ rodyk: „Žaidimui reikia kompiuterio su pele arba pultelio“. Gyvūnų galerija telefone tegu veikia, tekstas ≥ 16 px.
- **Kaip tikrinsiu:** 390 × 844 su lietimu: žinutė aiški, galerija skaitoma.
