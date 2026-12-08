"""Prova nel browser (Playwright). Dalla cartella principale: python3 tests/test_browser.py"""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright

RADICE = pathlib.Path(__file__).resolve().parent.parent
BUONO = "https://script.google.com/macros/s/AB/exec"


class Silenzioso(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def avvia_server():
    gestore = functools.partial(Silenzioso, directory=str(RADICE))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), gestore)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/"


def aggiungi(pagina):
    pagina.click("#aggiungi")
    pagina.fill("dialog input[type=text]", "Olimpiadi")
    pagina.fill("dialog input[type=url]", BUONO)
    pagina.check("dialog input[type=checkbox]")
    pagina.click("dialog >> text=Salva")


def apri_e_torna(pagina):
    pagina.click(".apri")
    assert pagina.locator("#vista iframe").count() == 1
    pagina.click("#casa")
    assert pagina.locator("#vista iframe").count() == 0


def service_worker_attivo(pagina):
    # bug 1: la CSP senza worker-src bloccava la registrazione di sw.js
    pronto = "navigator.serviceWorker.ready.then(r => !!r.active)"
    scaduto = "new Promise(r => setTimeout(() => r(false), 5000))"
    assert pagina.evaluate(f"Promise.race([{pronto}, {scaduto}])"), "service worker non registrato"


def indice(pagina):
    return pagina.evaluate("navigation.currentEntry.index")


def attendi_indice(pagina, atteso):
    pagina.wait_for_function("i => navigation.currentEntry.index === i", arg=atteso)


def casa_dopo_navigazione_interna(pagina):
    # bug 2: dopo una navigazione dentro l'iframe "Hub" lasciava una voce vuota in cronologia
    partenza = indice(pagina)
    pagina.click(".apri")
    pagina.frame_locator("#vista iframe").locator("#vai").click()
    pagina.frames[1].wait_for_url("**pagina=2")
    pagina.click("#casa")
    attendi_indice(pagina, partenza)
    assert pagina.evaluate("history.state") is None


def link_con_vista_aperta(pagina):
    # bug 3: un link #importa aperto a vista aperta lasciava una voce "vista" vuota prima dell'hub
    partenza = indice(pagina)
    pagina.click(".apri")
    link = pagina.evaluate(f"creaLink(location.href, [{{n: 'Altra', u: '{BUONO}?x=1', m: 'browser'}}])")
    pagina.evaluate("h => location.hash = h", link.split("#")[1])
    pagina.click("dialog button:text-is('Annulla')")
    assert pagina.locator("#vista").is_hidden()
    pagina.evaluate("history.back()")
    attendi_indice(pagina, partenza)


def ricarica_sulla_vista(pagina):
    # bug 4: ricaricando sulla voce "vista" il primo Indietro non faceva nulla
    partenza = indice(pagina)
    pagina.click(".apri")
    pagina.reload()
    attendi_indice(pagina, partenza)


def importa_da_link(pagina, base):
    link = pagina.evaluate("creaLink(location.origin + '/', carica())")
    pagina.evaluate("localStorage.clear()")
    pagina.goto("about:blank")
    pagina.goto(link)
    pagina.click("dialog button:text-is('Aggiungi')")
    assert pagina.locator(".riga").count() == 1
    assert pagina.url == base


def main():
    base = avvia_server()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        pagina = browser.new_page(viewport={"width": 390, "height": 800})
        errori = []
        pagina.on("pageerror", lambda e: errori.append(str(e)))
        pagina.route("https://script.google.com/**", lambda r: r.fulfill(
            body="<a id=vai href='?pagina=2'>vai</a>", content_type="text/html"))
        pagina.goto(base)
        assert pagina.title() == "Hub 1.0.0"
        aggiungi(pagina)
        pagina.screenshot(path="/tmp/hub.png")
        apri_e_torna(pagina)
        service_worker_attivo(pagina)
        casa_dopo_navigazione_interna(pagina)
        link_con_vista_aperta(pagina)
        ricarica_sulla_vista(pagina)
        importa_da_link(pagina, base)
        assert not errori, errori
        browser.close()
    print("PROVA BROWSER OK")


main()
