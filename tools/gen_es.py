#!/usr/bin/env python3
"""Prepara las páginas para publicar: versiona CSS y JS, genera /es/ y mantiene al día la CSP.

1. Versión por contenido: en index.html y 404.html, cada URL de css/styles.css, js/titi.js y
   js/main.js lleva ?v=<12 primeros hex del sha256 del archivo>. Como la URL cambia cuando cambia
   el archivo, vercel.json los sirve con caché de un año (immutable) sin dejar a nadie con uno viejo.
2. es/index.html, la versión en español para los buscadores. No hay textos duplicados a mano: sale
   de index.html (la estructura, ya versionada) y del diccionario T de js/main.js (los textos). Cada
   elemento con data-i18n, data-i18n-aria, data-i18n-alt, data-i18n-href o data-i18n-content recibe
   el texto en español, igual que hace applyLang() en el navegador.
3. CSP: el script-src de vercel.json lleva el sha256 de cada <script> en línea de las páginas.

Uso (desde la raíz del repo, solo Python 3, sin dependencias):
  python3 tools/gen_es.py           # versiona, escribe es/index.html y actualiza la CSP
  python3 tools/gen_es.py --check   # no escribe; sale con 1 si algo quedó desactualizado

Hay que correrlo después de cambiar index.html, 404.html, css/styles.css, js/*.js o los textos de
js/main.js. tools/pre-commit corre el --check antes de cada commit si se copia a .git/hooks/pre-commit
(el hook global de git lo llama después de gitleaks).
"""
import base64
import hashlib
import html
import json
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'index.html')
JS = os.path.join(ROOT, 'js', 'main.js')
OUT = os.path.join(ROOT, 'es', 'index.html')
PAGES = ['index.html', '404.html']                       # páginas escritas a mano
ASSETS = ['css/styles.css', 'js/titi.js', 'js/main.js']  # lo que se versiona en sus URL
VERCEL = os.path.join(ROOT, 'vercel.json')
LANG = 'es'
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}


# ---------- El diccionario T de js/main.js (un objeto literal de JS con cadenas) ----------
def read_texts():
    js = open(JS, encoding='utf-8').read()
    start = js.index('var T = {') + len('var T = ')
    tokens = re.finditer(r"""\s+|//[^\n]*|/\*.*?\*/|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|[A-Za-z_$][\w$]*|[{}:,]""", js[start:], re.S)
    stack, key, depth = [{}], None, 0
    root = stack[0]
    for m in tokens:
        tok = m.group(0)
        if tok.isspace() or tok.startswith('//') or tok.startswith('/*'):
            continue
        if tok == '{':
            depth += 1
            if depth > 1:
                obj = {}
                stack[-1][key] = obj
                stack.append(obj)
                key = None
        elif tok == '}':
            depth -= 1
            if depth == 0:
                break
            stack.pop()
        elif tok in ':,':
            continue
        else:
            val = js_string(tok) if tok[0] in '\'"' else tok
            if key is None:
                key = val
            else:
                stack[-1][key] = val
                key = None
    if depth != 0 or not isinstance(root.get(LANG), dict):
        sys.exit('gen_es: no se pudo leer el diccionario T de js/main.js')
    return root


def js_string(tok):
    body, out, i = tok[1:-1], [], 0
    esc = {'n': '\n', 't': '\t', 'r': '\r', '\\': '\\', "'": "'", '"': '"', '0': '\0'}
    while i < len(body):
        c = body[i]
        if c == '\\':
            n = body[i + 1]
            if n == 'u':
                out.append(chr(int(body[i + 2:i + 6], 16)))
                i += 6
                continue
            out.append(esc.get(n, n))
            i += 2
            continue
        out.append(c)
        i += 1
    return ''.join(out)


