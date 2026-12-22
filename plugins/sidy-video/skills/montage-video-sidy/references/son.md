# Son

## Qui fait quoi

Sidy fournit les fichiers ; tu les places, tu règles les niveaux, tu signales ce qui manque. Sa bibliothèque : `~/Documents/sfx/`, rangée par catégories, et les `05_sfx/` des vidéos précédentes.

**Commence par les kits déjà découpés** des vidéos précédentes : la plupart des rôles y sont, au bon format.

Les noms `sfx_*.wav` sont des **rôles**. Quand un rôle n'a pas de fichier, choisis dans sa bibliothèque si le prompt l'autorise, garde le même fichier à chaque usage, et montre-lui le tableau « rôle → fichier source → doute ».

## Rôles courants

| Rôle | Sert à |
|---|---|
| `sfx_pop_a/b/c` | apparition ; alterne les trois |
| `sfx_click_doux` | étiquette, définition |
| `sfx_tick_leger` | petite entrée, ligne, compteur |
| `sfx_whoosh_long` / `_court` | raccord de caméra / filé, carte |
| `sfx_zip` | objet qui file |
| `sfx_clac_relais` | bascule, contact |
| `sfx_tampon` | tampon |
| `sfx_montee_souffle` → `sfx_impact_basse` | gros mot (1 à 3 fois) |
| `sfx_glissement_papier`, `sfx_stylo_ecrit` | feuille, écriture |
| `sfx_cadenas_clic`, `sfx_colis_pose`, `sfx_compteur_roule`, `sfx_remplissage` | objet correspondant |
| `sfx_refus_doux` | « non » sans alarme |
| `sfx_succes` | une fois ou deux |

## Préparer un fichier

Coupe au bon extrait, attaque dans les 20 premières ms, fondu d'entrée 5 ms et de sortie ≤ 50 ms, crête à −6 dBFS, WAV 48 kHz. Avec earshot si installé : `describe`, `match`, `realness`, `rank`. Un score faible = « douteux », pas « bon ».

## Placer

- Cale **l'attaque audible** sur l'image où l'action commence, pas le début du fichier. Tolérance ±0,12 s, vise 40 ms.
- Un son par événement ; une liste qui tombe = un seul tic. Pas deux sons identiques à moins de 0,3 s.
- L'extrait SQL ou HTTP n'a pas de son à lui.
- Le vrai son d'une prise (claquement de doigts) prime : ne le nettoie pas, ne le double pas.
- Dans les pauses de voix, sons discrets seulement ; jamais plus de 1,5 s sans mouvement ni son.
- Sujets sécurité : ni sirène, ni alarme, ni buzzer.

## Niveaux

| Élément | Niveau |
|---|---|
| Voix (prises et voix seules) | −16 LUFS avant mixage |
| Effets, sous la voix | 12 à 18 dB dessous, présents mais jamais devant |
| Impacts et tampons | dans une pause si possible |
| Export | −14 LUFS intégrés, crête < −1 dBTP |

Repère Remotion des derniers montages : voix à 1, effets à 0,13, whoosh de raccord à 0,18, pour des sons normalisés à −6 dBFS. Vérifie sur haut-parleur de téléphone, en mono.

## Livrer

Piste d'effets seule en WAV, mêmes temps et même gain que la vidéo. `05_sfx/CREDITS.md` : fichier, source, extrait, licence. « Fourni par Sidy, licence à confirmer » si elle est inconnue. Licences acceptées : CC0, CC BY (crédit en description), Mixkit, Pixabay ; pas NC, ND ni SA. Tout le reste est à remplacer.
