# Hub web app

Versione corrente: 1.0.0

Un'unica app da installare sul telefono per aprire le proprie web app Google Apps Script.

## 1. Dati
L'elenco (nome, link, modalità) sta solo nel browser del telefono. Nel repository non ci sono link né dati.
Gli altri siti GitHub Pages dello stesso account condividono la stessa origine e possono leggere l'elenco.

## 2. Installazione
1. Su GitHub: **Settings → Pages → Deploy from a branch → main / (root)**.
2. Dopo qualche minuto apri `https://<account>.github.io/hub-webapp/` con Chrome su Android.
3. Menu di Chrome → **Installa app** (o **Aggiungi a schermata Home**).

## 3. Uso
- **+ Aggiungi**: nome e link `https://script.google.com/…/exec`.
- **Nel browser** (predefinito): non richiede modifiche allo script.
- **Dentro l'hub**: nel `doGet` serve `.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` e una nuova
  versione della distribuzione. Con ALLOWALL qualunque sito può incorporare la web app: usalo solo se ogni
  funzione controlla sul server chi è l'utente. Occorre essere già connessi a Google.
- **Condividi**: senza selezioni invia l'hub vuoto; con app selezionate invia un link che le propone al destinatario.
  Chi lo riceve vede gli indirizzi; i permessi delle web app non cambiano.
- **Importa**: da link incollato o da file. **Esporta**: scarica `hub-app.json` come copia di sicurezza.

## 4. Manutenzione
A ogni modifica aggiorna la versione in `index.html` e in `sw.js`.

## 5. Roadmap
Da decidere dopo la prova sul telefono.

## 6. Changelog
- **1.0.0** (2026-12-08): prima versione.
