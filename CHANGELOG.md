# Changelog

## 1.20.0 — 2026-12-29

### `git-sidy`

- **Une issue GitHub par tâche** (§8) : reprise si elle existe, sinon créée avec `templates/issue_template.md`, une case par réalisation, cochée dès que c'est commité et vérifié. La PR la relie (`Closes #n`) et elle est fermée après la fusion par Sidy.
- Un problème trouvé hors de la tâche a sa propre issue. Rien de sensible dans une issue, et pas de faille de sécurité dans celles d'un dépôt public.
- **Aucune branche supprimée**, locale ou distante, même fusionnée. Le hook `guard-git.mjs` le refuse, même avec la dérogation `SIDY_GIT_ALLOW_PROTECTED`.

## `sidy-video` 1.0.0 — 2026-12-22

- **Nouveau plugin `sidy-video`** avec le skill `montage-video-sidy` : préparation et montage des vidéos tech verticales de la chaîne `sidymohamed_12`.
- **Préparation** : `scripts/dossier.py` contrôle un `dossier.json` (durées, écarts entre gestes, part de face, transitions, sons) et en tire la fiche de tournage `.html`, les prises, les raccords et la liste des sons à donner.
- **Montage** : base Remotion prête à copier, contrôle de `timeline.ts`, préparation des prises et des voix, détourage (Mac), transcription, mastering à −14 LUFS et vérification de l'export.
- Transitions choisies vidéo par vidéo ; entrées et sorties filmées en option.
- Test `scripts/montage-video.test.mjs`, lancé par la CI.
- `sidy-dev` et `sidy-office` : inchangés.


## 1.19.0 — 2026-12-22

- Cible **non limitée à localhost** : staging, preprod, IP interne, domaine custom — tout `http`/`https` via `--origine` (déjà le cas dans le code ; doc clarifiée).

### `pentest-sidy` / `pentest-actif` — mode interne

- **Barrière `--autorise oui` retirée** : `--origine` reste obligatoire (cible uniquement ce lien). `--autorise oui` est optionnel et seulement tracé.
- **Volume de charge entièrement personnalisable** : `--concurrent`, `--duree`, `--total` (ou `CHARGE_CONCURRENT`, `CHARGE_DUREE`, `CHARGE_TOTAL`). Garde-fous absolus via `CHARGE_MAX_*` (défaut 500 / 600 s / 100 000).
- **Outil externe k6** : `--outil k6` si k6 est installé dans le PATH ; sinon moteur natif.
- Docs, skill, agent et tests alignés.


## 1.18.0 — 2026-12-22

### `pentest-sidy` / `pentest-actif`

- **Charge contrôlée (stress)** : script `scripts/charge-controlee.mjs` pour mesurer RPS, latences (p50/p95/p99) et taux d'erreur sur une route de lecture.
- Même barrière d'autorisation que le test d'intrusion : `--autorise oui` + `--origine` (lien donné par Sidy). Sans le oui, aucune requête.
- Plafonds durs non contournables : concurrent ≤ 50, durée ≤ 60 s, total ≤ 500. Méthodes limitées à GET / HEAD / OPTIONS.
- Référence `references/charge.md`, mise à jour de `references/autorisation.md`, section dédiée dans le skill et l'agent `pentest-actif`.
- Livrables dans `pentest-work/charge/resume.md` et `resume.json`.


Historique des mises à jour de `sidy-dev` et `sidy-office`, de la plus récente à la plus ancienne. Le guide d'installation et d'utilisation est dans le [README](README.md).

> **Mise à jour (2026-12-22, `sidy-dev` v1.17.0)** — plus de mandat. `pentest-actif` part quand Sidy dit oui et donne le lien : `--origine <lien> --autorise oui`. Le chemin du lien est ignoré, seule l'origine est testée. `templates/mandat.md` est retiré.

