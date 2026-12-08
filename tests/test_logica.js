// Esecuzione dalla cartella principale: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const leggi = nome => fs.readFileSync(path.join(__dirname, '..', nome), 'utf8');
const html = leggi('index.html');
const codice = /<script id="logica">([\s\S]*?)<\/script>/.exec(html)[1];
const L = new Function(codice + `; return { VERSIONE, urlValido, pulisciApp, pulisciElenco,
  nuoveRispettoA, impacchetta, spacchetta, creaLink, leggiLink, codifica };`)();

const BUONO = 'https://script.google.com/macros/s/AKfy_c-1/exec';

test('accetta i formati di indirizzo Apps Script', () => {
  for (const u of [BUONO, BUONO + '?sezione=aule',
    'https://script.google.com/a/macros/scuola.edu.it/s/AB/exec',
    'https://script.google.com/a/scuola.edu.it/macros/s/AB/exec']) assert.ok(L.urlValido(u), u);
});

test('rifiuta indirizzi estranei', () => {
  for (const u of ['http://script.google.com/macros/s/A/exec', 'https://evil.com/macros/s/A/exec',
    'https://script.google.com.evil.com/macros/s/A/exec', 'https://x@script.google.com/macros/s/A/exec',
    'https://script.google.com:444/macros/s/A/exec', 'javascript:alert(1)',
    'https://script.google.com/home', '', null]) assert.ok(!L.urlValido(u), String(u));
});

test('pulisce nome e modalità', () => {
  const app = L.pulisciApp({ n: '  ' + 'x'.repeat(80), u: BUONO, m: 'altro', extra: 1 });
  assert.strictEqual(app.n.length, 60);
  assert.deepStrictEqual(Object.keys(app), ['n', 'u', 'm']);
  assert.strictEqual(app.m, 'browser');
  assert.strictEqual(L.pulisciApp({ n: '', u: BUONO }), null);
});

test('link di condivisione: andata e ritorno con accenti', () => {
  const elenco = [{ n: 'Attività è ✓', u: BUONO, m: 'dentro' }];
  const link = L.creaLink('https://a.github.io/hub/#vecchio', elenco);
  assert.ok(link.startsWith('https://a.github.io/hub/#importa='));
  assert.deepStrictEqual(L.leggiLink(link), elenco);
});

test('dati rovinati danno elenco vuoto', () => {
  for (const t of ['#importa=!!!', '#importa=abc', 'ciao', null]) assert.deepStrictEqual(L.leggiLink(t), []);
  for (const t of [null, '{', 'null', '{"v":2,"app":[]}', '{"v":1,"app":5}']) assert.deepStrictEqual(L.spacchetta(t), []);
});

test('niente doppioni e limite di 100 app', () => {
  const app = i => ({ n: 'a' + i, u: BUONO + '?i=' + i, m: 'browser' });
  assert.strictEqual(L.nuoveRispettoA([app(1)], [app(1), app(2), app(2)]).length, 1);
  const quasiPieno = Array.from({ length: 99 }, (_, i) => app(i));
  assert.strictEqual(L.nuoveRispettoA(quasiPieno, [app(200), app(201)]).length, 1);
});

test('versione coerente', () => {
  assert.ok(html.includes('versione ' + L.VERSIONE));
  assert.ok(leggi('sw.js').includes("PREFISSO + '" + L.VERSIONE + "'"));
});
