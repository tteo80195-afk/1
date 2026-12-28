# Sprendimai ir priežastys

| Nr. | Sprendimas | Priežastis | Ką atmečiau |
|---|---|---|---|
| S1 | Vardas **„Laukinis lizdas“** (Code pasiūlymas, pakeitė mano „Nasrai“) | susietas su tikslu: kiaušinis ir lizdas | vardai, primenantys esamus žaidimus. Prekės ženklo užimtumas **netikrintas** |
| S2 | Trečio asmens kamera, ne pirmo | žaidėjas turi matyti savo gyvūną; kobros ir meškos judėjimo skirtumo iš akių beveik nesimato | pirmas asmuo; vaizdas iš viršaus (lengvesnis, bet dingsta vertikalumas) |
| S3 | Artima ir vidutinio nuotolio kova, jokių šaunamųjų ginklų | gyvūnai; tai kartu ir aiškiausias skirtumas nuo šaudyklių | ginklai |
| S4 | Three.js + TypeScript + Vite, viskas naršyklėje | veikia be diegimo, didelė bendruomenė, 5–10 MB riba įmanoma | Unity WebGL (sunkus krovimas), Babylon (tinka, bet daugiau svorio nei reikia) |
| S5 | Simuliacija atskirta nuo vaizdo, 60 Hz, deterministinė pagal sėklą | tas pats kodas naršyklei, serveriui ir balansui | fizikos variklis: sunkiau suderinti tinkle, o gyvūnų judėjimui vis tiek reikia savo valdiklio |
| S6 | Tikslas: **Gintaro širdis** (žr. žemiau) | abi komandos turi tą patį tikslą, todėl nereikia keistis pusėmis, o balansą botais matuoti paprasčiau. Tai ne bombos padėjimas | puolimas ir gynyba su bomba (svetimas žanro parašas), grynas išnaikinimas (skatina slėptis) |
| S7 | Kas raundą atgimsta visi, raundo viduje neatgimsta niekas | mirtis turi svorį, todėl kiekvienas judesys tampa sprendimu | nuolatinis atgimimas |
| S8 | Rungtynės iki 7 laimėtų raundų | apie 12–15 min.: naršyklės žaidimui ilgiau per daug | iki 13 |
| S9 | Kodas ir sąsaja lietuviškai, visi tekstai viename faile | vėliau pridėti anglų kalbą bus vienas failas | tekstai kode |
| S11 | Gyvūnų rinkinys iš Code: liūtas, kobra, anakonda, poliarinė meška, erelis, dygliuotis, raganosis, chameleonas, varlė, kurmis | jau parašyti ir veikia; kurmis po žeme yra stipresnė idėja nei mano skunkas. Kengūra, gorila, skunkas lieka vėliau | mano pirmas rinkinys |
| S12 | „Gintaro širdis“ tampa **Saulės kiaušiniu**, taisyklės žemiau tos pačios | geresnė istorija, taisyklės lieka simetriškos | |
| S13 | Pašalinti kreditų ekonomiką ir A/B taškus | skaičiai sutapo su Valorant (3000/1900/200/300/9000, šarvai 400/1000): https://www.hotspawn.com/valorant/guide/how-to-manage-the-valorant-economy | palikti ir tik pervadinti |
| S10 | Botai atlieka balanso matuoklio vaidmenį, bet jų rezultatas nėra tiesa apie žmones | botai per gerai taikosi ir prastai bendradarbiauja | balansuoti vien pagal nuojautą |

## Pasaulis

Senovės miškai suakmenėjo ir virto gintaru. Jame liko įstrigusi pirmykštė atmintis, ir gyvūnai, kurie prie jo gyveno, pabudo: mąsto, tariasi, rikiuojasi į penketus. Kartą per sezoną gintaras „suplaka“ ir išmeta **Širdį**. Gentis, kuri ją parneša į Lizdą, gauna teisę į tą žemę. Žmonių pasaulyje nėra: tik jų nepaliesta gamta ir gintaro dariniai. Spalvų raktas: šiltas gintaras (tikslas, energija) prieš šaltą aplinką. Komandos: **Aušra** (oranžinė-raudona) ir **Sutema** (žydra-violetinė), kartu su skirtinga ženklo forma, kad skirtų ir spalvų neskiriantys.

## Raundo taisyklės (Gintaro širdis)

1. Pasirengimas 15 s: bazėje perkami patobulinimai (žr. `ekonomika.md`), užtvara uždaryta.
2. Kova iki 100 s. Širdis atsiranda žemėlapio centre po 10 s, prieš tai 10 s švyti ta vieta.
3. Širdį paima bet kas, palaikęs 1 s. Nešėjas 15 % lėtesnis, negali naudoti ypatingo ir matomas visiems kaip švytėjimas (ne kiaurai sienų, bet matosi atspindys ir girdisi plakimas 20 m).
4. Žemėlapyje du neutralūs **Lizdai**. Įdėjus Širdį (2 s) prasideda **brandinimas 25 s**. Priešai gali ją išplėšti (3 s, pertraukiama žala). Brandinimo laikas komandai kaupiasi ir neprasideda iš naujo.
5. Raundą laimi: išnaikinusi priešus **arba** subrandinusi Širdį. Pasibaigus 100 s laimi daugiau brandinusi; jei lygu, 20 s pratęsimas, kuriame Lizdai uždari, o visų gyvybės senka po 3 % per sekundę.
6. Mirus žiūrimas komandos draugas; galima palikti jam ženklą žemėlapyje.