> **Mise à jour (2026-12-22, `sidy-dev` v1.17.0)** — tests d'intrusion **autorisés seulement** : `pentest-sidy` gagne `templates/mandat.md`, `references/autorisation.md` et trois scripts (`preparer-session.mjs`, `controles-passifs.mjs`, `matrice-acces.mjs`). Sans mandat valide (origines explicites, fenêtre, phrase « Je confirme », interdits écrits), aucune requête ne part. Les scripts font des lectures unitaires : en-têtes, Actuator (le heapdump n'est jamais téléchargé), OpenAPI, erreur verbeuse, CORS, et une matrice d'accès `GET`/`HEAD` entre deux jetons de test. `pentest-actif` doit passer par ce mandat.

> **Mise à jour (2026-12-01, `sidy-dev` v1.16.0)** — **OWASP Top 10 2025** intégré : `spring-boot-sidy/references/securite.md` gagne la section 10 (tableau « ce que le projet fait » pour A01 à A10), `SKILL.md` §10 liste les dix pages officielles, `pentest-sidy` dit ce que le test dynamique couvre par catégorie (A03 et A09 « non couvertes » sans accès aux dépendances ni aux logs) et `security-reviewer` classe chaque constat par catégorie. **Sonar** : les issues fréquentes (`containsEntry`, `@ApiResponses` S1710, `Month.X`, lambda à une seule invocation, `eq(...)` inutile, import statique, `throws Exception` inutile) entrent dans `spring-boot-sidy` et `references/sonar.md` ; `api-docs.md` répète désormais `@ApiResponse` sans le conteneur `@ApiResponses`. **Angular** : `angular-sidy` ajoute TypeScript strict, `model()`, `host` à la place de `@HostBinding` et `@HostListener`, pas de `mutate` ni de `CommonModule`, pipe `async`, `NgOptimizedImage` hors base64, AXE et WCAG AA, et **Signal Forms par défaut** sur un nouveau projet (Reactive Forms seulement si le projet les utilise déjà). **Git** : `git-sidy` précise qu'une branche peut contenir plusieurs commits (la règle « un seul commit » n'existe pas) et interdit les lignes `Co-Authored-By` et `Claude-Session` ; le hook `guard-git.mjs` les refuse dans `git commit`, même avec la dérogation `SIDY_GIT_ALLOW_PROTECTED`.

> **Mise à jour (2026-11-25, `sidy-dev` v1.15.0)** — base de données consolidée à partir de 6 cours (index, migrations, versionnement du schéma, N+1, soft delete). `spring-boot-sidy` gagne 4 fiches chargées à la demande, sans alourdir le noyau : `references/index-postgresql.md` (règle d'or « la fonction du côté de la valeur », `LIKE` et `pg_trgm`, composite, partiel, couvrant, keyset, `CONCURRENTLY` et index invalide, `EXPLAIN`, test d'index), `references/migrations-flyway.md` (en avant seulement, expand / contract, grosses tables : backfill par lots, `NOT VALID`, `lock_timeout`, échec d'une migration non transactionnelle, `repair`, baseline, versionnement application ↔ schéma, dérive, tests de migration en CI), `references/jpa-n-plus-1.md` (`LAZY` explicite, jamais `EAGER`, pagination d'une collection en deux requêtes, `default_batch_fetch_size`, test de comptage de requêtes) et `references/soft-delete.md` (`deleted_at`, `@SQLDelete` + `@SQLRestriction`, unique partiel, purge ShedLock, droit à l'effacement). `SKILL.md` : règles 33 à 35, question de démarrage sur la suppression des données, `§9` allégé (le détail de l'indexation passe dans la fiche). La checklist de livraison, `infra.md` (profils `dev` et `test`) et `setup-projet.md` suivent. `backend-dev`, `reviewer`, `architecte` et `security-reviewer` lisent les nouvelles fiches selon la tâche. Là où un cours contredisait tes règles, tes règles priment : pas de `@Table(indexes = …)`, `ddl-auto: validate` partout et pas de H2, nommage `uk_` (pas `ux_`), `Clock` plutôt que `Instant.now()`, job de purge sans logique, `/actuator/flyway` non exposé. Les options `SchemaVersionGuard`, test de version attendue, `datasource-proxy` et numérotation par horodatage sont documentées « si nécessaire et concret » (séquentiel privilégié) ; `architecte` étudie chaque décision de données au cas par cas et la consigne dans un ADR.

