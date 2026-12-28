# Laukinis lizdas

Komandinis 5 prieš 5 gyvūnų mūšis naršyklėje: centre atsiranda Saulės kiaušinis, kurį reikia nunešti į Lizdą ir sušildyti.

## Paleidimas

Reikia [Node.js](https://nodejs.org) 22 ar naujesnio ir naršyklės su WebGL 2 (Chrome, Edge, Firefox). Projekto aplanke:

```bash
npm ci
```

```bash
npm start
```

Atidaryk http://localhost:8080. `npm start` pats surenka žaidimą ir vienu metu duoda puslapį bei serverį. Jei prievadas užimtas:

```bash
PORT=8090 npm start
```

### Vienam prieš botus
Pagrindiniame lange spausk **Pamoka · 90 s** (jei žaidi pirmą kartą) arba **Žaisti** ir „Prieš botus“. Visa kova vyksta naršyklėje, serveris jai nereikalingas.

### Su draugu tame pačiame tinkle
1. Paleidęs `npm start` pamatysi eilutę „Draugui tame pačiame tinkle: http://192.168.…:8080“. Tą adresą draugas atsidaro savo naršyklėje (kompiuteriai turi būti prie to paties maršrutizatoriaus; jei neatsidaro, leisk Node.js ugniasienėje).
2. Tu: **Žaisti** → **Savas kambarys**. Ekrane bus 4 raidžių kodas.
3. Draugas: **Žaisti** → įveda kodą → **Prisijungti**. Abu pasirenkate gyvūną ir spaudžiate „Pasiruošęs“. Tuščias vietas užima botai, komandą galima pasikeisti laukiamajame.

### Valdymas
| Veiksmas | Klavišas | Pultelis |
|---|---|---|
| Judėti, žiūrėti | W A S D, pelė | svirtys |
| Pulti | kairysis pelės | RT |
| Gebėjimai, ypatingas | Q, E, C, X | LB, LT, RB, Y |
| Šuolis, atšokis | tarpas, Shift | A, B |
| Paimti, padėti, išplėšti kiaušinį | laikyk F | X |
| Tylus ėjimas (įjungia ir išjungia) | V | L3 |
| Priedai, lentelė, žyma | B, Tab, Z | kryptys, Back |

Klavišus galima pakeisti nustatymuose.

### Kuriant
`npm run dev` paleidžia puslapį http://localhost:5173 su automatiniu atnaujinimu ir serverį 8080 prievade.

## Tikrinimas

| Komanda | Ką daro |
|---|---|
| `npm run typecheck` | tipai |
| `npm test` | gebėjimai, raundo taisyklės, determinizmas, žemėlapiai |
| `npm run sim -- --maciai 200 --seed 1` | botų mačai, rašo `sim-rezultatas.json`; `--dvikovos` prideda 5 prieš 5 vienodų gyvūnų lentelę |
| `node e2e/raundai.mjs lion coast 1 50` | pats žaidžia naršyklėje (reikia veikiančio `npm run dev`) |

Bandymų adresas: `?testas=1&gyvunas=lion&zemelapis=coast&seed=1&botai=9` – iškart į raundą. Tada yra `window.__nasrai` su `busena()`, `kadrai()`, `ivestis({...})` (`posukis` ir `pakreipimas` – absoliutūs kampai radianais). Papildomai: `lygis` 0–2, `rezimas=quick|range`, `pasirengimas=15`.
Blogas ryšys: `?delsa=100&trukdziai=20&nuostoliai=2` (ms pirmyn ir atgal, ms, %).

Naršyklės bandymai `e2e/` (kiekvienas paleidžiamas atskirai: `node e2e/<vardas>.mjs`, reikia veikiančio `npm run dev` arba `URL0=http://localhost:8080/`), visi iš karto: `npm run build`, tada `npm run e2e`.

## Sandara

`shared/` – simuliacija, botai, žemėlapiai ir kambariai (tas pats kodas serveryje ir naršyklėje); `server/` – Node ir WebSocket; `client/` – Three.js vaizdas, sąsaja, garsas; `tools/` – balanso matuoklis; `tests/`, `e2e/` – bandymai.
