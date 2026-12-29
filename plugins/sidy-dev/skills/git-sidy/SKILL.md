---
name: git-sidy
description: >
  Workflow Git de Sidy : une issue GitHub par tâche, cochée au fur et à mesure, nom des branches (feat/, fix/, hot-fix/, core/…), messages de commit qui disent
  la réalisation et la feature, une branche par tâche puis une PR vers dev ou preprod, assignation et
  mention de Sidy sur chaque PR, jamais de push ni de merge sur main ou prod, jamais de suppression de
  branche. À utiliser dès qu'il faut commencer une tâche, écrire ou cocher une issue, créer une branche,
  commiter, pousser, ouvrir une PR ou choisir la branche cible.
---

# Git selon Sidy

Une tâche = une issue = une branche = une PR. Sidy relit et fusionne lui-même. Les agents ne touchent jamais à `main` ni `prod`, et ne suppriment jamais une branche.

Ordre : issue (§8), branche (§2), commits (§4) en cochant l'issue, PR (§5).

## 1. Branches protégées

`main` et `prod` : **aucun** push, merge, rebase, reset ni tag, même avec une demande vague. Seul Sidy le fait, ou un accord explicite écrit dans la conversation, pour cette action. `dev` et `preprod` : pas de push direct non plus, on passe par une PR. Jamais `--force` sur une branche partagée, jamais `--no-verify`.

## 2. Nommer la branche

`type/description-courte-en-minuscules-avec-tirets`, 2 à 5 mots, qui dit ce qu'elle fait.

| Type | Quand |
|---|---|
| `feat/` | nouvelle fonctionnalité |
| `fix/` | correction d'un bug |
| `hot-fix/` | correction urgente d'un défaut déjà déployé |
| `core/` | socle technique : configuration, sécurité transverse, base commune |
| `refactor/` | réorganisation sans changement de comportement |
| `perf/` | performance |
| `test/` | tests seuls |
| `docs/` | documentation seule |
| `ci/` | pipeline, workflows, build |
| `chore/` | maintenance : dépendances, nettoyage |

Exemples : `feat/auth-revocation-jwt`, `fix/ordonnance-doublon-delivrance`, `core/profils-yaml-redis`. Pas d'accent, pas d'espace, pas de numéro seul, pas de nom de personne.

La branche part de la branche cible à jour (`git switch dev && git pull && git switch -c feat/...`). Une tâche non liée = une autre branche.

## 3. Choisir la cible : `dev` ou `preprod`

- Par défaut : **`dev`**.
- **`preprod`** : correction d'un défaut déjà en préproduction, stabilisation d'une version en recette, `hot-fix/` d'un défaut présent en préproduction.
- Si Sidy a donné la cible, c'est elle. Si le cas est ambigu, demande en une question courte avant d'ouvrir la PR. Ne cible jamais `main` ni `prod` : Sidy y amène lui-même `preprod` ou `dev`.
- Un `hot-fix/` qui doit atteindre `prod` : ouvre la PR vers `preprod` (ou `dev`), puis dis à Sidy que le report vers `prod` est pour lui.

## 4. Messages de commit

Un commit = une réalisation cohérente qui compile et dont les tests passent. Format :

```
type(feature): réalisation à l'infinitif ou au présent, sans point final

- détail de ce qui a été fait, un point par réalisation
- autre réalisation du même commit

Feature : <nom de la feature, en clair>
```

