# Ledina FC — Aplikacija za rekreativni nogomet

> **Za Claude:** To je kontekstna datoteka projekta. Preberi jo na začetku vsakega pogovora da veš kje smo.

---

## Kaj aplikacija dela

Spletna PWA aplikacija za beleženje statistike rekreativnega nogometa (skupina Ledina). Omogoča:
- Beleženje rezultatov tekem
- Lestvico igralcev od najboljšega do najslabšega
- Generiranje enakovrednih ekip na podlagi statistike
- Upravljanje seznama igralcev

Hostitng: Netlify (povezano z GitHub repom)
Jezik: Vanilla HTML + CSS + JavaScript (ena datoteka `index.html`)
Shramba: `localStorage` v brskalniku (ni backenda, ni baze)

---

## Struktura projekta

```
ledina-pwa/
├── index.html      # Celotna aplikacija (HTML + CSS + JS v eni datoteki)
├── manifest.json   # PWA manifest
├── sw.js           # Service worker (offline podpora)
├── icon-192.png    # Ikona za telefon
├── icon-512.png    # Ikona za telefon (velika)
└── README.md       # Ta datoteka
```

---

## Struktura podatkov

### Igralec (localStorage key: `ledina_igralci`)
```js
// Array of strings
['Janez', 'Jaka', 'Luka', ...]
```

### Tekma (localStorage key: `ledina_tekme`)
```js
{
  datum: '2026-04-18',          // ISO string YYYY-MM-DD
  rezultat: 'zmaga_beli',       // 'zmaga_beli' | 'zmaga_crni' | 'neodloceno'
  beli: ['Janez', 'Luka'],      // array imen — bela ekipa
  crni: ['Jaka', 'Lev'],        // array imen — črna ekipa
  opomba: ''                    // poljubno besedilo
}
```

**Pomembni dogovori:**
- `'rnd'` v ekipi = naključni gost, se ne šteje v statistiko
- Če je bila tekma 2:0 (2 zmagi iste ekipe), se shrani kot **2 ločeni tekmi** z istim datumom
- Rezultat beleži zmage/poraze, **ne golov**
- Domen = Fišer (ista oseba, povsod zapisano kot `'Domen'`)

### Verzija podatkov (localStorage key: `ledina_version`)
Trenutna verzija: `'v3'` — ob spremembi se localStorage samodejno ponastavi na defaultne podatke.

---

## Algoritmi

### Ocena igralca (Elo)
- Vsak igralec začne z **1000** (`ELO_ZACETNA`).
- Tekme se obdelajo kronološko (isti datum = vrstni red vnosa).
- Moč ekipe = povprečje Elo ocen igralcev (`rnd*` in `Golman` se ne štejejo).
- Pričakovan izid: `E = 1 / (1 + 10^((nasprotnik - moja) / 400))`, dejanski: zmaga 1, remi 0.5, poraz 0.
- Sprememba: `K × množitelj × (izid - E)`
  - `K` = 40 (< 10 tekem), 28 (< 30 tekem), 20 (sicer)
  - množitelj = `1 + min(|razlika golov|, 10) / 20` (največ ×1.5, brez golov ×1)
- Funkcije: `izracunajElo()`, `ocenaIgralca(stats)`; zgodovina sprememb v `stats[ime].eloZgodovina`.

### Generiranje ekip
- `najdiRazdelitve()` za do 22 igralcev preizkusi **vse** razdelitve, nad tem pa zamenjave parov iz naključnih začetkov.
- Cilj: najmanjša razlika povprečnih Elo ocen (pri lihem številu ima ena ekipa igralca več).
- Vse razdelitve, ki so od najboljše slabše za največ `EKIPE_TOLERANCA` (3 točke), so enakovredne — **Premešaj** izbere naključno med njimi.
- Prikaže se še verjetnost zmage za vsako ekipo.

---

## Strani (navigacija)

| Stran | ID | Opis |
|---|---|---|
| Lestvica | `lestvica` | Tabela vseh igralcev, filter: vsi / vsaj 5 tekem |
| Ekipe | `ekipe` | Izbira prisotnih + generiranje enakovrednih ekip |
| Tekme | `tekme` | Kronološki seznam vseh odigranih tekem |
| Vnos | `vnos` | Dodajanje nove tekme |
| Igralci | `igralci` | Dodajanje/odstranjevanje stalnih članov |

---

## Dizajn

- Tema: temna (dark mode), zelena (`#2ECC71`) kot akcijska barva
- Fonti: `Bebas Neue` (naslovi) + `DM Sans` (besedilo)
- CSS variables v `:root` za barve
- Mobilno prilagojeno, safe area za iPhone (notch/home bar)
- Install banner za Android (beforeinstallprompt)

---

## Že implementirano ✅

- [x] Lestvica z oceno (W/D/L + forma zadnjih 5)
- [x] Filter lestvice: vsi / vsaj 5 tekem
- [x] Forma prikaz (barvne pike za zadnjih 5 tekem)
- [x] Generiranje enakovrednih ekip (serpentinsko)
- [x] Vnos novih tekem
- [x] Upravljanje igralcev (dodaj/odstrani)
- [x] PWA (manifest, service worker, ikone, iOS + Android)
- [x] Offline delovanje
- [x] Podatki shranjeni v localStorage
- [x] Uvožene vse pretekle tekme (sep 2025 – apr 2026)

---

## Ideje za naprej 💡

- [ ] Izvoz statistike v Excel/CSV
- [ ] Prikaz profila posameznega igralca (klik na ime)
- [ ] Statistika po mesecih / sezonah
- [ ] Beleženje strelcev golov
- [ ] Možnost urejanja/brisanja napačno vnesene tekme
- [ ] Prikaz "head to head" med dvema igralcema
- [ ] Skupinska raba podatkov (sync med telefoni)

---

## Kako nadaljevati z Claudom

1. Odpri nov pogovor na claude.ai
2. Prilepi vsebino tega README kot prvo sporočilo
3. Priloži `index.html` (ali prilepi relevanten del kode)
4. Opiši kaj želiš spremeniti

Claude bo vedel točno kje smo in kaj je že narejeno.
