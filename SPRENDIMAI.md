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
| Kiaušinis šyla 20 s, ne 25 | Tik botų elgesiu (persvara neša, mažuma traukiasi) pasiekiau 33 %; su 20 s – 36–37 %, mediana 38–39 s. 18 s ir gydymo Lizde neprireikė. |
| Atšokis – trumpas Shift, suveikia atleidus klavišą | Laikomas tas pats klavišas reiškia tylų ėjimą, tad naujo mygtuko nereikia. Meškos užmojis 0,28 s, raganosio 0,26 s, kad 0,2 s reakcijos užtektų. |
| Meška ir raganosis neatšoka, o įsitvirtina | Sunkieji turi likti sunkūs: 35 % mažiau žalos ir nepastumiami. |
| Lengvame lygyje botas žmogui daro 40 % žalos ir jo tyčia nemedžioja, o saviškiai botai vidutiniai | Tai pirmasis mačas po pamokos: naujokas turi spėti suprasti tikslą. Vidutiniame ir sunkiame lygyje pagalbos nėra. |
| Prieš atsirandant kiaušiniui žymeklis veda ne į centrą, o 13 m prieš jį | Centre vieni laukę naujokai žūdavo pirmą sekundę. |
| Rodyklių takelis rodomas pirmus 2 raundus, vėliau tik įsirėmus į sieną | Patyrusiam žaidėjui jis trukdytų. |
| Pažanga saugoma tik naršyklėje ir atrakina tik išvaizdą | Paskyrų nekuriame, žaidimo galia neparduodama ir neuždirbama. |
| Vardų ir pokalbio filtras – trumpas šaknų sąrašas | Visko nepagaus. Kambarys privatus pagal kodą, todėl to pradžiai užtenka. |

## Abejonės

- Kai kurie raundai baigiasi greičiau, nei kiaušinis spėja sušilti. Derinu per botų elgesį, ne per kiaušinio laiką.
- Botai lošia prasčiau nei žmonės judriais gyvūnais, todėl jų statistika gali nuvertinti erelį, chameleoną ir varlę.
