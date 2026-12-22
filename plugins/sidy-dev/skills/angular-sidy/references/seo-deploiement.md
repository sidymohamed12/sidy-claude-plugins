# SEO côté Angular et déploiement

Code et configuration Angular 22 (sections 8 et 14 du skill). Stratégie, contenu, robots IA, choix des données structurées et contrôles : `visibilite.md`, à lire d'abord pour une page publique. Le code ci-dessous a été compilé et testé avec Angular 22.3 (prerender et SSR).

## 8.1 Choisir le rendu

| Cas | Mode |
|---|---|
| Vitrine, blog, pages légales, catalogue qui change peu | `RenderMode.Prerender` (défaut pour une page publique) |
| Page publique qui change souvent ou trop nombreuse | `RenderMode.Server` |
| Compte, panier, back-office | `RenderMode.Client` + `noindex` |

- Tout est prerendu et aucun serveur Node n'est disponible : `"outputMode": "static"` dans `angular.json` ; sinon `"server"`.
- SPA pure (CSR) : balises et contenu absents du HTML reçu. Le signaler à Sidy et proposer le prerender dès qu'une page doit être indexée, citée ou partagée. Ne pas trancher à sa place.
- **Un `@defer` simple n'est pas dans le HTML du serveur** : seul son `@placeholder` y est. Contenu utile à la recherche → pas de `@defer`, ou `@defer (hydrate on viewport)`, qui est rendu côté serveur.
- **SSR : déclarer le domaine** dans `security.allowedHosts` (`angular.json`) ou `NG_ALLOWED_HOSTS`. Un hôte non déclaré reçoit une erreur 400 : tout le site devient invisible.

```ts
// app.routes.server.ts
export const serverRoutes: ServerRoute[] = [
  { path: '404', renderMode: RenderMode.Prerender },
  {
    path: 'articles/:slug',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server, // None en outputMode "static"
    getPrerenderParams: async () => (await inject(ArticleService).listerSlugs()).map((slug) => ({ slug })),
  },
  { path: 'compte/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server }, // Prerender en outputMode "static"
];
```

## 8.2 `core/seo/`

`environment` porte `siteUrl` (`https://domaine.sn`, sans `/` final) et `indexable` (`false` hors production). `SeoStrategy` **remplace** la `TitleStrategy` personnalisée de `setup-projet.md` : une seule source pour le titre et les balises.

```ts
// app.config.ts
{ provide: TitleStrategy, useExisting: SeoStrategy },
```

```ts
// core/seo/seo.model.ts
export type NoeudJsonLd = Readonly<Record<string, unknown>>;

export interface Seo {
  readonly titre: string;
  readonly description: string;
  readonly type?: 'website' | 'article' | 'product';
  /** Chemin depuis la racine du site, ex. `/images/yassa.jpg`. */
  readonly image?: string;
  readonly imageAlt?: string;
  readonly indexable?: boolean;
  /** Code HTTP en SSR : 404 (introuvable), 503 (back en panne). */
  readonly statut?: number;
  readonly jsonLd?: readonly NoeudJsonLd[];
}
```

```ts
// core/seo/seo.config.ts
export const SITE = {
  nom: 'Nom du site',
  langue: 'fr',
  locale: 'fr_SN',
  image: '/og-image.jpg',
  imageAlt: 'Nom du site',
} as const;
```

```ts
// core/seo/seo.strategy.ts
import { Service, inject, isDevMode } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Seo } from './seo.model';
import { SeoService } from './seo.service';

/** Appelée par le routeur à la fin de chaque navigation, côté serveur comme côté navigateur. */
@Service()
export class SeoStrategy extends TitleStrategy {
  readonly #seo = inject(SeoService);

  override updateTitle(etat: RouterStateSnapshot): void {
    const seo = this.#seoDeLaPage(etat.root);
    if (!seo) {
      if (isDevMode()) {
        throw new Error(`Route sans données « seo » : ${etat.url}`);
      }
      return;
    }
    this.#seo.appliquer(seo, etat.url.split(/[?#]/)[0]);
  }

  #seoDeLaPage(racine: ActivatedRouteSnapshot): Seo | undefined {
    let route = racine;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route.data['seo'] as Seo | undefined;
  }
}
```

