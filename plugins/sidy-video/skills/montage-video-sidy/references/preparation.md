# Préparer une vidéo

## Sommaire
1. Script · 2. Textes · 3. Fiche de tournage et gestes · 4. Animations · 5. Sons · 6. Références · 7. Prompt de montage · 8. Démarrage de Claude Code · 9. Légende et commentaire

Nomme les fichiers `<type>_<sujet>_p<N>.md`. Dans le projet claude.ai, ils vont dans `claude/`. Date chaque version en tête et dis ce qui a changé.

**Longueur.** Un document sert à agir. N'écris pas la même règle dans cinq fichiers : renvoie vers ce skill, et ne garde que ce qui est propre à la vidéo.

## 1. `script_`

Tableau : Id | Type (face / voix seule) | Texte exact | ≈ durée. Puis l'ordre, la durée totale, la part de face, l'analogie, ce qui n'est **pas** couvert, les points techniques à vérifier, la première coupe à faire si c'est trop long.

- ≈ 3 mots par seconde. Mots courts, tutoiement, « ton back », « ta base ». Terre à terre **avec** les vrais noms des concepts.
- **Une seule analogie du quotidien**, tenue du début à la fin (un répertoire, un colis, une file d'attente). S'il la retire, ne la remplace pas : phrases nettes.
- Montre la mécanique, pas l'étiquette. « Tu vas à la base » est trop vague : dis ce qui s'y passe.
- Une notion lourde ne tient pas avec tout le reste : propose de couper **par idée** (pourquoi / comment bien faire), pas de tasser.

**Avant de livrer, réponds à ces questions :** un débutant peut-il redire l'idée en une phrase ? Le mot technique arrive-t-il juste après l'image qui l'explique ? Ai-je dit ce qu'on risque sans ? Chaque phrase porte-t-elle une seule idée ? La fin demande-t-elle un choix facile, ou donne-t-elle un conseil utile ? Est-ce que Sidy le dirait comme ça, à voix haute ?

Face à une critique du script, d'où qu'elle vienne, réponds point par point et franchement : ce que tu prends, ce que tu refuses, et pourquoi.

- Vérifie l'exactitude contre son cours et une source officielle. Une simplification est permise, une affirmation fausse non (« la base **renvoie** 20 lignes », pas « lit »).
- Aucune protection absolue (« bloque les attaques **connues** », pas « protège de tout »).

## 2. `textes_` (fait foi)

1. Voix mot pour mot, mots appuyés en gras, pauses, prononciation des termes anglais.
2. Textes à l'écran par moment.
3. **Définitions** exactes : terme, texte, moment, durée de lecture. Demande s'il a la sienne.
4. **Extraits** exacts (H1, S1…) : où, contenu, ce que ça montre, ≤ 38 caractères par ligne. Dis s'ils ont été exécutés.
5. Commentaire épinglé, légende.

## 3. Fiche de tournage (.html, à chaque vidéo) et gestes

Il tourne seul, le téléphone à la main entre deux prises : la fiche **.html** est ce qu'il a sous les yeux. Elle sort de `dossier.py`, avec texte en grand, mots appuyés, ton, cases à cocher, essais, barre d'avancement et geste expliqué sous le mot. Elle est imprimable. Ne la réécris pas à la main : corrige `dossier.json`.

**Équilibre.** Face ≈ 40 à 47 %, 3 à 5 prises face, le reste en animation sur sa voix. Une prise face sert à accrocher, affirmer, conclure ; une mécanique ou une comparaison passe mieux en animation. Pas plus de ≈ 22 s d'affilée sans lui.

**Décrire un geste.** Un geste décrit en trois mots ne se comprend pas au tournage. Chaque geste a donc :
- une image du quotidien : « comme si tu séparais deux aimants », « tenir un sac de riz par en dessous ». Vérifie qu'elle donne le bon mouvement : « casser un bâton » fait tordre les poignets ;
- **départ → mouvement → fin**, une action par étape, avec la hauteur des mains ;
- les erreurs à éviter, et une **version plus simple** déjà prête ;
- si deux gestes s'enchaînent, comment passer de l'un à l'autre.

Préfère une main, un mouvement, sans outil ni objet. Écris « le côté vide du cadre » plutôt que gauche ou droite : la caméra inverse. Simple, mais **captivant** : un geste qui fabrique quelque chose à l'écran (couper, ouvrir, attraper) vaut mieux qu'un index levé. Vise 6 à 8 gestes par vidéo, 3 par prise, **≥ 0,8 s entre deux**. S'il invente un geste au tournage, garde-le et adapte l'animation.

**Entrées et sorties à filmer : seulement si la vidéo en a besoin.** Par défaut, aucune. Décide d'abord les passages avec l'objet et la caméra (`references/motion-design.md` §5). Une entrée ou une sortie filmée vaut le coup quand deux prises face se suivent sans objet commun, dans une liste, ou quand le geste raconte quelque chose de ce sujet. Dans ce cas, choisis celle qui colle et dis-le-lui ; sinon n'en parle pas.

| À filmer | Comment l'expliquer | Donne | Si raté |
|---|---|---|---|
| Sortie : main sur l'objectif | « Paume ouverte vers le téléphone, avance tout droit en une demi-seconde jusqu'au noir, tiens 0,5 s » | `handCover` | `zoomCut` |
| Entrée : main qui se retire | « Paume déjà devant l'objectif, attends 1 s, retire-la vers le bas, puis parle » | `handReveal` | `dollyBack` |
| Sortie : balayage de la main | « Comme si tu poussais un rideau, d'un bord à l'autre du cadre » | `whipPan`, même sens | `whipPan` sans geste |
| Sortie : tu sors du cadre | « Penche-toi et sors d'un coup d'un côté, sans bousculer le pied » | `whipPan` | `zoomCut` |
| Entrée : tu arrives dans le cadre | « Cadre vide 1 s, tu arrives du côté opposé et tu t'arrêtes net » | suite du `whipPan` | prise normale |
| Sortie : claquement de doigts | « Un claquement, main à hauteur d'épaule, tiens la pose » | `iris` depuis la main | `iris` sur le mot |
| Sortie : tu lances vers la caméra | « Comme si tu lançais une balle molle au téléphone » | `dollyThrough` | `zoomCut` |

- Une sortie et l'entrée suivante vont ensemble : même main, même sens. Filme-les dans la même prise que le texte, 0,5 à 1 s de marge, mise au point verrouillée.
- P1 garde son **premier mot à l'image 1** : pas d'entrée qui retarde l'accroche. La dernière prise finit immobile pour le médaillon : pas de sortie.
- Dans `dossier.json` : `entree` et `sortie` d'une scène (`nom`, `comment`, `secours`). La fiche .html les affiche avec leurs cases à cocher.

**Angles** : 1 à 3 par vidéo, réalisables seul. Base : hauteur des yeux (1). Contre-plongée (2) pour affirmer, plongée (3) pour un aveu, gros plan (16) pour accrocher, trois-quarts (12) pour dérouler. Dis où poser le téléphone. Format liste : un angle par élément.

**Prises** : 3 essais par face, 4 par voix seule, mains au neutre et 1 s de silence entre deux. Fin de P2 : 2 s immobile. Il dépose en général dans `~/Downloads/<sujet>/`, un dossier par prise.

## 4. `animations_` (pour Claude Code)

1. **Ce qu'un débutant doit savoir redire** à la fin : 3 à 8 idées.
2. **Le fil** : l'objet héros, le HUD (3 informations au plus), le chiffre à retenir.
3. **Scène par scène** : à quel mot, ce qu'on doit voir, ce que ça explique, d'où ça vient et ce que ça devient. Sans et avec : même décor, une seule chose change.
4. **Les raccords** : le tableau `raccords_` généré. La colonne « Ce que le débutant comprend » est le contrat ; ce qui n'explique rien part.

Pour les voix seules, écris « scène que TU conçois : storyboard de 6 à 8 images avant de coder ». N'impose pas la composition.

## 5. `sfx_` (ce que Sidy doit donner)

Généré : **à trouver** d'abord, avec le caractère du son et des mots de recherche en anglais, puis ce qu'il a déjà. Les transitions comptent. Pars des rôles de `references/son.md` et n'ajoute que 0 à 5 nouveaux fichiers. Aucun placement ni niveau ici : c'est le travail de Claude Code. S'il ne trouve pas un son, donne d'autres mots de recherche ou une façon de l'enregistrer au téléphone.

## 6. `references_` (facultatif)

2 ou 3 moments au plus où une référence **explique** quelque chose. Pour chacun : 2 options manga, 1 film (l'effet seulement, pas d'extrait), « aucune », ta recommandation et un défaut. S'il a dit « sans référence », n'écris pas ce document.

## 7. `PROMPT_MONTAGE_`

Une à deux pages : composition, dossier, durée, part de face ; documents à lire dans l'ordre ; où sont ses fichiers sur le Mac ; ordre des séquences ; ce qui est propre à la vidéo (langage visuel, objet héros, HUD, chiffre à retenir) ; interdits propres ; livrables. Commence par « Utilise le skill montage-video-sidy » pour ne pas recopier les règles.

Si le tournage a changé quelque chose, écris un **avenant** qui dit ce qu'il remplace, plutôt que d'espérer que tout soit relu.

## 8. Démarrage de Claude Code

Après le tournage : `bash scripts/nouveau_projet.sh <sujet>` sur son Mac, documents dans `00_docs/`, puis le message **prêt à coller**, chemins réels vérifiés :

```
Utilise le skill montage-video-sidy. Mission : monter « <titre> » (dossier ~/Documents/video-<sujet>/).
Lis d'abord 00_docs/PROMPT_MONTAGE_<sujet>_p1.md, puis les documents qu'il cite.
Prises et voix : <chemin>. Sons : <chemin>. Ce sont mes originaux : copie-les, ne les modifie pas.
Choisis les meilleurs essais, propose-moi les faces avec un secours. Le scénario des voix seules, c'est toi : montre-moi les storyboards avant de coder.
Les sons, c'est moi qui les donne : implémente-les, et dis-moi ceux qui manquent.
Mets un effet de transition à chaque changement de plan, choisi pour cette vidéo. S'il te faut une entrée ou une sortie filmée, demande-la-moi. Montage captivant du début à la fin. S'il manque quelque chose, dis-le-moi maintenant. Ne publie rien.
```

Remplace chaque chemin par le vrai. Les documents déposés ne doivent citer que des fichiers présents sur le Mac, pas des chemins `claude/…` du projet.

## 9. Légende et commentaire

- **Légende courte** : 1 phrase d'accroche, 1 question, **4 hashtags au plus** (limite pour lui). Les anciennes propositions à 6 hashtags sont trop longues.
- Commentaire épinglé : le détail promis, en listes courtes, avec les nuances absentes de la vidéo. Date les informations qui changent (gratuité, adresses).
