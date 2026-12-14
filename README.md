# Fiesta Mexikluskana

Strona imprezy (Bring a Bottle): goście logują się hasłem, zaklepują butelki i zamawiają drinki.
Strona działa na GitHub Pages, a dane zapisują się w Arkuszu Google przez Google Apps Script.

## Podłączenie Arkusza Google

1. Utwórz nowy Arkusz Google → **Rozszerzenia → Apps Script**.
2. Wklej zawartość `apps-script/Code.gs`. Ustaw hasło, datę i miejsce w `CONFIG`.
3. **Wdróż → Nowe wdrożenie → Aplikacja internetowa**: wykonuj jako „Ja”, dostęp „Każdy”.
4. Skopiuj URL aplikacji (kończy się na `/exec`) i wpisz go w `index.html` w linii `const API_URL='';`.
5. Zrób commit – po chwili strona na GitHub Pages zapisuje dane do arkusza.

Bez `API_URL` strona działa w trybie podglądu (dane tylko w przeglądarce, hasło: `fiesta`).