```ts
// core/seo/seo.service.ts
import { DOCUMENT, RESPONSE_INIT, Service, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '@env/environment';
import { urlAbsolue } from './json-ld';
import { SITE } from './seo.config';
import { NoeudJsonLd, Seo } from './seo.model';

const ID_JSON_LD = 'donnees-structurees';
const ROBOTS_INDEXABLE = 'index, follow, max-image-preview:large';
const ROBOTS_NON_INDEXABLE = 'noindex, follow';

@Service()
export class SeoService {
  readonly #document = inject(DOCUMENT);
  readonly #titre = inject(Title);
  readonly #meta = inject(Meta);
  readonly #reponse = inject(RESPONSE_INIT, { optional: true });

  appliquer(seo: Seo, chemin: string): void {
    const url = urlAbsolue(chemin);
    const indexable = environment.indexable && seo.indexable !== false;
    const titreComplet = seo.titre.includes(SITE.nom) ? seo.titre : `${seo.titre} | ${SITE.nom}`;

    this.#titre.setTitle(titreComplet);
    this.#nom('description', seo.description);
    this.#nom('robots', indexable ? ROBOTS_INDEXABLE : ROBOTS_NON_INDEXABLE);
    this.#nom('twitter:card', 'summary_large_image');
    this.#propriete('og:site_name', SITE.nom);
    this.#propriete('og:locale', SITE.locale);
    this.#propriete('og:type', seo.type ?? 'website');
    this.#propriete('og:title', seo.titre);
    this.#propriete('og:description', seo.description);
    this.#propriete('og:url', url);
    this.#propriete('og:image', urlAbsolue(seo.image ?? SITE.image));
    this.#propriete('og:image:alt', seo.imageAlt ?? SITE.imageAlt);
    this.#canonical(indexable ? url : null);
    this.#jsonLd(seo.jsonLd ?? []);

    if (this.#reponse && seo.statut) {
      this.#reponse.status = seo.statut;
    }
  }

  #nom(name: string, content: string): void {
    this.#meta.updateTag({ name, content });
  }

  #propriete(property: string, content: string): void {
    this.#meta.updateTag({ property, content });
  }

  #canonical(url: string | null): void {
    const existant = this.#document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      existant?.remove();
      return;
    }
    const lien = existant ?? this.#document.createElement('link');
    lien.setAttribute('rel', 'canonical');
    lien.setAttribute('href', url);
    if (!existant) {
      this.#document.head.appendChild(lien);
    }
  }

  #jsonLd(noeuds: readonly NoeudJsonLd[]): void {
    this.#document.getElementById(ID_JSON_LD)?.remove();
    if (noeuds.length === 0) {
      return;
    }
    const script = this.#document.createElement('script');
    script.id = ID_JSON_LD;
    script.type = 'application/ld+json';
    // `<` échappé : une donnée contenant « </script> » ne peut pas sortir de la balise (XSS).
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': noeuds }).replaceAll('<', String.raw`\u003c`);
    this.#document.head.appendChild(script);
  }
}
```

```ts
// core/seo/json-ld.ts
import { environment } from '@env/environment';
import { SITE } from './seo.config';
import { NoeudJsonLd } from './seo.model';

const ID_ORGANISATION = `${environment.siteUrl}/#organisation`;

export const urlAbsolue = (chemin: string): string => new URL(chemin, environment.siteUrl).href;

/** Répété en entier sur chaque page : un robot peut n’en lire qu’une. */
const EDITEUR: NoeudJsonLd = { '@type': 'Organization', '@id': ID_ORGANISATION, name: SITE.nom, url: urlAbsolue('/') };

/** À poser sur l'accueil. `complement` : adresse, téléphone, horaires, `sameAs`… (données réelles uniquement). */
export const organisation = (type: string, complement: NoeudJsonLd = {}): NoeudJsonLd => ({
  '@type': type,
  '@id': ID_ORGANISATION,
  name: SITE.nom,
  url: urlAbsolue('/'),
  ...complement,
});

export const siteWeb = (): NoeudJsonLd => ({
  '@type': 'WebSite',
  '@id': `${environment.siteUrl}/#site`,
  name: SITE.nom,
  url: urlAbsolue('/'),
  inLanguage: SITE.langue,
  publisher: EDITEUR,
});

export interface Etape {
  readonly nom: string;
  readonly chemin: string;
}

export const filAriane = (etapes: readonly Etape[]): NoeudJsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: etapes.map((etape, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: etape.nom,
    item: urlAbsolue(etape.chemin),
  })),
});

export interface DonneesArticle {
  readonly titre: string;
  readonly chemin: string;
  readonly image: string;
  readonly auteur: { readonly nom: string; readonly chemin: string };
  /** Dates ISO 8601 avec fuseau, ex. `2026-12-22T09:00:00+00:00`. */
  readonly publieLe: string;
  readonly modifieLe: string;
}