> **Mise à jour (2026-11-25, `sidy-dev` v1.14.0)** — nouveau `angular-sidy/references/mise-en-ligne.md` pour les sites publics, limité à ce que le front fait ou contrôle : aucun contenu mixte (HTTPS), aucune clé secrète dans le front (les `NG_APP_*` sont publiques), image de partage 1200 × 630 et balises, contrôle des liens, page de CGU (questions d'abord, rien d'inventé), anti-spam côté front (champ piège, réponse `429`, captcha si besoin), sitemap, `robots.txt` et `noindex` hors production. `frontend-dev` passe cette liste avant livraison. Cette mise à jour s'appuie sur la v1.13.0 (PR #50).

> **Mise à jour (2026-11-25, `sidy-dev` v1.13.0)** — `angular-sidy` passe de 18 à 14 Ko au chargement : `§0 Setup d'un nouveau projet`, les uploads et le stockage navigateur (`§3`), le SEO (`§8`) et le déploiement (`§14`) vont, sans modification, dans `references/` (`setup-projet.md`, `http-stockage.md`, `seo-deploiement.md`), avec un tableau « quoi lire, et quand » et la règle « jamais `localStorage` » gardée dans le noyau. Nouveau `references/accessibilite-performance.md` (WCAG 2.2 AA, bundle, `@defer`, images, polices, erreurs globales). **Cible Angular 22** (sorti le 3 juin 2026) : `OnPush` et zoneless par défaut, `@Service()`, `injectAsync()`, `httpResource()` / `resource()` stables, hydratation incrémentale par défaut, `withFetch()` déprécié (upload avec progression : `withXhr()`), Angular Aria utilisable ; les projets en 21 gardent les règles 21 ; nouveau `references/migration-22.md`, utilisé seulement sur demande ; Reactive Forms reste le défaut, Signal Forms est une question pour un nouveau projet ; pas de test sans demande. Corrections : `§11` ne demande plus de charger `design-sidy` avant toute page (la maquette de `designer` fait foi) ; la progression d'upload ne fonctionne pas avec le backend Fetch (signalé). `frontend-dev` : lit les `references/` à la demande, description plus courte, contrôles d'accessibilité et de bundle, rapport en tableau « contrôle · résultat · preuve », arrêt si un upload avec progression est demandé sous `withFetch()`.

> **Mise à jour (2026-11-25, `sidy-dev` v1.12.0)** — moins de tokens au démarrage des agents : `frontend-dev` ne précharge plus `design-sidy` (il intègre la maquette de `designer` et lit `design-sidy` à la demande) ; `spring-boot-sidy` déplace, sans modification, `§0 Setup d'un nouveau projet` et la checklist de `§14` dans `references/setup-projet.md` et `references/livraison.md` ; `git-sidy` déplace ses exemples, le repli API et le détail des garde-fous dans `references/garde-fous-et-exemples.md`. Aucun changement de modèle.

> **Mise à jour (2026-11-25, `sidy-dev` v1.11.1)** — `documentaliste`, `architecte`, `security-reviewer` et `security-fixer` ne préchargent plus `spring-boot-sidy` et `angular-sidy` en entier : ils trouvent le dossier du skill et lisent seulement les sections et fichiers `references/` utiles. `backend-dev` et `reviewer` renvoient vers les nouveaux fichiers `references/`.

> **Mise à jour (2026-11-25, `sidy-dev` v1.11.0)** — skills allégés : `spring-boot-sidy`, `design-sidy` et `angular-sidy` gardent un noyau court et déplacent, sans modification, leurs sections les plus lourdes dans `references/` (`architecture.md`, `builder-patterns.md`, `tests.md` ; `motion.md`, `ressources.md` ; `etats-donnees.md`, `pages-cookies.md`). La numérotation des § est conservée et chaque section garde un renvoi.

