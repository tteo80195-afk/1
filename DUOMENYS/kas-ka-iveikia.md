# Kas ką įveikia

Eilutės gyvūno laimėjimų % vienas prieš vieną (200 kovų porai).

| | Liūtas | Kobra | Anakonda | Poliarinė | Sakalas | Kengūra | Gorila | Skunkas | Dygliakia | Chameleon | **Vid.** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Liūtas** | – | 53 | 62 | 35 | 56 | 44 | 41 | 80 | 39 | 59 | **52** |
| **Kobra** | 47 | – | 69 | 36 | 35 | 32 | 29 | 39 | 35 | 31 | **39** |
| **Anakonda** | 38 | 31 | – | 36 | 45 | 53 | 29 | 56 | 38 | 58 | **43** |
| **Poliarinė meška** | 65 | 64 | 64 | – | 76 | 68 | 44 | 81 | 56 | 73 | **66** |
| **Sakalas** | 44 | 65 | 55 | 24 | – | 34 | 26 | 59 | 32 | 43 | **42** |
| **Kengūra** | 56 | 68 | 47 | 32 | 66 | – | 38 | 47 | 29 | 64 | **50** |
| **Gorila** | 59 | 71 | 71 | 56 | 74 | 62 | – | 53 | 56 | 64 | **63** |
| **Skunkas** | 20 | 61 | 44 | 19 | 41 | 53 | 47 | – | 67 | 46 | **44** |
| **Dygliakiaulė** | 61 | 65 | 62 | 44 | 69 | 71 | 44 | 33 | – | 78 | **59** |
| **Chameleonas** | 41 | 69 | 42 | 27 | 57 | 36 | 36 | 54 | 22 | – | **43** |

## Kiek tuo tikėti

Tai mano supaprastinta skaičiuotė, ne žaidimas: viena kryptis, atviras laukas, be sienų, aukščio, slėpimosi, komandos ir ypatingų gebėjimų. Ji skirta atmesti aiškias klaidas prieš programuojant: pirmas skaičių variantas davė meškai 96 %, gorilai 86 %, skunkui 17 %. Po derinimo vidurkiai 39–66 %. **Tikras matas bus `npm run sim`** (užduotis 008).

Kovos trukmė: 3,0 / 5,9 / 10,1 s (10 / 50 / 90 procentilis). Tikslas žaidime 3–7 s: užtenka laiko suprasti ir atsakyti, bet klaida kainuoja.

## Kodėl gynėjams leidžiama laimėti dvikovas

Meška (66 %) ir gorila (63 %) vienas prieš vieną stipresnės už žvalgus, nes komandoje moka už tai lėtumu: jos nespėja į antrą Lizdą. Ribos: joks gyvūnas komandos rungtynėse už 45–55 %.

## Kontrastai, kurie turi likti

- **Nuodai ir debesis** skaičiuojami ir pagal didžiausias gyvybes: jie yra atsakas į mešką ir gorilą.
- **Sugriebimas** (anakonda, chameleonas) baudžia lengvus ir vienišus, bet palieka griebėją nejudrų.
- **Aukštis** (sakalas, kobra, chameleonas) baudžia nelaipiojančius, bet po stogu dingsta.
- **Atskleidimas** (akis, žyma, nuodai, debesis) išduoda chameleoną.
- Po apsvaiginimo ar sugriebimo 1,5 s nejautra kitam: niekas neturi mirti nė karto nepajudėjęs.
