# Git selon Sidy — exemples, repli API et garde-fous (§4, §5, §7 et §8 du skill)

## Exemples de commits (§4)

```
feat(auth): révoquer un jeton JWT à la déconnexion

- ajout du use case RevokeTokenUseCase et du port TokenBlacklist
- implémentation Redis avec expiration alignée sur l'expiration du jeton
- tests unitaires et test d'intégration Redis (Testcontainers)

Feature : révocation des jetons JWT
```

```
fix(ordonnance): empêcher la double délivrance simultanée

- verrou optimiste (@Version) sur Ordonnance
- test de concurrence à deux threads

Feature : délivrance des ordonnances
```

## Repli si `gh` est indisponible (§5)

Passe par l'API : `gh api repos/<o>/<r>/pulls` puis `POST repos/<o>/<r>/issues/<n>/assignees` avec `assignees[]=sidymohamed12`.

## Issues (§8)

```
# Chercher, puis créer si rien ne couvre la tâche (affiche l'URL, donc le numéro)
gh issue list --state open --search "révocation jeton"
gh issue create --title "Révoquer un jeton JWT à la déconnexion" \
  --assignee sidymohamed12 --label enhancement --body-file issue.md

# Cocher : relire le corps actuel, changer `- [ ]` en `- [x]` sur la ligne faite, renvoyer
gh issue view 12 --json body --jq .body > issue.md
gh issue edit 12 --body-file issue.md

# Fermer après la fusion par Sidy, quand la cible n'est pas la branche par défaut
gh pr view 34 --json state,mergedAt
gh issue close 12 --reason completed --comment "Fait dans la PR #34."
```

- `issue.md` est un fichier de travail : place-le hors du dépôt, ne le commite pas.
- Label : `bug`, `enhancement` ou `documentation`, seulement s'il existe (`gh label list`) ; sinon, sans label.
- Repli API : `gh api repos/<o>/<r>/issues -f title=... -F body=@issue.md -f 'assignees[]=sidymohamed12'` pour créer, `gh api -X PATCH repos/<o>/<r>/issues/<n> -F body=@issue.md` pour cocher, `-f state=closed -f state_reason=completed` sur la même route pour fermer. La liste `/issues` de l'API contient aussi les PR (champ `pull_request`) : ignore-les.

## Garde-fous automatiques (§7)

- **Hook du plugin** (`hooks/guard-git.mjs`, `PreToolUse` sur Bash, Node 20 ou plus) : refuse push, merge, commit, rebase, reset et tag quand la branche courante est `main` ou `prod`, tout push vers `main` ou `prod`, `--force` (sauf `--force-with-lease`), `--all`, `--mirror`, `--no-verify`, `gh pr merge`, une PR dont la base est `main` ou `prod`, et tout `git commit` dont la commande contient `Co-Authored-By:` ou `Claude-Session:` (même avec la dérogation ; un message lu dans un fichier avec `-F` n'est pas vérifié). Si le hook refuse, la règle s'applique : on ne cherche pas à le contourner.
- **Suppression de branche** : le même hook refuse, pour toutes les branches et même avec la dérogation, `git branch -d` / `-D`, `git push --delete` ou `:branche`, `git update-ref -d refs/heads/...`, `gh pr close --delete-branch`, `gh api -X DELETE .../git/refs/heads/...` et `gh repo edit --delete-branch-on-merge`. Dans les réglages du dépôt, « Automatically delete head branches » doit rester décoché : s'il est coché, signale-le à Sidy.
- **Dérogation de Sidy** : variable `SIDY_GIT_ALLOW_PROTECTED=1` dans l'environnement de Claude Code, posée par lui avant la session. Elle est refusée si elle apparaît dans une commande.
- **Limite** : le hook lit la commande, il n'est pas une barrière de sécurité (une commande très indirecte peut passer). La vraie protection est côté GitHub : règle de protection de branche sur `main` et `prod` (PR obligatoire, pas de push direct, pas de force-push, checks requis).
- **Contrôle en CI** : `templates/conventions.yml` + `templates/check-conventions.mjs` (à copier dans `.github/workflows/` et `.github/scripts/`) vérifient sur chaque PR le nom de la branche, la cible (`dev` ou `preprod` ; `main` et `prod` seulement depuis `dev` ou `preprod`, pour la promotion de Sidy) et le format des commits et du titre. Les PR de promotion `dev`/`preprod` vers `main`/`prod` et celles de Dependabot ne sont pas contrôlées sur leurs commits.
