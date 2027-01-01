# Inside the Code

Phone VR game na nagtuturo ng programming: nasa loob ka ng tumatakbong code.
HTML, CSS, JavaScript at Three.js. Tagalog o English; Java, JavaScript o Python.

**Laruin:** https://kim-silbasa.github.io/loob-ng-code/

11 level sa bawat language: 8 basics at 3 OOP (isa-isang nagbubukas: tapusin muna ang isang level bago ang susunod, hiwalay sa bawat language). Naka-save ang progress sa phone at browser; **Magsimula ulit** sa unang screen ang nagbabalik sa Level 1, at hindi nito binubura ang resulta ng testing. May glossary, si Byte na gabay, at boses.

## Patakbuhin

```
npm install      # unang beses lang
npm run dev      # sa laptop: buksan ang http://localhost:5173
npm run phone    # sa phone: buksan ang Network address (https)
npm test         # mabilis na test (kasama ang totoong javac kung may JDK)
npm run play     # nilalaro ang buong laro sa Chrome (mga 4 na minuto); screenshots sa tests/output
npm run build    # gawa ang dist/ na puwedeng i-upload sa GitHub Pages
```

## Subukan sa phone

Pinakamadali: buksan ang link sa itaas. Ang mga hakbang sa ibaba ay para sa bersyong nasa laptop pa lang.

1. Ikonekta ang phone at laptop sa iisang Wi-Fi, tapos `npm run phone`.
2. Buksan sa phone ang **Network** address na lalabas, kasama ang `https://`.
3. Lalabas ang babala tungkol sa certificate dahil sariling gawa ito ng laptop. Magpatuloy (Advanced > Proceed).
4. Kung hindi bumukas, payagan ang Node.js sa Windows Firewall (Private network).
5. Pindutin ang **Suriin ang phone** habang iginagalaw ito.
6. Sa iPhone: Share > **Add to Home Screen**, at doon buksan ang laro para buong screen ang VR. Hiwalay ang nakasave na datos doon at sa Safari, kaya iisa lang ang gamitin sa testing.
7. I-pair ang DualSense: hawakan ang Create + PS hanggang kumislap, tapos piliin sa Bluetooth ng phone.

### Itala sa bawat phone

| | Phone 1 | Phone 2 |
|---|---|---|
| Modelo at browser | | |
| HTTPS at galaw ng ulo | | |
| Tama ba ang direksyon ng tingin? | | |
| Gumagana ang X, O, R2, D-pad | | |
| FPS (average / pinakamababa) | | |
| Nababasa ang malaking screen at mga kahon? | | |
| Doble ang tingin o nahilo? | | |

## Walang internet (offline)

Buksan ang link nang isang beses habang may internet, hintaying mag-load, tapos i-reload. Mula noon, bubukas ito kahit walang internet. Tingnan sa **Suriin ang phone**: dapat "Gumagana" ang Offline. Gawin ito sa bawat phone bago ang defense.

## Boses

Pindutin ang **Boses** sa lobby para basahin ang bawat paliwanag. Boses ng phone ang gamit, kaya kailangang may Filipino na boses ang phone para sa Tagalog. Kapag wala, "Walang boses dito" ang nakasulat. Sarado ito sa simula. Sa actual testing, gawing pareho ang setting para sa lahat ng kalahok.

## Controls

| | Controller | Keyboard |
|---|---|---|
| Pumili | X | Enter |
| Bitaw / bumalik | O | O |
| Patakbuhin / susunod | R2 | R |
| Palitan ang code | D-pad | Kaliwa, kanan |
| Tumingin | Ulo o right stick | I-drag ang mouse |
| Igitna ang tingin | Options | C |
| Glossary sa loob ng level | Triangle | G |

Walang controller sa VR? Titigan ang bagay nang 2 segundo.

## Testing: pre-test, post-test at CSV

1. Pumili ng wika, tapos **Sumali sa testing**. Isulat ng kalahok ang code niya sa papel (hindi pangalan).
2. **Pre-test:** 16 tanong sa Java, 2 bawat level. Hindi makakapaglaro hangga't hindi ito tapos.
3. **Laro:** Java, Levels 1 hanggang 8. Puwedeng huminto; ipasok ulit ang code para ituloy, sa parehong phone.
4. **Post-test:** parehong 16 tanong, iba ang ayos.
5. **Magpalit ng kalahok** bago ibigay ang phone sa susunod.

**Para sa researcher:** listahan ng kalahok, pag-download o pag-share ng CSV, at pagbura ng datos.

**Mahalaga:**
- Sa mismong phone at sa mismong address lang nakasave ang datos. Kunin ang CSV araw-araw; puwedeng burahin ng phone ang datos ng site na matagal hindi nabubuksan.
- Huwag gumamit ng Incognito/Private.
- Nagbabago ang Network address ng laptop. Para sa actual testing, gamitin lagi ang https://kim-silbasa.github.io/loob-ng-code/.
- May sariling CSV ang bawat phone. Pagsamahin ang mga row sa Excel.
- Ang pagpayag sa app ay hindi kapalit ng pirmadong consent form (at parent consent kung menor de edad).

| Column | Kahulugan |
|---|---|
| `pre_score`, `post_score`, `gain` | Score sa 16, at ang pagkakaiba |
| `pre_sec`, `post_sec` | Segundong ginugol sa test |
| `pre_unknown`, `post_unknown` | Ilang beses pinili ang "Hindi ko pa alam" (mali ang bilang) |
| `levels_done` | Ilang level sa Java ang natapos |
| `l1_first`, `l1_miss`, `l1_sec` | Score, mali at oras sa **unang** pagtapos ng Level 1 |
| `l1_best`, `l1_tries` | Pinakamataas na score at ilang beses natapos |
| `pre_q1` ... `post_q16` | 1 = tama, 0 = mali |

Nasa `src/data/quiz.js` ang mga tanong. Huwag nang baguhin kapag nagsimula na ang testing.

## Magdagdag ng level

1. Gumawa ng file sa `src/levels/` (tularan ang `mixer.js`; nasa `kit.js` ang mga pirasong inuulit) at irehistro sa `src/levels/index.js`.
2. Ilagay ang code ng bawat language sa `src/data/`.
3. Ilagay ang lahat ng text sa **parehong** `src/i18n/tl.js` at `en.js`.

Ang paliwanag ng bawat bahagi ng code (ano ang `String`, ano ang `name`) ay nasa `src/data/lessons.js`, at ang mga salita nito ay `part.*` at `also.*` sa i18n.
