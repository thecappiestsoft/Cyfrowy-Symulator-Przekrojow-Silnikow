# CSPS-Fizyka – Cyfrowy Symulator Przekrojów Silników

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [Cyfrowy Symulator Przekrojów Silników na CappySoft.pl](https://cappysoft.pl/2026/11/16/cyfrowy-symulator-przekrojow-silnikow/)

Interaktywny symulator dla lekcji fizyki (klasy 7–8 szkoły podstawowej i szkoły ponadpodstawowe):

- **Moduł A** – silnik elektryczny prądu stałego (DC): siła elektrodynamiczna, komutator, martwy punkt, wykres momentu obrotowego.
- **Moduł B** – czterosuwowy silnik spalinowy (cykl Otto): przekrój cylindra, zawory, zapłon, wykres p-V.
- **Scenariusz lekcji** (45 min) z minutnikiem i arkuszem pytań do druku.

Sterowanie czasem (slow motion od 1:1 do 1 obrotu na 10 s, pauza, krok co 1–45°), interfejs **PL/EN**, motyw **jasny/ciemny**.
Czysty HTML + CSS + JavaScript: bez frameworków, bez zależności, bez kroku budowania do uruchomienia.

© 2026 CappySoft.pl

---

## Struktura projektu

```
index.html                 ← strona główna (GitHub Pages serwuje ją z katalogu głównego)
css/
  base.css                 ← zmienne motywów (kolory jasny/ciemny), reset, typografia
  layout.css               ← nagłówek, siatka, karty, stopka, wersja mobilna, druk
  components.css           ← canvasy, legenda, pasek czasu, przyciski, odczyty
  modules.css              ← pasek cyklu Otto, tabela suwów, scenariusz lekcji
js/
  core/
    utils.js               ← przestrzeń nazw window.CSPS + narzędzia ($, clamp, lerp, localStorage…)
    i18n.js                ← tłumaczenia: t(), fmt(), przełącznik PL|EN
    theme.js               ← motyw jasny/ciemny, paleta kolorów dla canvasów (czytana z CSS)
    draw.js                ← rysowanie: strzałki, tekst, osie wykresów
    timebar.js             ← pasek kontroli czasu (play/pauza, krok, slow motion)
  i18n/
    pl.js                  ← słownik polski (język domyślny)
    en.js                  ← słownik angielski
  modules/
    dc-motor.js            ← Moduł A: model fizyczny, rysunek, wykres M(φ), odczyty
    otto-engine.js         ← Moduł B: model termodynamiczny, przekrój, wykres p-V, odczyty
    lesson.js              ← minutnik lekcji
  app.js                   ← start: zakładki, skróty klawiszowe, pętla animacji
tools/
  build.mjs                ← budowanie wersji jednoplikowej (Node.js)
  build.py                 ← to samo w Pythonie
dist/
  symulator.html           ← gotowa wersja w jednym pliku (do wysłania mailem / offline)
.github/workflows/
  check-build.yml          ← CI: sprawdza, czy dist/ jest aktualny
```

### Architektura w skrócie

- Pliki JS to zwykłe skrypty (nie moduły ES), ładowane w `index.html` w ustalonej kolejności:
  `utils → słowniki → i18n → theme → draw → timebar → moduły → app.js`.
  Dzięki temu aplikacja działa zarówno na GitHub Pages, jak i po otwarciu `index.html` prosto z dysku (`file://`).
- Każdy plik to samowykonująca się funkcja, która pobiera potrzebne rzeczy z `window.CSPS` i dopisuje tam swoje eksporty
  (`CSPS.util`, `CSPS.i18n`, `CSPS.theme`, `CSPS.draw`, `CSPS.time`, `CSPS.modules.*`).
- Moduł symulacji rejestruje się w `CSPS.modules[<id zakładki>]`:

  | pole | znaczenie |
  |---|---|
  | `sim` | obiekt symulacji `{ playing, step(dir), timebar }` – obsługa spacji i strzałek |
  | `frame(dt)` | aktualizacja stanu i rysowanie; wywoływane tylko, gdy zakładka jest aktywna |
  | `readouts()` | odświeżenie odczytów liczbowych (ok. 8× na sekundę) |
  | `tick(now)` | wywoływane w każdej klatce niezależnie od zakładki (np. minutnik) |

---

## Uruchomienie lokalne

Wystarczy otworzyć `index.html` w przeglądarce. Do pracy nad kodem wygodniej uruchomić prosty serwer
(tak samo jak na GitHub Pages):

```bash
python3 -m http.server 8000
```

i otworzyć <http://localhost:8000>. Po zmianie pliku wystarczy odświeżyć stronę (Ctrl+F5).

---

## Publikacja na GitHub Pages

1. Wypchnij zawartość tego katalogu do repozytorium na GitHubie (plik `index.html` musi być w katalogu głównym).
2. W repozytorium: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Wybierz gałąź `main` i folder `/ (root)`, zapisz.
4. Po minucie aplikacja będzie dostępna pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Plik `.nojekyll` wyłącza przetwarzanie Jekyll – GitHub Pages serwuje pliki dokładnie tak, jak są w repozytorium.

---

## Typowe zmiany

### Zmiana lub dodanie tekstu
1. Dodaj klucz do **obu** słowników: `js/i18n/pl.js` i `js/i18n/en.js` (brakujący klucz w EN pokaże tekst polski).
2. W HTML użyj atrybutu:
   - `data-i18n="klucz"` – zwykły tekst,
   - `data-i18n-html="klucz"` – tekst z HTML (np. akapity w sekcjach „Jak to działa?”),
   - `data-i18n-title="klucz"` – podpowiedź `title` + `aria-label` (np. przyciski z samymi ikonami),
   - `data-i18n-aria="klucz"` – tylko `aria-label`.
3. W JS użyj `t('klucz')` lub `t('klucz', { zmienna: 5 })` dla tekstów z `{zmienna}`; liczby formatuj przez `fmt(x, miejscaPoPrzecinku)`.

### Dodanie nowego języka (np. niemieckiego)
1. Skopiuj `js/i18n/en.js` do `js/i18n/de.js`, zmień `CSPS.translations.en` na `CSPS.translations.de` i przetłumacz teksty.
2. Dołącz plik w `index.html` obok pozostałych słowników.
3. Dodaj przycisk `<button class="seg-btn" data-lang="de" lang="de">DE</button>` w nagłówku.
4. Dopisz format liczb w `LOCALES` w `js/core/i18n.js` (np. `de: 'de-DE'`).

### Zmiana kolorów
Wszystkie kolory (także te rysowane na canvasie: wektory **B**, **I**, **F**, metal, miedź, magnesy, kolory suwów)
są zmiennymi CSS w `css/base.css`, osobno dla motywu jasnego i ciemnego.

### Zmiana fizyki modelu
- Silnik DC: stałe na początku obiektu `DC` w `js/modules/dc-motor.js` (`k1`, `b`, `tauC`, `gap`, opór `R()`).
- Silnik Otto: stałe na początku obiektu `OT` w `js/modules/otto-engine.js` (`Vd`, `gamma`, `pIn`, `pEx`, `Q`, `burn`, `T1`).
- Zakresy suwaków parametrów (min/max/krok/wartość początkowa) są w `index.html`.

### Dodanie nowego modułu (zakładki)
1. W `index.html` dodaj przycisk zakładki `<button class="tab" data-tab="nowy" …>` i sekcję `<section id="tab-nowy" class="tab-panel" hidden>`.
2. Utwórz `js/modules/nowy.js` na wzór istniejących modułów i zarejestruj go: `CSPS.modules.nowy = { sim, frame, readouts }`.
3. Dołącz skrypt w `index.html` **przed** `js/app.js`.

---

## Wersja jednoplikowa (`dist/symulator.html`)

Skrypt wkleja wszystkie pliki CSS i JS dołączone w `index.html` do jednego pliku HTML, który działa bez internetu
i można go wysłać np. mailem. Po każdej zmianie w kodzie zbuduj go ponownie:

```bash
node tools/build.mjs
```

lub, jeśli nie masz Node.js:

```bash
python3 tools/build.py
```

(Windows: `py tools\build.py`). Opcjonalnie można podać ścieżkę wyjściową, np. `node tools/build.mjs out/silniki.html`.
Oba skrypty dają identyczny wynik i nie wymagają instalowania żadnych pakietów.

Workflow `.github/workflows/check-build.yml` przy każdym pushu i pull requeście sprawdza, czy zatwierdzony
`dist/symulator.html` jest zgodny ze źródłami – jeśli nie, przypomina o uruchomieniu skryptu.

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/Cyfrowy-Symulator-Przekrojow-Silnikow/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.