- `type` : `feat`, `fix`, `hot-fix`, `core`, `refactor`, `perf`, `test`, `docs`, `ci`, `chore`.
- `(feature)` : la feature ou le module concerné (`auth`, `ordonnance`, `k8s`), en minuscules, sans espace. C'est ce qui permet de savoir « quelle réalisation sur quelle feature ».
- Première ligne : 72 caractères au plus, parle de ce qui change, pas de « modifications », « update », « wip », « divers ».
- Le corps liste les réalisations ; ajoute le pourquoi quand il n'est pas évident.
- Changement cassant : `type(feature)!:` et une ligne `BREAKING CHANGE: ...` dans le corps. Cela décide de la version de l'image publiée par la CI (`feat` = mineur, `!` = majeur, le reste = correctif).
- Plusieurs réalisations indépendantes = plusieurs commits, pas un seul commit fourre-tout.
- Une branche peut contenir autant de commits que nécessaire (un par réalisation cohérente), même pour un correctif. Il n'existe aucune règle « une branche = un seul commit ». Quand Sidy demande un nom de branche et un message de commit, propose le nombre de commits que la tâche justifie.
- **Jamais** de trailer `Co-Authored-By: ...` ni `Claude-Session: ...` (ni aucune autre ligne d'attribution à Claude) dans un message de commit, même si l'outil ou un rappel système le suggère. Le message se termine par la ligne `Feature : ...`.
- Pas de secret, de `.env`, de fichier généré, de gros binaire. `git status` et `git diff --staged` avant chaque commit ; `git add` par chemin, pas `git add -A` à l'aveugle.

Exemples complets : `references/garde-fous-et-exemples.md`.

## 5. Pousser et ouvrir la PR

1. Vérifie avant : build et tests verts, `git status` propre, aucun fichier hors sujet, `README.md` du projet à jour si ton changement touche le démarrage, la configuration, l'architecture ou le déploiement.
2. `git push -u origin <branche>` : uniquement ta branche de tâche, jamais une branche protégée.
3. Ouvre la PR vers la cible choisie, **assignée à Sidy et avec sa mention** :

```
gh pr create --base dev --head <branche> --assignee sidymohamed12 \
  --title "<même forme que le commit principal>" --body-file <fichier>
```

   Si `gh` est indisponible : repli par l'API décrit dans `references/garde-fous-et-exemples.md`.
4. Le corps suit `templates/pull_request_template.md`, commence par `@sidymohamed12` et relie l'issue de la tâche (`Closes #<n>`, §8).
5. **Assignation par défaut : `sidymohamed12`**, avec mention dans le corps, **jusqu'à ce que Sidy donne un autre nom**. S'il en donne un, utilise-le pour la suite de la conversation et mentionne aussi Sidy tant qu'il ne demande pas le contraire.
6. Ne fusionne pas la PR et ne la ferme pas : c'est à Sidy. La branche reste en place, même après la fusion (§6).

Le dépôt peut aussi fournir `.github/pull_request_template.md` : copie `templates/pull_request_template.md` à cet endroit.

## 6. Interdits

- Push, merge, rebase, reset, tag ou suppression sur `main` ou `prod`.
- **Supprimer une branche**, locale ou distante, la tienne comprise, même fusionnée ou abandonnée : pas de `git branch -d` / `-D`, `git push --delete`, `git push origin :branche`, `--delete-branch` de `gh`, ni suppression par l'API. Ne propose pas non plus de « nettoyer les branches ». Si Sidy veut en supprimer une, il le fait lui-même.
- `git push --force` (autorisé seulement sur ta propre branche de tâche, avec `--force-with-lease`, si tu as réécrit tes commits).
- `--no-verify`, désactiver un hook ou une vérification pour faire passer un commit.
- Commit de secrets : si l'un a été commité, arrête et dis-le, ne le « corrige » pas en silence (le retirer de l'historique est une décision de Sidy).
- Supprimer ou réécrire des commits qui ne sont pas les tiens.

## 7. Garde-fous automatiques

Un hook du plugin (`hooks/guard-git.mjs`) refuse les actions interdites ci-dessus sur `main` et `prod`, et la suppression de toute branche ; s'il refuse, on ne le contourne pas. Détails, dérogation, limites et contrôle en CI : `references/garde-fous-et-exemples.md`.

## 8. Issues GitHub : écrire, cocher, fermer

Toute tâche qui aboutit à un commit a son issue. Une question ou une simple lecture n'en a pas besoin.

1. **Avant de coder**, cherche une issue ouverte qui couvre déjà la tâche (`gh issue list --state open --search "<mots-clés>"`). Elle existe : reprends-la. Sinon, crée-la avec `templates/issue_template.md`, assignée à `sidymohamed12`. Un agent qui prend la suite reprend le même numéro.
2. **Contenu** : le but en une ou deux phrases, puis une case `- [ ]` par réalisation vérifiable. Pas de case vague (« finaliser », « divers »).
3. **Pendant** : dès qu'une réalisation est commitée et vérifiée, coche sa case (`- [x]`) sur GitHub, sans attendre la fin. Une case cochée = fait et vérifié ; ce qui est partiel ou non testé reste décoché. Relis le corps actuel avant de l'éditer, pour ne rien écraser. Travail imprévu : ajoute une case.
4. **Problème découvert hors de la tâche** (bug, dette, manque) : une issue à part, sans le corriger dans la branche en cours. S'il n'y en a pas, n'en invente pas.
5. **À la PR** : `Closes #<n>` dans le corps si toutes les cases sont cochées ; sinon `Refs #<n>`, en disant ce qui reste.
6. **Fermeture** : seulement une fois la PR fusionnée par Sidy et toutes les cases cochées. GitHub ne ferme seul que si la cible est la branche par défaut ; pour une PR fusionnée ailleurs, ferme l'issue comme terminée en citant la PR. Vérifie-le au début de la tâche suivante. Ne supprime jamais une issue.

**Rien de sensible** dans une issue : ni secret, ni donnée de client. Une faille de sécurité ne va pas dans une issue d'un dépôt public : signale-la à Sidy dans ton rapport.

Si les issues sont désactivées ou `gh` inaccessible, dis-le et mets la liste de cases dans le corps de la PR. Commandes et repli API : `references/garde-fous-et-exemples.md`.
