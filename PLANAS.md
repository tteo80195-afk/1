# PLANAS — „Laukinis lizdas“

Komandinis 5v5 gyvūnų mūšis naršyklėje. Centre atsiranda **Saulės kiaušinis**; bet kuri komanda neša jį į bet kurį iš dviejų Lizdų ir šildo 20 s.
Priešai gali išplėšti. TypeScript, Three.js, Node + WebSocket, serveris sprendžia viską.

## 1. Žaidžiamas branduolys
- [x] Bendra simuliacija (`shared/`): susidūrimai, judėjimas, kovos, raundai, ekonomika
- [x] Žemėlapis „Gintaro įlanka“, liūtas ir kobra
- [x] Botai (navigacija, taktika, pirkimas)
- [x] Serveris ir klientas, pilnas raundas naršyklėje

## 2. Šeši gyvūnai ir balansas
- [x] Anakonda, poliarinė meška, erelis, dygliuotis; 3 gebėjimai + ypatingas
- [x] ≥500 botų mačų simuliacija, kiekvieno laimėjimai 45–55 %

## 3. Tinklas
- [x] Kliento prognozė, derinimas su serveriu, interpoliacija, delsos kompensacija
- [x] Kambariai su kodu, prisijungimas iš naujo; bandymas dviem Playwright naršyklėmis

## 4. Turinys
- [x] Raganosis, chameleonas, varlė, kurmis
- [x] Žemėlapiai „Šerkšno uostas“ ir „Samanų šventykla“
- [x] Po 4 išvaizdas, poligonas, garsai, meniu, nustatymai, greitas režimas

## 5. Grafika ir pojūtis
- [x] Šešėliai, aplinkos užtemimas, dalelės, smūgio pojūtis, kameros drebėjimas
- [ ] 60 kadrų/s: kokybės lygiai ir biudžetas padaryti, tikra vaizdo plokštė neišbandyta
- [x] Anglų kalba

## 6. Užsakovo eilė (po patikros 14:40)
- [x] Balansas: kiekvienas gyvūnas 46–54 % per 400 mačų, kiekviena žemėlapio pusė 47–53 %
- [x] Kamera ankštumoje pakyla; tikslo žymeklis su atstumu ir takeliu pirmus 2 raundus
- [x] Bendražygių vardai nesilieja, mažėja pagal atstumą
- [x] Smūgio pojūtis: 10 kadrų prieš ir po
- [x] Pradžiamokslis per 90 s su tikrais veiksmais
- [x] Poligonas: gebėjimai be laukimo, žalos skaitiklis
- [x] Kambarių apsauga: vardų filtras, žinučių dažnis, per didelės žinutės
- [x] Priėmimas: bandytojas, kuris tik seka žymeklį, per 3 raundus bent kartą nuneša kiaušinį

## 7. Kitas etapas (032–035)
- [x] Kompiuterio matuoklis nustatymuose
- [x] Nuoroda draugui, delsa prie vardo, dingęs kambarys
- [ ] Penkių vienodų kraštutinės poros, erelis turi turėti atsaką
- [ ] Sunkūs botai naudoja savo gyvūno kelius