> **Mise à jour (2026-11-25, `sidy-dev` v1.10.1)** — chaque agent fixe son modèle (`model:`, `effort:`) au lieu d'hériter de ceux de ta session : `claude-sonnet-5-5` pour la plupart, `claude-opus-5-5` pour `architecte`, `claude-haiku-5-5` pour `documentaliste`, tous avec `effort: medium`. Pour ménager un forfait Pro, et parce qu'une session ouverte sur un modèle plus cher ne se répercute plus sur les agents. Voir « Choisir le modèle d'un agent ».

>

> **Mise à jour (2026-11-25, `sidy-office` v1.14.0)** — `documentaliste` (jaune, afro, lunettes) et `security-fixer` (rouge, crâne rasé, casque) ont leur personnage dans l'exemple `sidy-office.json`.

>

> **Mise à jour (2026-11-25, `sidy-dev` v1.10.0)** — nouvel agent **`documentaliste`** : après chaque fin de développement, il repère ce qu'il faut documenter ou modifier (README, `docs/http`, flows et diagrammes tels que construits), signale les écarts avec les ADR à `architecte` et ne touche jamais au code.

>

> **Mise à jour (2026-11-25, `sidy-office` v1.13.0)** — `architecte` a son personnage dans l'exemple `sidy-office.json` (bleu, cheveux longs) et passe en tête de l'ordre de l'équipe. Il apparaissait déjà seul, avec un look généré ; copie l'exemple dans `~/.claude/` pour lui donner celui-ci.

>

> **Mise à jour (2026-11-25, `sidy-dev` v1.9.0)** — nouvel agent **`architecte`** : il conçoit avant le code (plan dans `docs/plans/`, ADR dans `docs/adr/`, choix technologiques vérifiés sur le web, system design et flows en Mermaid dans `docs/diagrams/` et `docs/flows/`) et arbitre en cours de chaîne quand un agent s'arrête ou qu'une revue bloque. Il ne touche jamais au code.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.12.0)** — on peut jouer seul à la console et à la balle (jongles), plus de balle parasite à la console, et des longueurs dans la piscine.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.11.0)** — les zones d'abord : les agents libres sont presque toujours dans une zone, et d'abord dans les vides. Nouvelle zone jeu de balle, gaming à deux à la manette devant la télé, nage dans la piscine, sieste bien visible.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.10.0)** — ton portrait encadré au mur de la salle de travail, avec la photo de ton choix (réglage `portrait`).

>

> **Mise à jour (2026-11-24, `sidy-office` v1.9.0)** — quand Claude confie une mission à un agent, ils se retrouvent quelques secondes dans la salle de réunion avant de rejoindre leurs postes.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.8.0)** — une salle de réunion vitrée dans la salle de travail, un espace gaming dans la détente et un mur de tableaux au fond de la détente.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.7.0)** — les agents se détendent pour de vrai : chaque activité et chaque pause dure de 2 à 5 minutes, et ils marchent beaucoup moins. D'une zone à l'autre, ils ne ressortent plus par le passage. Sur grand écran, la salle de travail gagne des rangées de postes au lieu de laisser un vide en bas.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.6.1)** — le bureau ne déborde plus de la page (tablette, téléphone, écran de 1024 px) et remplit l'écran sur les grands écrans au lieu de laisser des espaces blancs.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.6.0)** — les agents au repos vivent maintenant tous dans l'espace détente (seul le café se prend dans le coin pause), et sur un grand écran la détente se place à droite du travail au lieu de dessous, pour remplir la largeur.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.5.0)** — dans l'activité et dans le panneau de l'équipe, une commande trop longue reste coupée mais s'affiche en entier au survol, et un clic (ou Entrée) la déploie. Le texte complet est limité à 2 000 caractères et ne contient jamais le contenu d'un fichier.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.4.0)** — quatre nouvelles zones dans l'espace détente : discussion de groupe, dortoir, salle de sport et piscine. Réglage `zones` pour choisir lesquelles garder.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.3.0)** — le bureau a maintenant un espace travail et un espace détente, séparés par un passage. Premières zones : la télé et le tennis de table. Les agents au repos y vont après un moment, puis rentrent. Réglage `zones` dans `sidy-office.json` (`[]` pour ne garder que le travail). Voir le README de `sidy-office`.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.2.1)** — après une mise à jour du plugin, le démarrage remplace maintenant l'ancien serveur du bureau au lieu de le laisser servir l'ancienne version (c'est pour ça que les agents ne bougeaient pas). Voir « Après une mise à jour » dans le README de `sidy-office`.

