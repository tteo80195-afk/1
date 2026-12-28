# Smūgio pojūtis: laikai ir dydžiai

Esmė: smūgis turi būti aiškus **per 100 ms** ir per tris kanalus kartu (vaizdas, garsas, kamera). Lin ir kt. (Vašingtono un-tas) nurodo tris dalis, be kurių pojūtis žlunga: sustabdymas, garso sutapimas, kameros valdymas.

## Laiko juosta nuo pataikymo (t = 0)

| Kada | Kas vyksta |
|---|---|
| 0 ms (tas pats kadras) | garsas (pradžia ≤ 5 ms, aštrus), pataikymo ženklas, taikinio blyksnis baltai 50 ms, dalelės kontakto taške |
| 0 – 33…130 ms | sustabdymas (žr. žemiau): stovi **abiejų** gyvūnų animacija, ne pasaulis |
| 0 – 120 ms | kameros smūgis **smūgio kryptimi**, ne atsitiktinis |
| nuo sustabdymo pabaigos | atšokimo poza 80 ms, tada pastūmimas |
| 100 – 500 ms | žalos skaičius kyla ir dingsta; taikinio gyvybių juostoje balta uodega trumpėja 400 ms |

## Dydžiai

| Smūgis | Sustabdymas | Kameros posūkis | Garsas |
|---|---|---|---|
| Lengvas (≤ 17 žalos) | 33 ms (2 kadrai) | 0,3° | trumpas trakštelėjimas |
| Vidutinis (18–30) | 66 ms | 0,7° | + žemas kūnas 90–140 Hz |
| Sunkus (> 30) | 100 ms | 1,4° ir 4 cm poslinkis | + dulkių uodega 250 ms |
| Nukovimas | 130 ms, tik žudikui | 1,8° | atskiras, atpažįstamas dviejų tonų ženklas |
| Mane pataikė | 0 | 0,5–1,5° nuo smūgio pusės | duslus, žemesnis nei mano pataikymo |

Purtymas auga kvadratu nuo „traumos“ ir gęsta per 250 ms. Bendra riba 2,5°, net jei pataiko penki.

## Griežtos taisyklės
1. **Sustabdymas niekada nestabdo simuliacijos.** Tinkle stovi tik piešimas ir per 100 ms pasiveja. Savo valdymas neužšąla: kamera ir judėjimo įvestis veikia toliau.
2. Įvesties buferis 120 ms: per anksti paspaustas puolimas įvyksta pirmu galimu momentu.
3. Nuo paspaudimo iki matomo užmojo pradžios ≤ 1 kadras. Lėtas gyvūnas turi lėtą smūgį, bet **ne lėtą atsaką**.
4. Priešo užmojis turi siluetą ir garsą: skaitomas iš 15 m.
5. Kiekvienas gyvūnas turi savo garso šeimą: meška < 120 Hz, kobra šnypščia 3–6 kHz, sakalas švilpia, žingsniai girdisi 18 m (kobra 6 m).
6. Nustatymai: purtymas 0–100 %, blyksniai išjungiami, komandų spalvos keičiamos.

## Kaip patikrinti be žmonių
Vaizdai kas 16 ms nuo −50 iki +300 ms; blyksnio pikselių skaičius turi šoktelti 0–33 ms lange. Garso įvykio laikas lyginamas su pataikymo įvykiu. Kameros kampo kreivė: pikas iki 50 ms, nulis iki 300 ms.

Šaltiniai: Lin ir kt., https://faculty.washington.edu/zkwen/articles/lin22features.pdf · abiejų stabdymas ir 4–8 kadrai: https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks · posūkio, ne poslinkio purtymas lengvesnis akims: https://uhiyama-lab.com/en/notes/ue/game-feel-hit-feedback/ · traumos kvadratas: https://dev.to/saltmire/godot-4-screen-shake-and-hit-stop-in-one-script-11eh. Garso dažniai ir kameros laipsniai yra mano pradinės reikšmės, jas tikrinsiu žaisdamas.
