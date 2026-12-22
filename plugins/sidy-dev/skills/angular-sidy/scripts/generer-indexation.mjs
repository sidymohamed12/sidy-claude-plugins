#!/usr/bin/env node
// Écrit sitemap.xml, robots.txt et 404.html à partir du HTML construit (Angular prerendu ou site HTML/CSS/JS).
// Usage : node generer-indexation.mjs <dossier-html> <https://domaine> [--refuser-entrainement]
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { estIndexable, lireJsonLd, lirePages, valeurLien } from './pages-html.mjs';

const ROBOTS_ENTRAINEMENT = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent', 'Bytespider'];
const [dossier, site, ...options] = process.argv.slice(2);

if (!dossier || !/^https:\/\/[^/]+$/.test(site ?? '')) {
  console.error('Usage : node generer-indexation.mjs <dossier-html> <https://domaine sans / final> [--refuser-entrainement]');
  process.exit(2);
}

const echapper = (texte) => texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// lastmod seulement si la page déclare une vraie date (JSON-LD dateModified) : une date de build serait fausse.
const dateModification = (html) =>
  lireJsonLd(html).noeuds.map((noeud) => noeud.dateModified).find((date) => typeof date === 'string');

const entrees = new Map();
for (const { chemin, html } of lirePages(dossier)) {
  if (!estIndexable(html)) continue;
  const url = valeurLien(html, 'canonical') ?? new URL(chemin, site).href;
  if (new URL(url).origin !== site) {
    console.error(`Canonical hors de ${site} : ${chemin} → ${url}`);
    process.exit(1);
  }
  entrees.set(url, dateModification(html));
}

if (entrees.size > 0) {
  const lignes = [...entrees].sort(([a], [b]) => a.localeCompare(b)).map(([url, date]) => {
    const lastmod = date ? `<lastmod>${echapper(date)}</lastmod>` : '';
    return `  <url><loc>${echapper(url)}</loc>${lastmod}</url>`;
  });
  writeFileSync(join(dossier, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...lignes, '</urlset>', '',
  ].join('\n'));
}

const robots = ['User-agent: *', 'Allow: /', ''];
if (options.includes('--refuser-entrainement')) {
  robots.push(...ROBOTS_ENTRAINEMENT.map((robot) => `User-agent: ${robot}`), 'Disallow: /', '');
}
if (entrees.size > 0) robots.push(`Sitemap: ${site}/sitemap.xml`, '');
writeFileSync(join(dossier, 'robots.txt'), robots.join('\n'));

const page404 = join(dossier, '404', 'index.html');
if (existsSync(page404)) copyFileSync(page404, join(dossier, '404.html'));

console.log(`${entrees.size} URL dans le sitemap${entrees.size === 0 ? ' (aucune page indexable : sitemap non écrit)' : ''}, robots.txt écrit.`);
