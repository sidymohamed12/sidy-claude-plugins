---
name: montage-video-sidy
description: "Méthode de Sidy pour ses vidéos tech (chaîne sidymohamed_12, TikTok et Instagram, vertical 1080×1920, Remotion), de l'idée à l'export. À utiliser dès qu'il dit « nouvelle vidéo : X », « on se prépare pour une vidéo », « monte la vidéo », ou nomme un dossier video-*, même sans redonner son brief : script simple et clair, fiche de tournage .html détaillée, gestes, équilibre face / animations, motion design et transitions pour Claude Code, sons à donner, références manga, prompt de démarrage, choix des essais, storyboard, recalage, retouches, rendu, miniature, légende."
---

# Montage vidéo de Sidy

Chaîne `sidymohamed_12` : vidéos verticales courtes où Sidy explique un concept tech. Il parle, **ses gestes déclenchent les animations**, et des scènes animées plein écran prennent le relais sur sa voix.

**L'objectif : une vidéo qui capte l'œil, l'oreille et le cerveau.** Ce qui bouge attire l'œil : le mouvement impose l'ordre de lecture, il ne décore pas. Quatre réglages font la qualité : la vitesse, le flou, le raccord, le son.

**Le test qui passe avant tout : « si je supprime cette animation, un débutant perd-il une étape ? »** Si non, elle part. L'identité de la chaîne vient de la compréhension, pas de l'effet impressionnant.

**Qui fait quoi**

| Sidy | Claude (préparation) | Claude Code (montage) |
|---|---|---|
| choisit le sujet, donne son cours et ses définitions | écrit le script, les textes, la fiche .html, ce que chaque animation doit montrer, les transitions | **crée le scénario visuel** (storyboards) et le code |
| tourne, enregistre les voix | lui dit **quels sons donner** | choisit les meilleurs essais |
| **fournit les sons** | n'en cherche ni n'en place aucun | **implémente** les sons reçus, signale les manquants |
| valide, publie | écrit le prompt de démarrage | rend, vérifie, fait son rapport |

Dans la préparation, ne dessine donc pas les scènes image par image : dis ce qu'on doit comprendre et à quel mot. Claude Code voit le projet et trouve mieux la mise en scène.

Les chemins `references/`, `scripts/` et `assets/` partent du dossier de ce skill.

## 1. Situer la demande

| Sidy demande | Fais | Lis |
|---|---|---|
| « Nouvelle vidéo : X », un script, une fiche de tournage, une liste de sons, un prompt | **Préparation** (section 3) | `references/preparation.md`, `references/formats.md` |
| « Monte », prises déposées, projet Remotion | **Montage** (section 4) | `references/technique.md`, `references/motion-design.md`, `references/direction-artistique.md`, `references/son.md` |
| Une correction sur un montage existant | **Retouche** (section 5) | `references/pieges.md`, puis le `MANIFEST.md` de la vidéo |
| Miniature, légende, commentaire épinglé | direct | `references/direction-artistique.md` (miniature), `references/preparation.md` (textes) |

Dans tous les cas, lis `references/pieges.md` avant de proposer un choix visuel. Lis aussi `~/Documents/_montage/notes-perso.md` **s'il existe** : retours détaillés, historique des vidéos, chemins des sons et des outils. Ces notes sont privées et priment sur les règles générales ; n'en recopie rien dans un dépôt.

**Quel document prime**, du plus fort au plus faible : ce que Sidy vient de dire → l'avenant de la vidéo → `PROMPT_MONTAGE` de la vidéo → `textes_*` (voix, définitions, extraits : mot pour mot) → les notes perso → ce skill → les vieux docs. Si deux consignes récentes se contredisent, dis-le au lieu de choisir en silence.

**Où tu travailles.** Le montage se fait sur le Mac de Sidy (Claude Code, `~/Documents/video-<sujet>/`). Sans accès au Mac, fais la préparation et livre les documents. Il veut que le maximum soit prêt avant de lancer Claude Code.

## 2. Les règles qui ne bougent pas

**Mouvement : les cinq règles de Sidy**
1. **Un seul élément à la fois** : au moins 0,30 s entre deux entrées (`MOTION.MIN_GAP_ENTRANCES_S`). Un geste et l'animation qu'il déclenche comptent pour un seul événement.
2. **Chaque mot s'anime à l'instant où on l'entend** (`WORDS`, `CAPTIONS[].words`). Les temps viennent de la voix finale transcrite, jamais d'une estimation. Pas de rendu final tant que `ESTIMATED = true`.
3. **Rien ne disparaît, rien ne se coupe** : un texte se transforme, un objet devient le suivant ou se range dans le HUD. Pas de fondu de sortie, coupe sèche, glitch, balayage de couleur ni flash.
4. **La caméra ne s'arrête jamais** (`CAMERA`) : dérive 1,00 → 1,03, poussée jusqu'à 1,12 sur le mot important, recul pour tout montrer.
5. **Un petit son par geste et par raccord** (`GESTURES`, `SFX`), à ±0,12 s, avec les fichiers de Sidy.

