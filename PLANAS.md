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
- [ ] ≥500 botų mačų simuliacija, kiekvieno laimėjimai 45–55 %

## 3. Tinklas
- [x] Kliento prognozė, derinimas su serveriu, interpoliacija, delsos kompensacija
- [x] Kambariai su kodu, prisijungimas iš naujo; bandymas dviem Playwright naršyklėmis

## 4. Turinys
- [x] Raganosis, chameleonas, varlė, kurmis
- [x] Žemėlapiai „Šerkšno uostas“ ir „Samanų šventykla“
- [ ] Po 4 išvaizdas, poligonas, garsai, meniu, nustatymai, greitas režimas

## 5. Grafika ir pojūtis
- [ ] Šešėliai, aplinkos užtemimas, dalelės, smūgio pojūtis, kameros drebėjimas
- [ ] 60 kadrų/s: kokybės lygiai, piešimo kvietimų biudžetas
- [ ] Anglų kalba

## 6. Užsakovo eilė (po patikros 14:40)
- [ ] Balansas: kiekvienas gyvūnas 46–54 % per 400 mačų, kiekviena žemėlapio pusė 47–53 %
- [ ] Kamera ankštumoje pakyla; tikslo žymeklis su atstumu ir takeliu pirmus 2 raundus
- [ ] Bendražygių vardai nesilieja, mažėja pagal atstumą
- [ ] Smūgio pojūtis: 10 kadrų prieš ir po
- [x] Pradžiamokslis per 90 s su tikrais veiksmais
- [ ] Poligonas: gebėjimai be laukimo, žalos skaitiklis
- [ ] Kambarių apsauga: vardų filtras, žinučių dažnis, per didelės žinutės
- [ ] Priėmimas: bandytojas, kuris tik seka žymeklį, per 3 raundus bent kartą nuneša kiaušinį
