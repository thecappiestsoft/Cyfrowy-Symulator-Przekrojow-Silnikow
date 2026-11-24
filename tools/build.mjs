#!/usr/bin/env node
/**
 * Buduje jednoplikową wersję symulatora: dist/symulator.html
 * Wkleja do index.html zawartość arkuszy <link rel="stylesheet" href="..."> oraz skryptów <script src="..."></script>.
 *
 * Użycie:  node tools/build.mjs [plik_wyjściowy]
 * Wymaga:  Node.js 16+ (bez dodatkowych pakietów)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');   // katalog główny projektu
const outFile = resolve(root, process.argv[2] || 'dist/symulator.html');
const read = name => readFileSync(join(root, name), 'utf8');

let html = read('index.html');
let count = 0;

// <link rel="stylesheet" href="plik.css">  →  <style>…</style>
html = html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g, (_, href) => {
  count++;
  const css = read(href).replace(/<\/style/gi, '<\\/style');
  return `<style>\n/* ${href} */\n${css}\n</style>`;
});

// <script src="plik.js"></script>  →  <script>…</script>
html = html.replace(/<script\s+src="([^"]+)"\s*><\/script>/g, (_, src) => {
  count++;
  const js = read(src).replace(/<\/script/gi, '<\\/script');
  return `<script>\n/* ${src} */\n${js}\n</script>`;
});

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, html, 'utf8');
console.log(`Wklejono plików: ${count} → ${outFile} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
