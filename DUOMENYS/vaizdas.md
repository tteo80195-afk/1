# Vaizdas: kaip gyvūnai ir pasaulis turi atrodyti

**Stilius:** „iš gintaro ir akmens išdrožta gamta“. Aiškūs dideli tūriai, švelniai apvalintos briaunos, 2–3 tonai kūnui, vienas šviečiantis gintaro akcentas. Ne fotorealizmas (naršyklėje neišlaikysime) ir ne kubeliai. Aplinka šalta ir blankesnė (sodrumas ≤ 35 %), gyvūnai sodresni, tikslas vienintelis ryškiai oranžinis.

## Skaitomumo eilė
1. siluetas → koks gyvūnas; 2. ženklas virš jo ir kontūras → kieno komanda; 3. poza → ką tuoj darys; 4. akcentas → ar ypatingas paruoštas (švyti).
Kiekvienas gyvūnas atpažįstamas 64 px aukščio juodu siluetu.

## Kūnai (viskas kuriama kodu: kapsulės ir elipsoidai sulieti į vieną tinklelį su kaulais)

| Gyvūnas | Siluetas, kuris jį išduoda | Judėjimas, kurio negalima supainioti |
|---|---|---|
| Liūtas | didelė karčių apykaklė, žemas užpakalis, kutas ant uodegos | šuoliuose stuburas išsilenkia ir išsitiesia; sprinte galva žemai |
| Kobra | išskleistas gobtas ant S kaklo, plonas ilgas kūnas | 24+ narelių grandinė eina **galvos pėdsaku**, banga nuo galvos |
| Anakonda | storas kūnas, buka galva, 3× ilgesnė už kobrą, dėmės | lėtas sunkus tiesus slinkimas, vandenyje plati banga |
| Poliarinė meška | kupra, ilgas kaklas, letenos kaip stulpai | svyra į šonus, kiekviena letena nusileidžia su dulkėmis; stabdydama čiuožia |
| Sakalas | pjautuvo sparnai, V uodega | ant žemės šokuoja, ore pasvyra į posūkį, smigdamas sparnus suglaudžia |
| Kengūra | stora uodega ir ilgos pėdos, stačias kūnas | tik šuoliai: susispaudžia, pakimba, nusileidžia |
| Gorila | platūs pečiai, ilgos rankos, sidabrinė nugara | eina ant krumplių, laipiodama kabinasi rankomis |
| Skunkas | milžiniška pūkuota uodega aukštyn, baltos juostos | smulkus tripenimas, uodega vėluoja ir lenkiasi |
| Dygliakiaulė | dyglių vėduoklė, maža nosis | dygliai pasišiaušia pagal pavojų: ramybėje priglausti, puolama stačiai |
| Chameleonas | šalmas, spiralinė uodega, atskirai judančios akys | siūbuoja pirmyn atgal kaip lapas, sustingsta |

## Judėjimo kokybė
- Pėdos neslysta: letena stovi vietoje, kol liečia žemę (paprasta dviejų kaulų inversinė kinematika).
- Žingsnio dažnis = greitis / žingsnio ilgis, ne pastovi animacija.
- Antrinis judesys: karčiai, uodega, dygliai vėluoja 80–150 ms.
- Užmojo poza pasiekiama per pirmus 60 % užmojo ir laikoma, kad priešas ją perskaitytų.

## Šviesa ir pasaulis
- Viena saulė su šešėliais (2048, tik iki 40 m), dangaus šviesa, rūkas nuo 35 m, švelnus švytėjimas (bloom) **tik** gintarui.
- Medžiagos be paveikslėlių: triukšmas ir spalva pagal viršūnę; žemė turi 3 tonus, kad jaustųsi greitis.
- Akmens stulpai, šaknys, gintaro gyslos rodo kelią į Lizdus: gyslos šviesėja artėjant.

## Ribos našumui
≤ 200 piešimo kvietimų, ≤ 350 tūkst. trikampių vaizde, gyvūnas ≤ 12 tūkst., dalelės vienu kvietimu, jokių naujų objektų kadre (šiukšlių surinkimas < 2 ms).

## Ko vengti
Bet kokio panašumo į konkretaus filmo ar žaidimo gyvūną: jokių drabužių, ginklų, šalmų, žmogiškų veidų. Vardai yra rūšių pavadinimai, ne asmenvardžiai.
