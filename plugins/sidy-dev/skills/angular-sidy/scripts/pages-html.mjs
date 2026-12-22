// Lecture des pages HTML construites, sans dépendance. Partagé par generer-indexation.mjs et verifier-seo.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Coquilles Angular, page d'erreur et fichiers de validation Google : pas des pages du site.
const FICHIER_IGNORE = /^(index\.(csr|server)|404|google[0-9a-f]+)\.html$/;

export function lirePages(dossier) {
  return readdirSync(dossier, { recursive: true, withFileTypes: true })
    .filter((entree) => entree.isFile() && entree.name.endsWith('.html') && !FICHIER_IGNORE.test(entree.name))
    .map((entree) => {
      const fichier = join(entree.parentPath, entree.name);
      const chemin = `/${relative(dossier, fichier).split(sep).join('/')}`.replace(/\/index\.html$/, '') || '/';
      return { chemin, html: readFileSync(fichier, 'utf8').replace(/<!--[\s\S]*?-->/g, '') };
    });
}

const attributs = (balise) =>
  Object.fromEntries([...balise.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, nom, a, b]) => [nom.toLowerCase(), a ?? b]));

export const balises = (html, nom) => [...html.matchAll(new RegExp(`<${nom}\\b[^>]*>`, 'gi'))].map(([balise]) => attributs(balise));

export const valeurMeta = (html, nom) => balises(html, 'meta').find((meta) => meta.name === nom || meta.property === nom)?.content;

export const valeurLien = (html, rel) => balises(html, 'link').find((lien) => lien.rel === rel)?.href;

export const estIndexable = (html) => !/noindex/i.test(valeurMeta(html, 'robots') ?? '');

export function lireJsonLd(html) {
  const noeuds = [];
  const erreurs = [];
  for (const [, contenu] of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const donnees = JSON.parse(contenu);
      noeuds.push(...[donnees].flat().flatMap((racine) => racine['@graph'] ?? racine));
    } catch (erreur) {
      erreurs.push(erreur.message);
    }
  }
  return { noeuds, erreurs };
}

export const texteVisible = (html) =>
  html.replace(/^[\s\S]*?<body\b[^>]*>/i, '').replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
