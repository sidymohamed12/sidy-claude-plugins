# Motion design

## Sommaire
1. Principe · 2. Réglages · 3. Couches · 4. Gestes · 5. Raccords · 6. Caméra · 7. Scènes en voix seule · 8. Interdits

## 1. Principe (les mots de Sidy)

Ce qui bouge attire l'œil avant le reste. Le mouvement **impose l'ordre de lecture**, il ne décore pas. Chaque élément arrive au moment exact où on est prêt à le lire, jamais deux choses à la fois. Une image fixe, on la survole ; un mouvement, on le suit.

Quatre réglages : **vitesse** (lente, rapide, lente), **flou** (ce qui va vite laisse une traînée), **raccord** (un élément survit et devient le plan suivant), **son** (pile sur l'image).

Tout se transforme : la phrase devient un cercle, le cercle une image, l'image la scène suivante.

## 2. Réglages chiffrés

| Réglage | Valeur |
|---|---|
| Écart entre deux entrées | ≥ 0,30 s (`MOTION.MIN_GAP_ENTRANCES_S`) |
| Courbe par défaut | `Easing.bezier(0.65, 0, 0.35, 1)` |
| Caméra et raccords | `Easing.bezier(0.83, 0, 0.17, 1)` |
| Arrivée d'un objet déjà lancé | `Easing.bezier(0.22, 0.61, 0.36, 1)` |
| Apparition (`pop`) | 0 → 108 → 100 % en 9 images |
| Brouillage de lettres | 9 à 14 images |
| Raccord | 0,35 à 0,6 s |
| Rebond de fin | ≤ 3 %, amorti, 6 images |
| Tremblement | seulement sur un choc, amorti, ≤ 6 images |
| Lecture d'une définition | ≥ 0,22 s par mot |
| Lecture d'un extrait | 1,6 s (1 ligne), 2,0 s (2), 2,5 s (3), ≥ 3,5 s (6-7) |
| Texture | grain 3 %, vignette légère |

Jamais de courbe linéaire (sauf un texte tapé lettre à lettre), jamais de ressort qui démarre d'un coup.

## 3. Les couches sur une prise face

Fond (prise assombrie d'environ 10 % si un texte passe dessus) → **derrière** (mots énormes, passent derrière la tête) → **Sidy détouré** → **autour** (pastilles, étiquettes) → **devant** (ce qui sort des mains, cartes) → sous-titres, grain.

Si le détourage saute, garde la prise normale et pose le texte au-dessus de la tête, pas derrière.

## 4. Un geste déclenche une animation

1. Relève trois temps : début du mouvement, pose formée, fin de tenue. L'objet naît à la **pose formée**.
2. Relève la position de la main (x, y) sur 3 ou 4 images clés ; interpole pour que l'objet suive.
3. L'objet naît dans la main, grandit, puis part vers sa place dans le sens du geste.
4. Fais correspondre la forme : cadre des mains → fenêtre, pincement → petit chiffre, paume → table posée, poing → objet attrapé, doigts comptés → lignes surlignées, index vers le bas → flèche ↓ vers les commentaires.
5. Écart geste / mot > 0,12 s, ou geste absent : **le mot gagne**.

## 5. Les raccords

| Type | Ce qui se passe | Bon usage |
|---|---|---|
| `persist` | un élément reste et prend un nouveau rôle | dans une scène, sur un geste |
| `morph` | un objet ou un mot devient un autre | changer d'idée |
| `matchMorph` | même place, même forme, autre objet | fichier → ligne d'une table |
| `rotate` | l'élément pivote en son remplaçant | terme → terme |
| `dollyThrough` | la caméra traverse un objet | face → plein écran |
| `dollyBack` | la caméra recule et révèle Sidy, la scène se range dans le HUD | plein écran → face |
| `whipPan` | filé dans le sens du geste | changement de lieu |
| `teleport` | déplacement quasi instantané avec traînée | saut, vitesse |
| `splitMorph` | l'objet est tranché, ses morceaux deviennent la suite | découpage ; ≤ 5 |
| `fillMorph` | un contenant se remplit | jauge, seuil ; ≤ 5 |
| `stampMorph` | tampon qui s'abat et transforme | décision ; ≤ 5 |
| `pageTurn` | la page se tourne, son verso est la suite | livre, liste ; ≤ 5 |
| `whipUp` | filé vertical | élément suivant d'une liste, montée |
| `roll` | rotation courte + zoom | changement d'angle marqué |
| `iris` | le plan s'ouvre en cercle depuis un point | depuis sa main, un objet, une lentille |
| `handCover` (rare) | **sa main couvre l'objectif**, on ressort sur le plan suivant | face → animation ou face → face ; **sortie filmée** |
| `handReveal` (rare) | **sa main se retire de l'objectif** et le révèle | animation → face ; **entrée filmée** |
| `zoomCut` | zoom traversant | entre deux prises face |
| `shrinkToMedallion` | la prise rétrécit en médaillon | carte de fin |

Écris chaque raccord avec quatre colonnes : moment, type, **ce qui survit et ce qu'il devient**, son. Si tu ne sais pas remplir la troisième, ce n'est pas un raccord.

**Passer d'un plan à l'autre : choisis pour cette vidéo.** Demande-toi, dans l'ordre :
1. **Quel objet est à l'écran, et que peut-il devenir ?** `morph`, `matchMorph`, `rotate`, `pageTurn`. C'est le passage qui explique le mieux, donc le premier choix pour un concept.
2. **Où est l'objet par rapport à Sidy ?** La caméra entre dedans (`dollyThrough`) ou recule et le révèle (`dollyBack`).
3. **Fait-il déjà un geste à ce mot ?** Le passage le prolonge, même sens, même vitesse : `whipPan` sur un lancer, départ sur un claquement de doigts.
4. **Rien de tout ça** (liste, face → face) : `zoomCut`, `whipUp`, `iris`, `roll`, ou une entrée / sortie filmée.

| Le sujet est surtout… | Passages qui lui vont |
|---|---|
| un rangement, un classement | l'objet se referme en livre, une page se tourne, une liste devient une table |
| une copie, plusieurs exemplaires | la caméra entre dans l'objet, qui se déplie en plusieurs |
| un trajet | l'objet voyage : filés, poussées, téléportation |
| une découpe | l'objet est tranché ; la caméra reste sobre, le spectacle est dans la coupe |
| un contrôle, un filtre | la caméra traverse le point de contrôle, puis recule de l'autre côté |
| une liste, tout en face | iris, filé, roulis, ou un geste filmé |

N'emprunte pas le passage signature d'une autre vidéo sans raison : cherche celui que **ce** sujet permet. Alterne les types. Quand il y a un mouvement rapide, change de plan au plus fort du flou.

Techniquement, la scène suivante entre **par-dessus** la précédente sur ≈ 0,4 s avec flou : ni trou, ni fondu au noir.

Le nombre de raccords n'est pas un objectif. Les prompts en listent 40 à 70 ; retire ceux qui n'expliquent rien et dis lesquels.

## 6. Caméra

Dérive continue 1,00 → 1,03, plein écran compris. Poussée (≤ 1,12) sur 4 à 6 mots importants, recul pour montrer l'ensemble. En plein écran : parallaxe entre 2 ou 3 plans. Coup bref (3 à 5 %) sur un geste fort. Lisse les changements sur ± 0,2 s.

## 7. Scènes en voix seule (L)

Tu conçois le scénario. Pour chacune :
- **une idée = une animation = un chiffre visible** (ou une image qui se reconnaît) ;
- storyboard de 6 à 8 images, avec sous chaque image la notion expliquée ;
- l'objet de départ vient de la scène précédente, l'objet d'arrivée sert à la suivante ;
- une comparaison (sans / avec, avant / après) se joue dans **le même décor, aux mêmes positions** : seul ce qui change bouge ;
- garde un langage de vitesse stable : ce qui est lourd est lent, ce qui est léger est rapide ;
- pendant une pause de voix, un événement nouveau toutes les 2 à 3 s, sans ajouter de texte.

## 8. Interdits

Fondu de sortie, coupe sèche, flash, glitch, balayage de couleur, rembobinage, image figée, cube 3D, étoiles, émojis animés, texte long lu et affiché en même temps, deux choses qui entrent ensemble.
