# Pradžiamokslis per 90 sekundžių

Ne langai su tekstu, o vienas mažas pasivaikščiojimas. Ekrane visada **viena** užduotis, ≤ 6 žodžiai ir klavišo piešinys. Kitas žingsnis prasideda tik atlikus, ne laikui praėjus. Pralaimėti neįmanoma. `Esc` ilgai = praleisti.

| Laikas | Vieta | Tekstas ekrane | Ko išmokstama | Baigta, kai |
|---|---|---|---|---|
| 0–8 s | Liūtas nubunda, saulė už nugaros, takas į priekį | „Eik W A S D“ | judėjimas, kamera | nuėjo 6 m |
| 8–18 s | Nukritęs medis, toliau griovys | „Šok TARPAS“, „Bėk SHIFT“ | sprintas ir ilgas šuolis | perkirto griovį |
| 18–32 s | Medinė iškamša, tada silpnas botas | „Pulk KAIRYS PELĖS“ | smūgis ir jo pojūtis | nukovė botą |
| 32–45 s | Botas pakelia leteną: lėtas, šviečiantis užmojis | „Pasitrauk, kai pakelia“ | priešo užmojo skaitymas | išvengė 1 smūgio (po 3 nesėkmių praeina savaime) |
| 45–57 s | Botas ant kito krašto | „Šuolis: Q“ | gebėjimas ir jo atsinaujinimas | pataikė Šuoliu |
| 57–68 s | Švyti Širdis, šalia Lizdas | „Paimk ŠIRDĮ, laikyk E“ → „Nešk į LIZDĄ“ | žaidimo tikslas | įdėjo |
| 68–80 s | Du draugai botai, vienas priešas | „Saugok, kol subręs“ | gynyba, komanda | laimėjo (brandinimas 8 s) |
| 80–90 s | Trys gyvūnai prie skirtingų angų: kobra prie plyšio, meška prie sienos | „Pasirink, kas būsi“ | gyvūnas = kelias | pasirinko, iškart rungtynės |

## Taisyklės
- Pirmos rungtynės: prieš lengvus botus, be parduotuvės iki 3 raundo, siūlomi 3 paprasti gyvūnai (liūtas, meška, kobra).
- Kiti gebėjimai aiškinami pirmą kartą pasirinkus gyvūną: 3 s vaizdelis prie mygtuko, ne sąrašas.
- Po pirmos mirties vienas sakinys, kodėl: „Meška užsimojo 0,3 s: trauktis į šoną.“
- Jei žaidėjas 6 s nieko nedaro, klavišo piešinys padidėja ir suspindi kryptis.

## Matavimas
Laikas kiekvienam žingsniui; tikslas ≤ 90 s medianai, nė vieno žingsnio > 20 s. Priėmimui: Playwright scenarijus, kuris spaudžia tik ekrane parašytą klavišą. Tikrų naujokų bandymo tai nepakeičia, tą ataskaitoje žymėsiu kaip neišbandytą.

Šaltiniai: https://uxdesign.cc/games-ux-building-the-right-onboarding-experience-a6e99cf4aaea · https://unity.com/how-to/10-first-time-user-experience-tips-games