export const article = (donnees: DonneesArticle): NoeudJsonLd => ({
  '@type': 'Article',
  headline: donnees.titre,
  mainEntityOfPage: urlAbsolue(donnees.chemin),
  image: urlAbsolue(donnees.image),
  author: { '@type': 'Person', name: donnees.auteur.nom, url: urlAbsolue(donnees.auteur.chemin) },
  publisher: EDITEUR,
  datePublished: donnees.publieLe,
  dateModified: donnees.modifieLe,
  inLanguage: SITE.langue,
});
```

## 8.3 Dans les routes

Chaque route feuille a son `seo`. Une route oubliée lève une erreur en développement ; le build, lui, **passe quand même** : c'est `verifier-seo.mjs` qui l'arrête (description et canonical absentes).

```ts
// page fixe
data: { seo: { titre: 'Contact', description: '…', jsonLd: [filAriane([…])] } satisfies Seo },
// page dynamique : resolver, jamais un appel à SeoService dans le composant (la stratégie passe après lui et l'écraserait)
resolve: { seo: seoArticleResolver },
```

```ts
// core/seo/seo.constantes.ts
export const SEO_INTROUVABLE: Seo = { titre: 'Page introuvable', description: 'Cette page n’existe pas ou a été déplacée.', indexable: false, statut: 404 };
export const SEO_INDISPONIBLE: Seo = { titre: 'Service momentanément indisponible', description: 'Réessayez dans quelques minutes.', indexable: false, statut: 503 };
```

- Le resolver renvoie `SEO_INTROUVABLE` (`indexable: false`, `statut: 404`) si l'élément n'existe pas, et la page affiche l'état introuvable.
- **Panne du back ≠ 404.** Un resolver qui lève une erreur en SSR finit en 404 (vérifié avec le serveur Express généré par la CLI), et la page risque la désindexation. Le resolver attrape donc l'erreur : 404 du back → `SEO_INTROUVABLE`, tout le reste (5xx, timeout, réseau) → `SEO_INDISPONIBLE`, avec l'état d'erreur et « Réessayer » à l'écran. Au build (prerender), laisser au contraire échouer `getPrerenderParams` plutôt que publier un site incomplet.
- `path: '404'` et `path: '**'` utilisent tous deux `NotFoundComponent` avec `SEO_INTROUVABLE`. La route `404` prerendue devient `404.html` grâce au script.
- `index.html` : `lang="fr"`, favicon, `theme-color`. Pas de `description`, `canonical` ni `og:` statiques en double quand le site est prerendu ou en SSR ; en SPA pure, garder les balises de partage par défaut.
- Back-office : `indexable: false` et en-tête `X-Robots-Tag: noindex` chez l'hébergeur.

## 8.4 Sitemap et robots

Copier `scripts/generer-indexation.mjs`, `verifier-seo.mjs` et `pages-html.mjs` du skill dans `scripts/` du projet, puis :

```json
"build:prod": "ng build && node scripts/generer-indexation.mjs dist/<projet>/browser https://domaine.sn && node scripts/verifier-seo.mjs dist/<projet>/browser"
```

En préproduction (`indexable: false`), garder `ng build` seul : le contrôle échoue exprès quand aucune page n'est indexable.

Le sitemap ne contient que les pages prerendues et indexables. Pages en SSR : sitemap fourni par le back (à demander, hors du front) et déclaré dans `robots.txt`. Ne pas garder en plus un `public/robots.txt` ou `public/sitemap.xml` écrit à la main.

## 14. Déploiement

- **SPA pure sur Netlify** : `public/_redirects` avec `/*  /index.html  200`.
- **Site prerendu (`static`)** : **pas** de cette règle, qui ferait répondre 200 à toute URL inconnue (« soft 404 ») ; `404.html` prend le relais. S'il reste des routes `Client`, ne rediriger qu'elles : `/compte/*  /index.csr.html  200`.
- **SSR** : adaptateur de l'hébergeur, pas de `_redirects` SPA, `allowedHosts` renseigné.
- Une seule adresse : `http`, `www` (ou l'inverse) et barre finale redirigés en 301 vers la forme de la canonical. Ouvrir une page profonde déployée et vérifier que l'URL finale est exactement sa canonical.
- **Préproduction** : `indexable: false`, et si possible un mot de passe. Pas de `Disallow: /` en plus du `noindex` : un robot bloqué ne lit pas le `noindex`.
- En-têtes de sécurité et de cache côté hébergeur (`_headers` sur Netlify) : cache long pour les fichiers hachés, pas de cache pour le HTML.
- Variables d'environnement de prod définies sur l'hébergeur, jamais commitées.