>

> **Mise à jour (2026-11-24, `sidy-office` v1.2.0)** — réglage `repos` pour couper les activités au repos (partout ou pour un seul agent), nouveaux réglages de style (`coupe`, `pantalon`, `rayures`), et la page signale les réglages invalides.

>

> **Mise à jour (2026-11-24)** — `sidy-office` v1.1.0 : quand personne ne travaille, les agents circulent dans le bureau, prennent un café, discutent à deux ou jouent à la balle.

>

> **Mise à jour (2026-11-24, v1.8.1)** — **README détaillé par projet** : `backend-dev` et `frontend-dev` créent ou mettent à jour un `README.md` qui décrit le projet, front et back, d'après le modèle `spring-boot-sidy/templates/README.projet.md`. Case dédiée dans le modèle de PR et les checklists.

>

> **Mise à jour (2026-11-24, v1.8.0)** — **garde-fou Git** : un hook du plugin refuse push, merge, commit, rebase et reset sur `main` ou `prod`, les force-push, `--no-verify` et `gh pr merge` (Node 20 ou plus requis ; dérogation par `SIDY_GIT_ALLOW_PROTECTED=1` dans ton environnement). Gabarit CI `conventions.yml` pour contrôler branches, cibles et commits des PR. Protège aussi `main` et `prod` sur GitHub : le hook ne remplace pas la règle de branche.

>

> **Mise à jour (2026-11-24, v1.7.0)** — nouveau skill **`git-sidy`** : une branche par tâche (`feat/`, `fix/`, `hot-fix/`, `core/`…), commits qui disent la réalisation et la feature, PR vers `dev` ou `preprod` assignée à Sidy et qui le mentionne. Les agents `backend-dev`, `frontend-dev`, `designer` et `security-fixer` commitent et poussent **leur branche** (plus de « ne pas commiter ») ; ils ne touchent jamais à `main` ni `prod`.

>

> **Mise à jour (2026-11-23, v1.6.1)** — nouvel agent **`security-fixer`** (v1.5.0) : il ferme un constat de sécurité confirmé, un fichier par passage, avec son test ; `security-reviewer` et `pentest-actif` renforcés. Gestion **Kubernetes** (v1.6.0) : Actuator `liveness` / `readiness`, Job Flyway avant le roll, manifestes dans `templates/k8s/`. v1.6.1 : corrections de ces manifestes (Job appliqué à part, identifiants Flyway réservés au Job, volume de logs) et documentation à jour.

> **Mise à jour (2026-11-23)** — nouvel agent **`designer`** : il conçoit le design (concepts, `DESIGN.md`, tableau de motion, maquette HTML/CSS) et le fait valider avant que `frontend-dev` l'intègre. Nouveau skill **`design-sidy`** (design front toutes stacks : maquette d'abord, motion GSAP / Three.js, ressources gratuites) ; `angular-sidy` §11 et l'agent `frontend-dev` s'appuient dessus.

> **Mise à jour (2026-11-22)** — `pentest-sidy` v2 (recon par code, matrice d'authz, budget 80 req, sinks Spring) ; agent `pentest-actif` aligné ; **pont `security-reviewer` → `pentest-actif` appliqué** (hypothèses dans le rapport + SCA lecture seule) ; `spring-boot-sidy` cible Boot **4.2.0** / Java **25** / Jackson **3**, CSRF `spa()` Security 7, starter Flyway + verrous PostgreSQL, ShedLock 7.11 avec `GRANT` via placeholder, headers `server.request.header.forwarded`, versions springdoc 3.2.1 / Bucket4j 8.23 / MapStruct 1.6.3 / Lombok 1.18.48.
