#!/usr/bin/env node
// Contrôle le HTML construit tel que le reçoit un robot qui n'exécute pas le JavaScript.
// Usage : node verifier-seo.mjs <dossier-html>   (code de sortie 1 s'il reste une erreur)
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { balises, estIndexable, lireJsonLd, lirePages, texteVisible, valeurLien, valeurMeta } from './pages-html.mjs';

const MOTS_MINIMUM = 20;
const TITRE_MAX = 65;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 160;
const OPEN_GRAPH = ['og:title', 'og:description', 'og:image', 'og:url'];

const dossier = process.argv[2];
if (!dossier || !existsSync(dossier)) {
  console.error('Usage : node verifier-seo.mjs <dossier-html>');
  process.exit(2);
}

const erreurs = [];
const avertissements = [];
const vus = { titre: new Map(), description: new Map(), canonical: new Map() };

function unique(genre, valeur, chemin) {
  const premier = vus[genre].get(valeur);
  if (premier) erreurs.push(`${chemin} : ${genre} identique à ${premier}`);
  else vus[genre].set(valeur, chemin);
}

function verifierTextes(chemin, html) {
  const titre = /<title>([^<]*)<\/title>/i.exec(html)?.[1].trim();
  const description = valeurMeta(html, 'description')?.trim();
  if (titre) {
    unique('titre', titre, chemin);
    if (titre.length > TITRE_MAX) avertissements.push(`${chemin} : titre de ${titre.length} caractères, risque d'être coupé`);
  } else erreurs.push(`${chemin} : <title> absent`);
  if (description) {
    unique('description', description, chemin);
    if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) {
      avertissements.push(`${chemin} : description de ${description.length} caractères (repère : ${DESCRIPTION_MIN} à ${DESCRIPTION_MAX})`);
    }
  } else erreurs.push(`${chemin} : meta description absente`);
}

function verifierStructure(chemin, html) {
  if (!balises(html, 'html')[0]?.lang) erreurs.push(`${chemin} : attribut lang absent`);
  const niveaux = [...html.matchAll(/<h([1-6])\b/gi)].map(([, niveau]) => Number(niveau));
  const nombreH1 = niveaux.filter((niveau) => niveau === 1).length;
  if (nombreH1 !== 1) erreurs.push(`${chemin} : ${nombreH1} h1 (attendu : 1)`);
  if (niveaux.some((niveau, i) => i > 0 && niveau > niveaux[i - 1] + 1)) avertissements.push(`${chemin} : saut de niveau de titre`);
  const sansAlt = balises(html, 'img').filter((image) => image.alt === undefined).length;
  if (sansAlt > 0) avertissements.push(`${chemin} : ${sansAlt} image(s) sans alt="…" (alt="" si décorative)`);
  const mots = texteVisible(html).split(' ').filter(Boolean).length;
  if (mots < MOTS_MINIMUM) erreurs.push(`${chemin} : ${mots} mots dans le HTML reçu, contenu sans doute rendu côté client`);
}

function verifierPartage(chemin, html) {
  const canonical = valeurLien(html, 'canonical');
  if (canonical?.startsWith('https://')) unique('canonical', canonical, chemin);
  else erreurs.push(`${chemin} : canonical absolue en https absente`);
  const absentes = OPEN_GRAPH.filter((nom) => !valeurMeta(html, nom));
  if (absentes.length > 0) erreurs.push(`${chemin} : ${absentes.join(', ')} absente(s)`);
}

const pages = lirePages(dossier);
const indexables = pages.filter(({ html }) => estIndexable(html));
for (const { chemin, html } of indexables) {
  verifierTextes(chemin, html);
  verifierStructure(chemin, html);
  verifierPartage(chemin, html);
  const jsonLd = lireJsonLd(html);
  erreurs.push(...jsonLd.erreurs.map((message) => `${chemin} : JSON-LD invalide (${message})`));
  if (jsonLd.noeuds.length === 0) avertissements.push(`${chemin} : aucune donnée structurée`);
}
if (indexables.length === 0) erreurs.push('Aucune page indexable : noindex de préproduction resté actif, ou site non prerendu ?');
for (const fichier of ['robots.txt', 'sitemap.xml']) {
  if (!existsSync(join(dossier, fichier))) erreurs.push(`${fichier} absent`);
}

erreurs.forEach((message) => console.error(`ERREUR  ${message}`));
avertissements.forEach((message) => console.warn(`à voir  ${message}`));
console.log(`${pages.length} page(s), ${indexables.length} indexable(s) : ${erreurs.length} erreur(s), ${avertissements.length} avertissement(s).`);
process.exit(erreurs.length > 0 ? 1 : 0);
