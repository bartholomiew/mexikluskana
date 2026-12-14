# Fiesta Mexikluskana

Strona imprezy (Bring a Bottle): goście logują się hasłem, zaklepują butelki i zamawiają drinki.
Strona działa na GitHub Pages, a dane zapisują się w Arkuszu Google przez Google Apps Script.

## Podłączenie Arkusza Google

Arkusz „Fiesta Mexikluskana – Gäste” (zakładki Flaschen, Drinks, Übersicht) jest już utworzony, a skrypt jest do niego przypięty (`@OnlyCurrentDoc` – dostęp tylko do tego jednego arkusza).
Hasło gości nie jest zapisane w kodzie, tylko jego skrót SHA-256 (`PASSWORD_SHA256`).

1. Otwórz arkusz „Fiesta Mexikluskana – Gäste” → **Rozszerzenia → Apps Script**.
2. Wklej całą zawartość `apps-script/Code.gs` (zastąp domyślny kod) i zapisz.
3. **Wdróż → Nowe wdrożenie → typ: Aplikacja internetowa**: „Wykonaj jako: Ja”, „Kto ma dostęp: Każdy”. Zatwierdź uprawnienia.
4. Skopiuj URL aplikacji (kończy się na `/exec`) i wpisz go w `index.html` w linii `const API_URL='';`.

Bez `API_URL` strona działa w trybie podglądu (dane tylko w przeglądarce, hasło: `fiesta`).

## Muzyka

`assets/fiesta.mp3` to własna kompozycja w stylu mariachi, złożona z próbek instrumentów z soundfontu FluidR3 GM (licencja MIT, pakiet npm `soundfont-for-samplers`).
