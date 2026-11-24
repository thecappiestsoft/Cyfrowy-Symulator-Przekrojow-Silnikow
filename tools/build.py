#!/usr/bin/env python3
"""
Buduje jednoplikową wersję symulatora: dist/symulator.html
Wkleja do index.html zawartość arkuszy <link rel="stylesheet" href="..."> oraz skryptów <script src="..."></script>.

Użycie:  python3 tools/build.py [plik_wyjściowy]      (Windows: py tools\\build.py)
Wymaga:  Python 3.7+ (bez dodatkowych pakietów)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent   # katalog główny projektu
out_file = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "dist" / "symulator.html"


def read(name: str) -> str:
    return (ROOT / name).read_text(encoding="utf-8")


html = read("index.html")
count = 0


def inline_css(m):
    global count
    count += 1
    css = re.sub(r"</style", r"<\\/style", read(m.group(1)), flags=re.I)
    return f"<style>\n/* {m.group(1)} */\n{css}\n</style>"


def inline_js(m):
    global count
    count += 1
    js = re.sub(r"</script", r"<\\/script", read(m.group(1)), flags=re.I)
    return f"<script>\n/* {m.group(1)} */\n{js}\n</script>"


html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', inline_css, html)
html = re.sub(r'<script\s+src="([^"]+)"\s*></script>', inline_js, html)

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(html, encoding="utf-8")
print(f"Wklejono plików: {count} → {out_file} ({len(html.encode('utf-8')) / 1024:.1f} KB)")
