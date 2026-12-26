# Dostępność – Cyfrowy Symulator Przekrojów Silników

Cel: WCAG 2.2, poziom AA. Wzorzec: cappy-a11y v1.
Ostatni przegląd: 2026-12-26 (axe-core w Chrome, klawiatura sprawdzona skryptem, szerokość 320 px czyli powiększenie 400%, zwiększone odstępy tekstu, ograniczony ruch, czytanie kodu).
Czytnik ekranu (NVDA) i test ręczny: jeszcze nie wykonane.

Błędy WCAG w axe przed i po poprawkach: 83 → 0. Liczone łącznie na wszystkich ekranach, po polsku i angielsku, przy 1280 i 320 px. Test automatyczny wykrywa tylko część problemów.

## Spełnione

- [x] Język strony zmienia się razem z przełącznikiem PL/EN (3.1.1)
- [x] Link do treści, `<main>` i nagłówki (1.3.1, 2.4.1)
- [x] Widoczny fokus na każdym przystanku Tab (2.4.7)
- [x] Kontrast tekstu co najmniej 4,5 : 1 na sprawdzonych ekranach (1.4.3)
- [x] Powiększenie 400% (320 px) bez przewijania strony w bok (1.4.10)
- [x] Zwiększone odstępy tekstu nie psują układu (1.4.12)
- [x] Zakładki, suwaki i sterowanie czasem działają z klawiatury (2.1.1)
- [x] Rysunki i wykresy mają opis stanu (1.1.1)
- [x] Po pauzie i po każdym kroku stan silnika jest ogłaszany (4.1.3)
- [x] Animację można zatrzymać, a przy ograniczonym ruchu startuje zatrzymana (2.2.2)

## Do zrobienia

- [ ] Test z NVDA i ręczny test klawiaturą.

## Znane ograniczenia

- W czasie ruchu czytnik nie czyta zmian na bieżąco. Trzeba zatrzymać animację albo użyć kroku.

## Zgłaszanie problemów

Problemy z dostępnością: zakładka Issues w tym repozytorium albo kontakt przez cappysoft.pl.
