# LEGGIMI_RIPRESA

## 1. Intestazione
Hub web app. Versione codice: 1.0.0. File: index.html, sw.js, manifest.webmanifest, icone, tests/. Data: 2026-12-08.

## 2. Come riprendere
"Riprendiamo hub-webapp" (oppure allega lo zip e scrivi "riprendiamo").

## 3. Chi e cosa
Launcher PWA su GitHub Pages per web app Apps Script, per smartphone Android. Repository PUBBLICO:
mai scrivere qui link reali, nomi o dati personali.

## 4. Regole di lavoro
Italiano, risposte brevi. Funzioni piccole, nessuna dipendenza, un solo HTML. Versione accanto al titolo,
incrementata a ogni consegna. Test + revisione Opus + zip + push con tag.

## 5. Dati
localStorage, chiave `hubwebapp.v1`: {"v":1,"app":[{"n","u","m":"dentro"|"browser"}]}. Stesso formato per export e link
(`#importa=` base64url). Massimo 100 app.

## 6. Funzioni e sicurezza
Solo URL https su script.google.com (/exec o /dev). Import sempre con conferma e indirizzo visibile.
Testo inserito solo come nodi di testo. L'hub non parte se incorniciato.

## 7. Configurazione
GitHub Pages da main, radice. CSP nel meta di index.html. Service worker: prima la rete.

## 8. Decisioni
Dati solo locali (nessun server). Frammento `#` per non inviare il contenuto a GitHub. Modalità predefinita "browser".
Niente sandbox sull'iframe: rischierebbe di rompere le app.

## 9. Rischi e limiti
Non provato su telefono né con una web app vera (login nell'iframe incerto). La copia offline si aggiorna solo
cambiando versione. Nessun timeout di rete. Un link ricevuto mentre si modifica un'app chiude la modifica.
Modifiche in due schede insieme possono sfasare l'app in modifica. Camera e posizione non delegate all'iframe.

## 10. Test
`node --test tests/*.js` (7 superati); `python3 tests/test_browser.py` (richiede Playwright, "PROVA BROWSER OK");
`node --check sw.js`.

## 11. Storico
1.0.0: prima versione. La revisione ha corretto: worker-src mancante nella CSP; tre casi del tasto Indietro.

## 12. Da fare
Attivare Pages, provare sul telefono con una copia di test di una web app.
