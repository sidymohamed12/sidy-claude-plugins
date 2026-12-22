# Visibilité : SEO, AEO, GEO et agents IA

Stratégie, contenu et contrôle, valables pour toute stack (Angular ou HTML/CSS/JS). Le code Angular est dans `seo-deploiement.md`. À lire pour créer ou améliorer une page publique ; inutile pour un back-office (`noindex` global et c'est tout).

Règles vérifiées en décembre 2026. Ce domaine bouge vite : avant d'affirmer qu'un robot, un type de données structurées ou un rapport existe encore, revérifier dans la documentation officielle (liens en fin de fichier).

## 1. Les sigles, et ce qu'on en fait

| Sigle | But | Ce que le front apporte |
|---|---|---|
| **SEO** | être indexé et classé | HTML rendu côté serveur, balises, maillage, vitesse |
| **AEO** (answer engine) | être **la** réponse directe : extrait optimisé, « Autres questions », assistants vocaux | question en titre, réponse courte juste dessous (§4) |
| **GEO** (generative engine), aussi nommé **LLMO, AIO, AI SEO** | être cité par ChatGPT, Claude, Perplexity, Gemini, Copilot, AI Overviews | robots de recherche autorisés, contenu original, entité claire (§5) |
| **SEO local** | sortir sur « près de moi », Maps | page par lieu réel, NAP identique partout, `LocalBusiness` (§6) |
| **SXO** (search experience) | que le visiteur venu de la recherche aboutisse | promesse du titre tenue dès le premier écran, action visible, Core Web Vitals |
| **Agents IA** (AAO, « agentic ») | qu'un agent puisse agir sur le site à la place de l'utilisateur | HTML sémantique, arbre d'accessibilité, WebMCP éventuel (§7) |
| **SEO social** | un partage qui donne envie | Open Graph (`mise-en-ligne.md` §3) |

Tout repose sur le SEO : Google dit que ses réponses IA utilisent les mêmes systèmes d'indexation et de classement. Une seule page bien faite sert tous ces buts ; ne jamais créer une version « pour les IA ». L'ASO (magasins d'applications) est hors périmètre.

**Ne jamais promettre** une position, une citation ou un délai : le front rend la page éligible, il ne décide pas.

## 2. Avant de coder : questions et plan de pages

À demander en un bloc, en sautant ce qui est connu :

1. À qui s'adresse le site, dans quels pays et quelles langues ?
2. Quelles questions les clients posent-ils vraiment (WhatsApp, téléphone, boutique) ? C'est la meilleure source de sujets.
3. Quelles preuves réelles existent : photos, réalisations, chiffres, avis, diplômes, auteur identifiable ?
4. Y a-t-il une adresse, des horaires, une zone desservie, une fiche Google Business Profile ?
5. Les robots d'**entraînement** des IA sont-ils acceptés ? (§5 ; accepté par défaut)

Puis proposer, **à faire valider avant la maquette**, un plan : une ligne par page avec l'intention de recherche, la question principale, le `title`, la `description`, le `h1`, le type JSON-LD et les liens internes. Une intention = une page : deux pages sur la même intention se concurrencent. Pas de pages quasi identiques déclinées par ville ou par mot-clé (politique anti-spam de Google).

## 3. SEO : le socle de chaque page publique

- **Le contenu est dans le HTML reçu**, sans JavaScript : prerender par défaut, SSR si la page change souvent. Google exécute le JavaScript, mais ne pas compter dessus pour les autres robots. Aucun texte important seulement dans une image, une vidéo, un canvas ou une animation.
- `title` unique, sujet en premier, environ 50 à 60 caractères ; `description` unique, environ 120 à 155, qui donne envie de cliquer. Repères d'affichage, pas des règles de classement.
- Un seul `h1`, titres sans saut de niveau, `lang` correct, URL courtes en minuscules avec tirets, sans accents.
- `canonical` absolue vers l'URL finale (celle qui répond 200 sans redirection, barre finale comprise). `hreflang` réciproque seulement si le site existe vraiment en plusieurs langues.
- Vrais liens `<a href>` au texte explicite ; toute page à 3 clics au plus de l'accueil, et liée depuis au moins une autre page. Fil d'Ariane dès le deuxième niveau.
- Images : nom de fichier et `alt` descriptifs, dimensions fixées, jamais de `loading="lazy"` sur l'image LCP.
- Filtres, tri, recherche interne, panier, compte : `noindex` ou canonical vers la page de base. URL supprimée : 301 vers l'équivalent, sinon 404 ou 410. Jamais de page « introuvable » en 200.
- Core Web Vitals, au 75e centile des visites réelles : **LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1**.
- Le motion design ne cache pas le contenu : le texte est dans le HTML et lisible si le JavaScript échoue.

## 4. AEO : répondre directement

- Sous un titre formulé comme la question du client, **répondre tout de suite en une à trois phrases**, compréhensibles hors contexte (nommer le sujet, pas « il » ou « cela »), puis développer.
- Format selon la question : définition → un paragraphe ; étapes → `<ol>` ; comparaison ou tarifs → vrai `<table>` avec en-têtes ; critères → `<ul>`.
- Chiffres avec unité, devise (FCFA), date et lieu : « Livraison à Dakar : 1 500 FCFA, sous 24 h (tarif de décembre 2026) ».
- FAQ utile = vraies questions des clients, visibles dans le HTML (`<details>/<summary>` convient). Pas de FAQ de remplissage.
- Ces blocs restent courts : ils s'accordent avec la règle de `design-sidy` (images plutôt que murs de texte). Une page tout en images, sans phrases, ne peut pas être citée.

## 5. GEO : être compris et cité par les IA

**Contenu.** Ce qui compte est ce que les autres n'ont pas : expérience de terrain, prix réels, photos, mesures, cas concrets, avis d'un expert nommé. Un résumé générique n'a aucune raison d'être cité. Affirmations précises, source liée quand la donnée vient d'ailleurs, date de mise à jour visible et vraie. Les études se contredisent sur l'effet des statistiques et citations ajoutées : les mettre parce qu'elles servent le lecteur, jamais pour « gonfler » la page. Pour une page ignorée, la comparer à la page citée à sa place et corriger ce qui lui manque, plutôt que d'appliquer une recette.

**Entité.** Même nom, même description, mêmes coordonnées sur le site, Google Business Profile et les réseaux. Page « À propos » réelle (qui, où, depuis quand), auteur nommé avec sa page, `Organization` avec `sameAs` vers les profils officiels. Mentions sur des sites tiers : à obtenir honnêtement ; à signaler à Sidy, hors du front.

**Robots.** Deux familles à ne pas confondre :

| Rôle | Robots | Par défaut |
|---|---|---|
| Recherche et citation | `Googlebot`, `Bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Applebot` | **toujours autorisés** |
| Visite à la demande d'un utilisateur | `ChatGPT-User`, `Claude-User`, `Perplexity-User` | autorisés (`ChatGPT-User` et `Perplexity-User` peuvent ignorer robots.txt) |
| Entraînement de modèles | `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`… | choix du client ; les refuser n'enlève pas de Google Search ni de la recherche ChatGPT |

- `User-agent: *` + `Allow: /` suffit pour tout autoriser. Un robot qui a son propre groupe **ignore** le groupe `*`.
- `Google-Extended` limite aussi l'usage du contenu comme source dans l'application Gemini : le dire au client avant de refuser.
- robots.txt ne sert à rien si le pare-feu bloque : vérifier les réglages « bots IA » du CDN ou de l'hébergeur (Cloudflare, Netlify…).
- Pour rester citable, pas de `nosnippet` ni de `max-snippet` court. AI Overviews et AI Mode exigent une page indexée, éligible à un extrait, et le réglage IA générative actif dans la Search Console.

**`llms.txt` : pas par défaut.** Google Search ne l'utilise pas ; il n'aide ni ne nuit. Utile surtout pour une documentation technique ou une API. Sur demande seulement, sans promettre d'effet.

**Autres mythes à ne pas vendre** : balisage spécial IA, découpage du texte en « chunks », réécriture pour robots, texte caché, fausses mentions, date de mise à jour changée sans changement réel.

## 6. Données structurées (JSON-LD) et local

Elles décrivent ce qui est **visible sur la page**, jamais plus. Elles ne sont pas nécessaires aux réponses IA de Google ; elles servent aux résultats enrichis et à lever les ambiguïtés.

| Page | Types |
|---|---|
| Accueil | `Organization` ou le `LocalBusiness` le plus précis (`Restaurant`, `Store`, `BeautySalon`…) + `WebSite` |
| Toute page profonde | `BreadcrumbList` |
| Produit | `Product` + `Offer` (`priceCurrency: "XOF"`, disponibilité réelle) ; `AggregateRating` seulement avec de vrais avis affichés |
| Article, guide | `Article` / `BlogPosting` avec auteur, `datePublished`, `dateModified` |
| Autres | `Event`, `Recipe`, `VideoObject`, `JobPosting`, `ProfilePage` selon le contenu |

- **Ne plus compter sur `FAQPage` ni `HowTo`** : Google n'affiche plus leurs résultats enrichis (FAQ depuis le 7 mai 2026, HowTo depuis 2023). Le balisage FAQ reste valide mais n'est pas à ajouter par réflexe ; c'est la FAQ visible qui compte.
- **(interdit)** faux avis, fausses notes, adresse ou prix inventés. Donnée manquante → `[À COMPLÉTER : …]` signalée à Sidy, et champ absent du JSON-LD.
- Local : nom, adresse et téléphone (`+221…`) identiques partout et en texte, horaires, zone desservie, itinéraire, une page par établissement réel. La fiche Google Business Profile est à créer par le client : le lui rappeler.

## 7. Agents IA

Un agent lit le DOM, l'arbre d'accessibilité et parfois des captures : une page accessible est déjà largement prête. En plus des règles WCAG du skill :

- vrais `<button>`, `<a>`, `<form>` ; chaque champ avec `label`, `name`, `type` et `autocomplete` corrects ; noms accessibles qui disent l'action (« Ajouter le sérum au panier ») ;
- mise en page stable, pas de calque invisible au-dessus d'un bouton, aucune action possible uniquement au survol ou au glisser ;
- prix, stock, frais et conditions en texte avant la dernière étape ; résultat d'une action annoncé (`role="status"`) ;
- l'URL porte l'état utile (filtre, onglet, produit).

**WebMCP** (`provideExperimentalWebMcpTools`, `declareExperimentalWebMcpTool` dans `@angular/core` 22) expose des actions aux agents du navigateur. Expérimental dans Angular comme dans Chrome : seulement avec l'accord de Sidy, d'abord pour de la lecture (rechercher, filtrer). Achat, envoi ou suppression : confirmation de l'utilisateur dans l'interface, et le back revérifie tout.

## 8. Contrôle et mesure

Avant livraison, sur le dossier HTML construit (scripts de ce skill, sans dépendance, à copier dans `scripts/` du projet) :

```bash
node scripts/generer-indexation.mjs dist/<projet>/browser https://domaine.sn   # sitemap, robots, 404.html ; --refuser-entrainement au besoin
node scripts/verifier-seo.mjs dist/<projet>/browser                            # doit finir à 0 erreur
```

Après déploiement :

- `curl -s https://domaine.sn/page | grep -i "<h1"` : le contenu est là sans JavaScript ; `curl -sI https://domaine.sn/nimporte-quoi` répond **404** ; la canonical répond 200 sans redirection ;
- `curl -sI -A "OAI-SearchBot" https://domaine.sn/` : pas de 403 (contrôle indicatif, un pare-feu peut aussi filtrer par IP) ;
- Test des résultats enrichis de Google et validator.schema.org ; PageSpeed Insights en mobile.

Compte à créer par le client, à lister dans la livraison : **Google Search Console** (sitemap envoyé ; rapport IA générative) et **Bing Webmaster Tools** (rapport AI Performance : citations dans Copilot ; IndexNow, que Google n'utilise pas, pour signaler les pages modifiées). Suivre aussi les visites venant de `chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`. Test manuel mensuel : poser les 5 à 10 vraies questions du §2 aux assistants et noter qui est cité ; les réponses varient, regarder la tendance.

**Audit d'un site existant** : lancer `verifier-seo.mjs` puis rendre un tableau « constat, page, impact, correction » trié ainsi : 1. bloque l'indexation (noindex, robots, HTML vide, 404 en 200), 2. contenu ne répond pas à l'intention, 3. balises et données structurées, 4. finitions.

## Documentation officielle

- Google, IA générative : https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google, contrôles d'usage par l'IA : https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- Google, changements récents : https://developers.google.com/search/updates
- Robots : https://developers.openai.com/api/docs/bots · https://support.claude.com/en/articles/8896518 · https://docs.perplexity.ai/docs/resources/perplexity-crawlers.md
- Angular SSR : https://angular.dev/guide/ssr
