# Chat reel — promo videi za Instagram

Animiran skupinski chat („Torek nogomet ⚽“). Ekipa se prepira, kdo bo s kom, nato nekdo pošlje ekipe iz aplikacije in je mir.
Vse nastane s kodo: HTML animacija se posname v brskalniku sličico za sličico, zvoki sporočil se zgenerirajo s ffmpeg.
Ne potrebuje zunanjih AI orodij in ne porabi kreditov.

## Zahteve

- Node.js z `playwright` in nameščenim Chromiumom
- `ffmpeg`

## Uporaba

```bash
cd promo/chat-reel
node build.js variants/A.json variants/B.json variants/C.json   # -> out/A.mp4, out/B.mp4, out/C.mp4
node build.js variants/A.json --preview                         # samo nekaj sličic v out/ za hiter pregled
```

Izhod: 1080×1920, 30 fps, H.264 + AAC. Mapa `out/` je v `.gitignore`.

## Variante (A/B test hooka)

| Datoteka | Hook |
|---|---|
| `variants/A.json` | Napis „VSAK PONEDELJEK V NAŠI SKUPINI:“ |
| `variants/B.json` | Napis „POV: PONEDELJEK ZVEČER V SKUPINI ZA NOGOMET“ |
| `variants/C.json` | Brez napisa, prva sličica je že konflikt |

A in B se razlikujeta samo v hooku. Za nov test kopiraj varianto in spremeni samo en element.

### Polja v varianti

| Polje | Pomen |
|---|---|
| `hook` | HTML napis na začetku (`<em>` = zelena, `<br>` = nova vrstica). `null` = brez napisa |
| `hookEnd` | Sekunda, ko napis izgine |
| `script` | Sporočila: `[čas_v_s, ime, besedilo]`; četrti element `"img"` doda posnetek ekip. Negativen čas = sporočilo je vidno že na prvi sličici |
| `typing` | `[od, do, ime]` — kdaj se v glavi pokaže „<ime> piše…“ in pike v chatu |
| `quiet` | `[od, do]` — napis „*3 sekunde tišine*“ |
| `end` | Sekunda, ko se pokaže zaključni napis „Označi tistega…“ |
| `dur` | Dolžina videa v sekundah |

Barve imen so v `chat.html` (objekt `C`). Za novega igralca dodaj ime in barvo tam.

## Posnetek ekip iz aplikacije

`assets/teams.png` je pravi zaslon „Generiranje ekip“ iz `index.html` z izmišljenimi igralci.

```bash
node capture.js                 # prepiše assets/teams.png
node capture.js out/test.png    # shrani drugam za pregled
```

Skripta blokira JSONBin, zato pravi podatki Ledine niso ne prebrani ne spremenjeni.
Delitev ekip ima naključni element. Po novem zajemu preveri, da se ekipe še ujemajo z zgodbo (zdaj: Gašper in Urban ter Rok in Žan sta v različnih ekipah).

## Pred objavo

- Trendovski zvok dodaj v Instagramu, tiho pod zvoki sporočil.
- Oznaka „AI info“ ni potrebna, ker video ne vsebuje fotorealistične AI vsebine.
- Trial reels: variante objavi ob podobni uri z istim zvokom in opisom. Po 72 urah primerjaj delež gledalcev po 3 s in deljenja.

## Pisave

DM Sans in Bebas Neue (SIL Open Font License, licenci v `fonts/`).