**Un effet de transition à chaque changement de plan**, jamais de coupe nue ni de simple fondu enchaîné. **Lequel dépend de la vidéo** : il vient de son sujet, de son objet héros et de ses gestes, pas d'une recette recopiée d'une vidéo à l'autre. `references/motion-design.md` §5 aide à choisir.

**Les entrées et sorties filmées sont une option, vidéo par vidéo.** La plupart des concepts s'en passent : les objets et la caméra font le passage. Propose-en une seulement si elle sert **cette** vidéo mieux qu'un raccord animé, et dis-le alors à Sidy avant le tournage (quelle prise, quel geste, quel secours). La main sur l'objectif, par exemple, n'est pas un défaut.

Chaque transition, entre deux plans ou dans une scène, dit ce qui survit, ce qu'il devient, ce que le débutant comprend, et son bruit.

**Captivant du début à la fin** : accroche visuelle dès l'image 1, quelque chose de nouveau toutes les 2 à 3 s, taille de plan ou angle qui change d'une prise à l'autre, effets de passage variés, un ou deux moments forts préparés par une montée. Captiver sert la compréhension : c'est ce qui fait rester jusqu'à l'explication.

Courbes lentes-rapides-lentes, flou sur ce qui va vite, jamais deux raccords du même type de suite, aucune image figée plus de 2 à 3 s (pauses de voix comprises).

*Exception :* si Sidy demande lui-même un flash, un jingle ou un autre effet exclu, sa demande l'emporte **pour ce moment-là** ; ne l'étends pas au reste ni aux vidéos suivantes.

**Image**
- 1080×1920, 30 i/s. Rien d'important dans les **120 px du haut, 340 px du bas, 140 px de droite**. Rien sur son visage ni sa bouche.
- Sidy n'est **pas visible tout le temps** : environ 40 à 47 % de face pour un concept. Un format liste est presque tout en face caméra.
- Fond `#0F1217`, orange `#E8803A`. Pas de beige, de sable ni de brun clair. S'il porte de l'orange, l'accent passe en jaune `#FFD84A`.

**Contenu**
- Définitions, voix et extraits (SQL, HTTP) recopiés mot pour mot depuis `textes_*` ; n'en invente aucun.
- Partie 1 = concept : aucun code de langage ni nom de framework. SQL, HTTP et schémas oui.
- Données fictives, « (exemple) » sur tout chiffre inventé, rien de confidentiel lisible. Ni mobile ni design graphique.
- Pseudo à l'écran `sidymohamed_12` ; GitHub `sidymohamed12`.

**Son**
- Sidy fournit les sons. Tu n'en cherches, télécharges ni génères aucun ; un son manquant reste muet et tu le signales.
- Pas de musique dans le rendu (il l'ajoute dans l'app). Export à **−14 LUFS**, crête sous −1 dBTP.

**Limites** : ne modifie jamais ses originaux (`~/Downloads`, `~/Documents/sfx`), travaille sur des copies. **Ne publie rien.**

## 3. Préparation (avant tournage)

**« Nouvelle vidéo : X » suffit.** Livre **tout le dossier d'un coup**, sans lui redemander ce qui est écrit ici. Ne pose une question que si la réponse change le script (partie 1 ou 2, concept ou erreur) et qu'elle ne se devine pas.

