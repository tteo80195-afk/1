# Laukinis lizdas

Komandinis 5 prieš 5 gyvūnų mūšis naršyklėje: centre atsiranda Saulės kiaušinis, kurį reikia nunešti į Lizdą ir sušildyti.

## Paleidimas

```bash
npm ci
```

```bash
npm run dev
```

Atidaryk http://localhost:5173. „Prieš botus“ ir poligonas veikia be serverio (visa simuliacija naršyklėje), žaidimui tinkle `npm run dev` kartu paleidžia serverį 8080 prievade.

Viename prievade (kaip tikrame serveryje): `npm run build`, tada `npm start` ir http://localhost:8080.

## Tikrinimas

| Komanda | Ką daro |
|---|---|
| `npm run typecheck` | tipai |
| `npm test` | gebėjimai, raundo taisyklės, determinizmas, žemėlapiai |
| `npm run sim -- --maciai 200 --seed 1` | botų mačai, rašo `sim-rezultatas.json`; `--dvikovos` prideda 5 prieš 5 vienodų gyvūnų lentelę |
| `node e2e/raundai.mjs lion coast 1 50` | pats žaidžia naršyklėje (reikia veikiančio `npm run dev`) |

Bandymų adresas: `?testas=1&gyvunas=lion&zemelapis=coast&seed=1&botai=9` – iškart į raundą. Tada yra `window.__nasrai` su `busena()`, `kadrai()`, `ivestis({...})` (`posukis` ir `pakreipimas` – absoliutūs kampai radianais). Papildomai: `lygis` 0–2, `rezimas=quick|range`, `pasirengimas=15`.
Blogas ryšys: `?delsa=100&trukdziai=20&nuostoliai=2` (ms pirmyn ir atgal, ms, %).

## Sandara

`shared/` – simuliacija, botai, žemėlapiai ir kambariai (tas pats kodas serveryje ir naršyklėje); `server/` – Node ir WebSocket; `client/` – Three.js vaizdas, sąsaja, garsas; `tools/` – balanso matuoklis; `tests/`, `e2e/` – bandymai.
