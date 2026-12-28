# Balansas, išmatuotas tikrame variklyje

Pakeičiau skaičius savo kopijoje (commit b61eb4f) ir leidau botų rungtynes: vidutinis lygis, „Gintaro įlanka“, atsitiktinės sudėtys be pasikartojimų. Prieš: 80 rungtynių, po: 150 paskutinės derinimo iteracijos rungtynių (iš viso 750). Paklaida vienam gyvūnui apie ± 8 % (95 %), todėl skirtumai tarp 45 ir 55 dar nereikšmingi.

| Gyvūnas | Gyvybės | Pagrindinė žala | Kita | Laimi prieš → po | K/D prieš → po |
|---|---|---|---|---|---|
| Liūtas | 135 → **180** | 34 → **38,5** | greitis 6,9 | 40 % → **53 %** | 0,46 → 0,61 |
| Kobra | 90 → **125** | 21 → **19,1** | nuotolis 18 m, sviedinys 28 m/s, be galvos daugiklio, botas 6–14 m | 55 % → **50 %** | 1,61 → 1,24 |
| Anakonda | 165 → **190** | 31 → **27,7** | – | 51 % → **45 %** | 0,98 → 1,13 |
| Meška | 210 → **260** | 46 → **46,0** | greitis 5,5 | 40 % → **52 %** | 0,75 → 1,0 |
| Erelis | 100 → **140** | 13 → **13,4** | nuotolis 18 m, silpsta nuo 8 m, be galvos daugiklio, botas 6–13 m | 61 % → **46 %** | 1,87 → 1,14 |
| Dygliuotis | 135 → **175** | 8 → **7,7** | nuotolis 12 m, silpsta nuo 6 m, be galvos daugiklio, `snipe` 26 m, 45 žalos, botas 2–7 m | 49 % → **48 %** | 1,37 → 1,33 |
| Raganosis | 200 → **240** | 40 → **42,9** | greitis 5,4 | 49 % → **55 %** | 0,32 → 0,45 |
| Chameleonas | 105 → **120** | 27 → **24,4** | nuotolis 9 m, be galvos daugiklio | 57 % → **55 %** | 1,12 → 1,01 |
| Varlė | 105 → **135** | 19 → **19,2** | nuotolis 17 m, sviedinys 24 m/s, be galvos daugiklio, botas 6–12 m | 59 % → **45 %** | 1,52 → 1,17 |
| Kurmis | 135 → **180** | 23 → **23,7** | greitis 5,9 | 40 % → **50 %** | 0,89 → 1,16 |

Mašinai: `balansas.json` (tie patys laukai kaip `shared/animals.ts`).

## Ką tai parodė

1. **Mano pirmas spėjimas buvo klaidingas.** Maniau, kad žudoma iš toli. Išmatuota nukovimo nuotolio mediana tik 3,6 m (90 % iki 11,6 m), po pakeitimo 2,4 m. Liūtas ir raganosis **žūsta pirmi**: 55 % ir 61 % raundų jie pirma savo komandos auka (lygiai būtų 20 %; kobra 4 %, varlė 3 %; 60 rungtynių). Jie ne vieni: mirties metu draugų 8 m spinduliu turi daugiausia iš visų (0,87 ir 0,72). Vadinasi, į juos susitelkia visa priešo ugnis.
2. Balansas suderinamas iki 45–55 %, tad gyvūnų rinkinys sveikas. Bet liūto (0,61) ir raganosio (0,45) K/D lieka žemas: žmogui tai bus „mirštu pirmas“. Siūlomas vaistas (dar neišmėgintas): trumpas atsparumas šuolio ar taranavimo metu (−40 % žalos, kol juda) ir galimybė pasitraukti po puolimo.
3. Gyvybių +25 % raundo **nepailgino** (mediana 25 → 24 s). Raundas trumpas, nes visi susitinka vidury ir išsimuša; tai botų ir tikslo, ne žalos bėda (užduotys 000 ir 005).
4. Puolančioji pusė laimi 63–67 % su bet kokiais skaičiais: žemėlapio ir taisyklių bėda. Simetriškas tikslas ją panaikina.

Pakeitus tikslą ir žemėlapį viską reikės matuoti iš naujo; tai pradinis taškas, ne galutinis atsakymas.
