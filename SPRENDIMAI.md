# Sprendimai ir abejonės

| Sprendimas | Kodėl |
|---|---|
| Vienas simuliacijos kodas serveriui, naršyklei ir balanso matuokliui | Klientas prognozuoja tiksliai ta pačia fizika, o balansas matuojamas tikrame žaidime. |
| Vietinis žaidimas naudoja tą patį kambario kodą (`shared/room.ts`), tik be tinklo | Nėra dviejų žaidimo versijų, kurios galėtų išsiskirti. |
| Visi gyvūnų modeliai kuriami kodu | CC0 modeliai būtų skirtingo stiliaus; kode lengva daryti išvaizdas ir savą judėjimą. |
| Palikti mano gyvūnai (erelis, raganosis, varlė, kurmis), o ne vaizdas.md minimi kengūra, gorila ir skunkas | Jie jau veikia ir subalansuoti; užduotys 001 ir 003 taip pat kalba apie juos. |
| Kiaušinį imti, dėti ir plėšti reikia laikyti F | Aiškiau nei automatinis paėmimas, galima pertraukti. |
| Pirmame mače du pirmus raundus priedai perkami automatiškai | Naujokas pirma mokosi judėti ir kautis (ekonomika.md). |
| Atsukimas iki 150 ms | Pagal tinklas.md; esant didesnei delsai reikia taikyti truputį į priekį. |
| Simuliacija lieka 60 Hz, nors 60 Hz prašymas atšauktas | Jau įdiegta ir išbandyta: valdymo delsa mažesnė, serverio žingsnis apie 0,05 ms. Būsena siunčiama 30 kartų per sekundę. |
| Smūgio kameros posūkis nekeičia taikinio krypties | Vaizdas pakrypsta iki 2,5°, bet šūvis lekia, kur taikei. |

## Abejonės

- Kai kurie raundai baigiasi greičiau, nei kiaušinis spėja sušilti. Derinu per botų elgesį, ne per kiaušinio laiką.
- Botai lošia prasčiau nei žmonės judriais gyvūnais, todėl jų statistika gali nuvertinti erelį, chameleoną ir varlę.