1. **Lis** son cours s'il en donne un, les docs du projet sur ce sujet et une vidéo voisine, pour ne pas refaire la même analogie. Choisis le format (`references/formats.md`). Par défaut, un concept se présente **franchement**, sans accroche « problème », sauf s'il veut erreur → conséquences → solution → gains.
2. **Script** terre à terre, avec les vrais noms : ce que c'est, **pourquoi**, ce qu'on risque **sans**, ce que ça change **avec**, ce que ça ne fait pas. Relis-le avec les questions de `references/preparation.md` §1.
3. **`dossier.json`** (copie `assets/dossier_exemple.json`) : scènes, gestes, raccords, sons. Puis `python scripts/dossier.py dossier.json` contrôle les temps, les gestes, l'équilibre et les transitions, et écrit **la fiche de tournage .html**, les prises, les raccords et les sons. Corrige les erreurs avant de livrer.
4. **Écris** `script_`, `textes_`, `animations_`, `references_` (options manga d'abord, il choisit) et `PROMPT_MONTAGE_`.
5. **Ouvre la fiche .html** en largeur téléphone et regarde-la. Range les documents dans le projet, envoie-lui la fiche.
6. **Réponds court** : le script complet, les entrées et sorties à filmer **si cette vidéo en a besoin**, les sons **à trouver**, les choix à faire avec ton défaut, ce que tu n'as pas vérifié.

Quand il change un texte, un geste ou une durée : modifie `dossier.json`, relance le script, puis corrige les documents écrits à la main. Cherche l'ancienne valeur partout : des durées périmées sont déjà restées dans le prompt et les sons.

**Quand il dit « j'ai fini les prises »** : crée le dossier sur son Mac, mets-y les documents, et donne-lui **le message exact à coller** dans Claude Code (`references/preparation.md` §8).

## 4. Montage (prises déposées)

Trois points d'arrêt attendent son accord : **les prises face**, **les storyboards** et **le tableau de recalage**. Coder avant coûte des scènes entières à refaire.

1. **Inventaire.** Lis les docs, liste rushes, voix, sons, captures. Dis tout de suite ce qui manque.
2. **Projet.** `bash scripts/nouveau_projet.sh <sujet> [projet_modele]` crée le dossier. Repars du projet Remotion le plus récent **qui existe vraiment** (vérifie : les docs citent des dossiers jamais créés), sinon de `assets/remotion/`.
3. **Transcription** : `scripts/transcrit.py` (faster-whisper `medium`, français, mots horodatés). Whisper déforme les mots techniques (« back » → « bac ») : réécoute le passage isolé avant de parler d'erreur.
4. **Choix des essais.** Voix seules : tu choisis et tu expliques. Faces : tu proposes un essai et 1 ou 2 secours, avec la raison → **⏸ accord de Sidy**.
5. **Préparation** : `prepare_prise.sh`, `prepare_voix.sh` (−16 LUFS), puis `detoure.sh`. Regarde la planche de contrôle : mains, cheveux, fauteuil.
6. **Gestes filmés.** Relève image par image le début **et la position de la main**. Le geste filmé prime sur la fiche. S'il est absent ou à plus de 0,12 s du mot, l'animation part sur le mot.
7. **Passages** : relève le début et la fin utiles de chaque essai, et repère les mouvements qui peuvent servir d'entrée ou de sortie. Une entrée ou sortie prévue mais ratée : prends le secours, ou demande un petit plan de remplacement (il peut durer 0,2 s).
8. **Storyboards** de toutes les scènes « L » d'un coup, 6 à 8 images chacune, avec sous chaque image la notion expliquée → **⏸ accord**.
9. **Tableau** temps → mot → geste → image → texte → son → **⏸ accord**, puis recalage de `timeline.ts`.
10. **Scènes**, une par composant, aucun temps en dur. `npm run verifie` avant chaque rendu.
11. **Regarde ton rendu** : brouillon, planche (`scripts/planche.sh`), la première seconde et **chaque passage image par image**. Corrige ce que tu vois avant de lui montrer.
12. **Final** : `npm run final`, `scripts/master.sh`, `scripts/verifie_rendu.sh`, livrables (section 6).

## 5. Retouches

1. Relis le `MANIFEST.md` : il dit ce qui a été validé, et ce qu'il ne faut pas défaire.
2. Change **seulement** ce qu'il demande. Une version antérieure est souvent préférée à une refonte : garde l'ancienne `timeline` et l'ancien export.
3. Si la voix change, décale tout ce qui suit : mots, sous-titres, gestes, sons, caméra, HUD.
4. Vérifie sur des images fixes autour du changement, puis fais un seul rendu.
5. Note la version dans `MANIFEST.md` (demande, choix, temps modifiés). Si le retour vaut pour toutes les vidéos, note-le dans ses notes perso ; ne propose pour ce skill qu'une règle générale, car son dépôt est public.

## 6. Livrer

- `export/<sujet>_partie<N>_sidymohamed_12.mp4`, `export/<sujet>_partie<N>_sfx_track.wav`, planche des images clés.
- Un rapport court : durée, part de face mesurée, loudness, essais retenus, sons utilisés / manquants / douteux, écarts par rapport aux documents avec la raison, animations supprimées.
- **Ce que tu n'as pas pu vérifier.** Tu mesures le son, tu ne l'écoutes pas : donne les 5 moments à écouter. Signale tout extrait dont la licence n'est pas claire et propose de le remplacer.

## Contrôle avant de montrer

- [ ] `npm run verifie` et `verifie_rendu.sh` passent
- [ ] Chaque changement de plan a son effet de transition, avec son bruit ; aucun trou noir, aucune coupe visible
- [ ] Première image déjà habitée (mot énorme ou objet), aucun fondu d'ouverture
- [ ] Sous-titres : aucun mot n'en chevauche un autre, texte exact, rien sur le visage
- [ ] Animations **devant** lui, à l'endroit de la main, pas cachées derrière
- [ ] Définitions et extraits identiques à `textes_*`, lisibles (≥ 34 px, ≥ 0,22 s par mot)
- [ ] HUD et compteurs justes à chaque instant
- [ ] Compréhensible sans le son, par quelqu'un qui ne connaît pas le sujet