# ---------- Dónde empieza y termina cada elemento a traducir en index.html ----------
class Finder(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src
        self.lines = [0]
        for line in src.splitlines(keepends=True):
            self.lines.append(self.lines[-1] + len(line))
        self.stack = []
        self.found = []  # (inicio de la etiqueta, fin de la etiqueta de apertura, inicio del cierre, attrs)

    def pos(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        start = self.pos()
        end = start + len(self.get_starttag_text())
        a = dict(attrs)
        item = [start, end, None, a]
        if any(k.startswith('data-i18n') for k in a):
            self.found.append(item)
        if tag not in VOID:
            self.stack.append((tag, item))

    def handle_startendtag(self, tag, attrs):
        start = self.pos()
        a = dict(attrs)
        if any(k.startswith('data-i18n') for k in a):
            self.found.append([start, start + len(self.get_starttag_text()), None, a])

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                self.stack[i][1][2] = self.pos()
                del self.stack[i:]
                return


def set_attr(tag_text, name, value):
    pat = re.compile(r'(\s' + re.escape(name) + r'=)"[^"]*"')
    if not pat.search(tag_text):
        sys.exit(f'gen_es: falta el atributo {name} en {tag_text[:80]}')
    return pat.sub(lambda m: m.group(1) + '"' + html.escape(value, quote=True) + '"', tag_text, count=1)


def build(src):
    T = read_texts()
    es = T[LANG]
    finder = Finder(src)
    finder.feed(src)
    finder.close()

    def tr(key):
        if key not in es:
            sys.exit(f'gen_es: la clave "{key}" no está en T.{LANG} de js/main.js')
        return es[key]

    # Se reemplaza de atrás para adelante para no correr las posiciones.
    edits = []
    for start, end, close, a in finder.found:
        tag = src[start:end]
        new_tag = tag
        for attr, target in (('data-i18n-aria', 'aria-label'), ('data-i18n-alt', 'alt'),
                             ('data-i18n-href', 'href'), ('data-i18n-content', 'content')):
            if attr in a:
                new_tag = set_attr(new_tag, target, tr(a[attr]))
        edits.append((start, end, new_tag))
        if 'data-i18n' in a:
            if close is None:
                sys.exit(f'gen_es: no encontré el cierre de {tag[:80]}')
            v = tr(a['data-i18n'])
            inner = v if 'data-i18n-html' in a else html.escape(v, quote=False)
            edits.append((end, close, inner))
    edits.sort(key=lambda e: e[0], reverse=True)
    out = src
    for s, e, text in edits:
        out = out[:s] + text + out[e:]

    # Lo que cambia por ser la página en español.
    def once(old, new):
        nonlocal out
        if out.count(old) != 1:
            sys.exit(f'gen_es: esperaba una sola vez: {old[:80]}')
        out = out.replace(old, new)

    once('<!DOCTYPE html>\n<html lang="en">',
         '<!DOCTYPE html>\n<!-- GENERADO por tools/gen_es.py desde index.html y los textos de js/main.js: no editar a mano. -->\n<html lang="es">')
    once('<link rel="canonical" href="https://www.dimonkey.com/">', '<link rel="canonical" href="https://www.dimonkey.com/es/">')
    once('<meta property="og:url" content="https://www.dimonkey.com/">', '<meta property="og:url" content="https://www.dimonkey.com/es/">')
    once('<meta property="og:locale" content="en_US">\n  <meta property="og:locale:alternate" content="es_CR">',
         '<meta property="og:locale" content="es_CR">\n  <meta property="og:locale:alternate" content="en_US">')
    once('class="lang-option active" data-lang="en" lang="en" aria-pressed="true"', 'class="lang-option" data-lang="en" lang="en" aria-pressed="false"')
    once('class="lang-option" data-lang="es" lang="es" aria-pressed="false"', 'class="lang-option active" data-lang="es" lang="es" aria-pressed="true"')
    return out


# ---------- Versión por contenido de CSS y JS ----------
def asset_version(rel):
    with open(os.path.join(ROOT, rel), 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()[:12]


def stamp(text, page):
    for rel in ASSETS:
        pat = re.compile(re.escape('/' + rel) + r'(?:\?v=[0-9a-f]*)?(?=["\'])')
        text = pat.sub('/' + rel + '?v=' + asset_version(rel), text)
    if page == 'index.html':
        for rel in ASSETS:
            if '/' + rel + '?v=' not in text:
                sys.exit(f'gen_es: index.html no carga /{rel}')
    return text


# ---------- CSP: hash de los <script> en línea ----------
INLINE = re.compile(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', re.S)


def inline_hashes(pages):
    out = []
    for text in pages:
        for m in INLINE.finditer(text):
            if 'application/ld+json' in m.group(1):  # datos, no se ejecutan: la CSP no los mira
                continue
            h = "'sha256-" + base64.b64encode(hashlib.sha256(m.group(2).encode('utf-8')).digest()).decode() + "'"
            if h not in out:
                out.append(h)
    return out


def with_csp(vercel_text, hashes):
    pat = re.compile(r"(script-src 'self')((?: 'sha256-[A-Za-z0-9+/=]+')*)")
    if len(pat.findall(vercel_text)) != 1:
        sys.exit("gen_es: esperaba un solo script-src 'self' en vercel.json")
    out = pat.sub(lambda m: m.group(1) + ''.join(' ' + h for h in hashes), vercel_text)
    json.loads(out)  # que siga siendo JSON válido
    return out


def outputs():
    """Lo que tiene que quedar en disco: {ruta: contenido}."""
    files = {}
    for page in PAGES:
        with open(os.path.join(ROOT, page), encoding='utf-8') as f:
            files[os.path.join(ROOT, page)] = stamp(f.read(), page)
    files[OUT] = build(files[SRC])
    with open(VERCEL, encoding='utf-8') as f:
        files[VERCEL] = with_csp(f.read(), inline_hashes(files.values()))
    return files


def main():
    files = outputs()
    stale = []
    for path, text in files.items():
        cur = open(path, encoding='utf-8').read() if os.path.exists(path) else ''
        if cur != text:
            stale.append(path)
    rel = lambda p: os.path.relpath(p, ROOT)
    if '--check' in sys.argv:
        if stale:
            print('desactualizado: ' + ', '.join(rel(p) for p in stale) + ' (correr python3 tools/gen_es.py)')
            sys.exit(1)
        print('al día: ' + ', '.join(rel(p) for p in files))
        return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    for path in stale:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(files[path])
    print('escrito: ' + ', '.join(rel(p) for p in stale) if stale else 'nada que cambiar')


if __name__ == '__main__':
    main()
