#!/usr/bin/env python3
"""Un seul fichier de données (dossier.json) -> la fiche de tournage .html, les prises et gestes, les raccords et les sons en .md, toujours d'accord entre eux.
Usage : python dossier.py dossier.json [--sortie DOSSIER] [--verifie]
  sans option : contrôle, puis écrit fiche_tournage_, prises_et_gestes_, raccords_ et sfx_<sujet>_p<N>
  --verifie   : contrôle seulement
Modèle à copier : assets/dossier_exemple.json. Dans les textes, **mot** met en gras. Code retour 1 s'il y a une erreur."""
import argparse, html, json, re, sys, unicodedata
from pathlib import Path

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("fichier"); ap.add_argument("--sortie"); ap.add_argument("--verifie", action="store_true")
a = ap.parse_args()
src = Path(a.fichier); D = json.loads(src.read_text(encoding="utf-8"))
S, G, R, F = D["scenes"], {g["id"]: g for g in D["gestes"]}, D["raccords"], {s["nom"]: s for s in D["sons"]}
err, avis = [], []
nz = lambda s: re.sub(r"[^a-z0-9]+", " ", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()).strip()
fr = lambda x, n=1: f"{x:.{n}f}".replace(".", ",")

# ---------- contrôle ----------
tot = sum(s["duree"] for s in S); face = sum(s["duree"] for s in S if s["type"] == "face"); part = 100 * face / tot
if D.get("format", "concept") == "concept":
    if not 35 <= part <= 52: avis.append(f"face {part:.0f} % : viser environ 40 à 47 % pour un concept")
    if not any(s["type"] == "voix" for s in S): err.append("aucune scène en voix seule : il faut des animations entre les prises")
PASSAGE = {"dollyThrough", "dollyBack", "whipPan", "whipUp", "zoomCut", "roll", "iris", "handCover", "handReveal", "teleport", "matchMorph", "rotate", "pageTurn", "splitMorph", "fillMorph", "stampMorph", "shrinkToMedallion"}
for x, y in zip(S, S[1:]):
    r = next((r for r in R if r["scene"].replace(" ", "") == f"{x['id']}→{y['id']}"), None)
    if not r: err.append(f"{x['id']} → {y['id']} : aucun effet de transition entre ces deux plans"); continue
    if r["type"] == "handCover" and not x.get("sortie"): err.append(f"{x['id']} → {y['id']} : handCover demande une sortie filmée dans {x['id']}")
    if r["type"] == "handReveal" and not y.get("entree"): err.append(f"{x['id']} → {y['id']} : handReveal demande une entrée filmée dans {y['id']}")
for s in S:
    for k in ("entree", "sortie"):
        if not s.get(k): continue
        if s["type"] != "face": err.append(f"{s['id']} : une {k} se filme, donc sur une prise face")
        for c in ("nom", "comment", "secours"):
            if not s[k].get(c): err.append(f"{s['id']} : {k}, « {c} » manque")
bords = [f"{s['id']} : {'entrée' if k == 'entree' else 'sortie'}, {s[k]['nom']}" for s in S for k in ("entree", "sortie") if s.get(k)]
sans = 0
for s in S:
    sans = 0 if s["type"] == "face" else sans + s["duree"]
    if s["type"] == "voix" and sans > 22: avis.append(f"{s['id']} : {sans:.0f} s d'affilée sans Sidy à l'écran")
vus = set()
for s in S:
    if s["type"] == "carte": continue
    mots, utile = len(nz(s["texte"]).split()), s["duree"] - s.get("pauses", 0) - s.get("immobile", 0) - 0.4 * (bool(s.get("entree")) + bool(s.get("sortie")))
    if utile <= 0: err.append(f"{s['id']} : durée plus courte que ses pauses")
    elif mots / utile > 3.6: err.append(f"{s['id']} : {mots} mots en {fr(utile)} s, trop rapide (viser 3 mots par seconde)")
    gs = s.get("gestes", [])
    if s["type"] == "voix" and gs: err.append(f"{s['id']} : une voix seule n'a pas de geste")
    if len(gs) > 3: avis.append(f"{s['id']} : {len(gs)} gestes, garde les 3 plus utiles (les autres animations partent sur le mot)")
    for g in gs:
        vus.add(g["geste"])
        if g["geste"] not in G: err.append(f"{s['id']} : geste {g['geste']} non décrit")
        if f" {nz(g['mot'])} " not in f" {nz(s['texte'])} ": err.append(f"{s['id']} : « {g['mot']} » n'est pas dans le texte")
        if g["t"] > s["duree"]: err.append(f"{s['id']} : geste à {fr(g['t'])} s, après la fin")
    for x, y in zip(gs, gs[1:]):
        if y["t"] - x["t"] < 0.8: err.append(f"{s['id']} : « {x['mot']} » → « {y['mot']} » en {fr(y['t']-x['t'],2)} s, infaisable (min 0,8 s)")
if len(G) > 10: avis.append(f"{len(G)} gestes différents : c'est beaucoup à retenir au tournage, viser 6 à 8")
for g in G.values():
    if g["id"] not in vus: err.append(f"{g['id']} décrit mais jamais utilisé")
    for k in ("nom", "comme", "depart", "mouvement", "fin", "erreurs", "plus_simple"):
        if not g.get(k): err.append(f"{g['id']} : « {k} » manque (chaque geste doit être expliqué en entier)")
ids = {s["id"] for s in S}
for i, r in enumerate(R, 1):
    if r["type"] not in PASSAGE | {"persist", "morph"}: err.append(f"raccord {i} : type inconnu « {r['type']} »")
    if i > 1 and r["type"] == R[i-2]["type"]: err.append(f"raccord {i} : {r['type']} deux fois de suite")
    for k in ("devient", "comprend"):
        if not r.get(k): err.append(f"raccord {i} : « {k} » vide ({'ce qui survit' if k == 'devient' else 'sans utilité pour comprendre, à supprimer'})")
    if not set(r["scene"].replace("→", " ").split()) <= ids: err.append(f"raccord {i} : scène inconnue « {r['scene']} »")
    for n in r["sons"]:
        if n not in F: err.append(f"raccord {i} : {n} absent de la liste des sons")
    if not r["sons"]: avis.append(f"raccord {i} ({r['type']}) sans son")
util = {n: sum(r["sons"].count(n) for r in R) for n in F}
for n, k in util.items():
    if not k: err.append(f"{n} demandé à Sidy mais jamais utilisé")
    if not F[n].get("deja") and not F[n].get("recherche"): err.append(f"{n} : à trouver, donne des mots de recherche")
print(f"{D['titre']} : {fr(tot,0)} s · face {part:.0f} % · {len(G)} gestes · {len(R)} raccords · {len(F)} sons ({sum(not s.get('deja') for s in F.values())} à trouver)")
if bords: print("  entrées et sorties à filmer :", " · ".join(bords))
for x in avis: print("  à voir :", x)
for x in err: print("  ERREUR :", x)
if err or a.verifie: sys.exit(1 if err else 0)

# ---------- sons ----------
out = Path(a.sortie) if a.sortie else src.parent; out.mkdir(parents=True, exist_ok=True); base = f"{D['sujet']}_p{D.get('partie', 1)}"
L = [f"# Les sons à donner : {D['titre']}\n", f"Dépose-les dans `~/Documents/video-{D['sujet'].replace('_','-')}/05_sfx/` avec ces noms. Tu fournis, Claude Code implémente. S'il en manque un, le moment reste muet et il te le dit.\n"]
trouver = [s for s in D["sons"] if not s.get("deja")]
L.append(f"## À trouver ({len(trouver)})\n")
L += (["| Fichier | Ce qu'on doit entendre | Durée | Où il sert | À taper dans la recherche |", "|---|---|---|---|---|"] + [f"| `{s['nom']}` | {s['caractere']} | {s['duree']} | {s['sert']} | {', '.join(s['recherche'])} |" for s in trouver]) if trouver else ["Rien : tout est déjà dans tes kits."]
L += ["\nSites : Pixabay, Mixkit, Freesound (filtre CC0 ou CC BY). Son court, sec, sans musique ni silence au début. Note le lien et la licence.\n", f"## Déjà dans tes kits ({len(F)-len(trouver)})\n", "| Fichier | Où il sert | Usages |", "|---|---|---|"]
L += [f"| `{s['nom']}` | {s['sert']} | {util[s['nom']]} |" for s in D["sons"] if s.get("deja")]
(out / f"sfx_{base}.md").write_text("\n".join(L) + "\n", encoding="utf-8")

# ---------- prises et raccords, pour Claude Code ----------
p1 = lambda s: str(s).replace("|", "/")
M = [f"# Prises et gestes : {D['titre']}\n", f"≈ {fr(tot,0)} s · face ≈ {part:.0f} %. Temps relatifs au début de la prise, à recaler sur la voix finale. Le geste filmé prime sur cette fiche.\n"]
for s in S:
    M.append(f"## {s['id']} · {s['contenu']} ({ {'face':'face','voix':'voix seule','carte':'carte'}[s['type']] }, {fr(s['duree'])} s)\n")
    if s.get("texte"): M.append(f"« {s['texte']} »\n")
    for k, n in (("entree", "Entrée filmée"), ("sortie", "Sortie filmée")):
        if s.get(k): M.append(f"**{n}** : {s[k]['nom']}. {s[k]['comment']} Si elle manque ou rate : {s[k]['secours']}\n")
    if s.get("gestes"): M += ["| Temps | Mot | Geste | Ce qui s'anime |", "|---|---|---|---|"] + [f"| {fr(g['t'],2)} | « {g['mot']} » | {g['geste']} · {p1(G[g['geste']]['nom'])} | {p1(g['anime'])} |" for g in s["gestes"]] + [""]
M += ["## Les gestes\n", "| # | Geste | Départ | Mouvement | Fin |", "|---|---|---|---|---|"] + [f"| {g['id']} | {p1(g['nom'])} | {p1(g['depart'])} | {p1(' '.join(g['mouvement']) if isinstance(g['mouvement'], list) else g['mouvement'])} | {p1(g['fin'])} |" for g in G.values()]
(out / f"prises_et_gestes_{base}.md").write_text("\n".join(M) + "\n", encoding="utf-8")
T = [f"# Raccords : {D['titre']}\n", "Rien ne disparaît : chaque élément devient le suivant. La dernière colonne est le contrat : si elle n'est plus vraie à l'écran, simplifie ou supprime le raccord.\n", "| # | Scène | Moment | Raccord | Ce qui survit et devient | Ce que le débutant comprend | Son |", "|---|---|---|---|---|---|---|"]
T += [f"| {i} | {r['scene']} | {p1(r['moment'])} | `{r['type']}` | {p1(r['devient'])} | {p1(r['comprend'])} | {', '.join('`'+n+'`' for n in r['sons']) or 'muet'} |" for i, r in enumerate(R, 1)]
(out / f"raccords_{base}.md").write_text("\n".join(T) + "\n", encoding="utf-8")

# ---------- fiche ----------
E = lambda s: re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", html.escape(str(s)))
coche = lambda t, c="": f'<label class="c {c}"><input type="checkbox"><span>{t}</span></label>'
essais = lambda n: '<div class="es"><b>Essais</b>' + "".join(f'<label><input type="checkbox">{i}</label>' for i in range(1, n + 1)) + "</div>"
ol = lambda x: "<ol>" + "".join(f"<li>{E(i)}</li>" for i in x) + "</ol>" if isinstance(x, list) else f"<p>{E(x)}</p>"
def geste(g, dejavu):
    if dejavu: return f'<p class="deja">Même geste que plus haut : <a href="#{g["id"]}">{g["id"]} · {E(g["nom"])}</a></p>'
    return (f'<div class="how" id="{g["id"]}"><p class="comme">Comme si {E(g["comme"])}</p><dl><dt>Départ</dt><dd>{E(g["depart"])}</dd><dt>Mouvement</dt><dd>{ol(g["mouvement"])}</dd>'
            f'<dt>Fin</dt><dd>{E(g["fin"])}</dd></dl><p class="no"><b>À éviter :</b> {E(" · ".join(g["erreurs"]))}</p><p class="simple"><b>Trop dur ? Plus simple :</b> {E(g["plus_simple"])}</p></div>')
corps, vu = [], set()
def bord(s, k):
    if not s.get(k): return ""
    b, t = s[k], ("Entrée à filmer", "avant le premier mot") if k == "entree" else ("Sortie à filmer", "après le dernier mot")
    return f'<div class="bord">{coche(f"<b>{t[0]}</b> <em>{t[1]}</em> → {E(b["nom"])}", "gt")}<p>{E(b["comment"])}</p><p class="simple"><b>Si tu n\'y arrives pas :</b> {E(b["secours"])}</p></div>'
faces, voix = [s for s in S if s["type"] == "face"], [s for s in S if s["type"] == "voix"]
ang = D.get("angles", {})
corps.append('<section><h2>Ce que tu tournes</h2><div class="tw"><table><tr><th>Prise</th><th>Contenu</th><th>Type</th><th>Durée</th></tr>' + "".join(f'<tr class="{s["type"]}"><td><b>{s["id"]}</b></td><td>{E(s["contenu"])}</td><td>{"face caméra" if s["type"]=="face" else "voix seule" if s["type"]=="voix" else "carte de fin"}</td><td>{fr(s["duree"])} s</td></tr>' for s in S) +
  f'</table></div><p>Durée ≈ <b>{fr(tot,0)} s</b>. Tu es à l\'écran ≈ <b>{part:.0f} %</b> du temps : le reste, c\'est de l\'animation sur ta voix.</p></section>')
svg = '''<svg viewBox="0 0 270 480" role="img" aria-label="Cadre : visage au centre, mains visibles, zones à laisser vides"><rect width="270" height="480" rx="14" fill="#f4f5f7" stroke="#111" stroke-width="3"/><rect y="0" width="270" height="30" fill="#e8803a" opacity=".28"/><rect y="395" width="270" height="85" fill="#e8803a" opacity=".28"/><rect x="235" y="30" width="35" height="365" fill="#e8803a" opacity=".18"/><circle cx="135" cy="170" r="42" fill="#333"/><path d="M45 395Q50 235 135 225Q220 235 225 395Z" fill="#333"/><circle cx="85" cy="310" r="17" fill="#fff" stroke="#111" stroke-width="3"/><circle cx="185" cy="310" r="17" fill="#fff" stroke="#111" stroke-width="3"/><text x="135" y="85" text-anchor="middle" font-size="15" font-weight="700">vide : gros mot ici</text><text x="135" y="357" text-anchor="middle" font-size="14" fill="#fff">mains visibles</text><text x="135" y="442" text-anchor="middle" font-size="13">zone TikTok : rien</text></svg>'''
corps.append(f'<section><h2>Le cadre</h2><div class="cadre">{svg}<div>' + "".join(coche(E(x)) for x in D["cadre"]) + "</div></div>" + (("<h3>Angles</h3><ul>" + "".join(f"<li><b>{E(k)}</b> : {E(v)}</li>" for k, v in ang.items()) + "</ul>") if ang else "") + "</section>")
corps.append('<section><h2>La règle pour tous les gestes</h2><ul><li><b>Neutre</b> : mains détendues devant le ventre. Tu y reviens entre deux gestes.</li><li>Le geste <b>part sur la première syllabe</b> du mot, il est net, puis tu <b>tiens 0,4 s sans bouger</b> : l\'animation s\'accroche à ta main.</li><li>Regarde l\'objectif, pas tes mains. Tête fixe. Jamais la main devant le visage ou la bouche, sauf pour une entrée ou une sortie.</li><li>Fais-le 3 fois sans parler, puis 3 fois en parlant.</li><li>Un geste raté n\'est pas grave : l\'animation partira sur le mot. <b>Un texte faux, si.</b></li></ul></section>')
if bords: corps.append('<section><h2>Tes entrées et sorties</h2><p>Elles servent à passer d\'un plan à l\'autre. Filme-les <b>dans la même prise</b> que le texte, sans couper.</p><ul>' + "".join(f"<li>{E(b)}</li>" for b in bords) + '</ul><ul><li>Verrouille la mise au point et la lumière : appui long sur l\'écran.</li><li>La main s\'arrête à 3 cm de l\'objectif. Ne touche ni l\'objectif ni le téléphone.</li><li>Finis ton dernier mot, <b>puis</b> fais la sortie. À l\'entrée, commence à parler quand ton visage est dégagé.</li></ul></section>')
for s in faces:
    h = f'<section class="p"><h2>{s["id"]} <small>{E(s["contenu"])} · {fr(s["duree"])} s{" · " + E(s["angle"]) if s.get("angle") else ""}</small></h2><div class="say">« {E(s["texte"])} »</div><p class="ton"><b>Ton :</b> {E(s["ton"])}</p>'
    h += bord(s, "entree")
    h += f'<p><b>Départ :</b> {E(s.get("depart", "mains au neutre, regard caméra."))}</p>'
    for g in s.get("gestes", []):
        k = G[g["geste"]]
        h += '<div class="g">' + coche(f'<b>« {E(g["mot"])} »</b> <em>{fr(g["t"],2)} s</em> → {E(k["nom"])}', "gt") + f'<p class="an">À l\'écran : {E(g["anime"])}</p>' + geste(k, k["id"] in vu) + "</div>"; vu.add(k["id"])
    if not s.get("gestes"): h += "<p>Aucun geste : mains au neutre, tout passe par la voix et le regard.</p>"
    if s.get("immobile"): h += coche(f'<b>À la fin, reste immobile {s["immobile"]} s</b>, sourire, avant de toucher le téléphone')
    h += bord(s, "sortie")
    if s.get("eviter"): h += f'<p class="no"><b>À éviter :</b> {E(" · ".join(s["eviter"]))}</p>'
    corps.append(h + essais(s.get("essais", 3)) + "</section>")
if voix: corps.append('<section><h2>Les voix seules</h2><p>Sans caméra, sans geste. Même pièce, même micro, à 20-30 cm. Texte exact.</p>' + "".join(f'<div class="v"><h3>{s["id"]} <small>{E(s["contenu"])} · {fr(s["duree"])} s</small></h3><div class="say">« {E(s["texte"])} »</div><p class="ton"><b>Ton :</b> {E(s["ton"])}</p>' + (f'<p><b>Pauses :</b> ≈ {fr(s["pauses"])} s en tout. Ne les remplis pas, l\'image joue pendant ce temps.</p>' if s.get("pauses") else "") + essais(s.get("essais", 4)) + "</div>" for s in voix) + "</section>")
if D.get("prononciation"): corps.append('<section><h2>Prononciation</h2><ul class="pr">' + "".join(f"<li><b>{E(k)}</b> → {E(v)}</li>" for k, v in D["prononciation"].items()) + "</ul></section>")
if D.get("bonus"): corps.append('<section><h2>Bonus, si tu as 10 minutes</h2>' + "".join(coche(E(x)) for x in D["bonus"]) + "</section>")
dos = f"~/Documents/video-{D['sujet'].replace('_','-')}"
corps.append(f'<section><h2>L\'ordre de tournage</h2>' + "".join(coche(E(x)) for x in ["Installation : cadre, lumière, micro. Essai de 5 s, réécoute au casque.", "Bagues et montre retirées, ventilateur et clim coupés.", "Tous les gestes à vide, 3 fois.", "Les faces à la suite, sans bouger le pied ni la lumière : " + ", ".join(s["id"] for s in faces) + "."] + (["Les voix seules : " + ", ".join(s["id"] for s in voix) + "."] if voix else [])) + f'<p>Garde <b>tous les essais</b>, un dossier par prise, par exemple <code>~/Downloads/{html.escape(D["sujet"].replace("_"," "))}/P1/</code>. Claude Code les copie ensuite dans <code>{html.escape(dos)}</code> et choisit les meilleurs.</p></section>')
css = '''*{box-sizing:border-box}body{margin:0;background:#fff;color:#14171c;font:18px/1.5 -apple-system,"Segoe UI",Roboto,Arial,sans-serif}main{max-width:820px;margin:auto;padding:20px 18px 90px}h1{font-size:30px;line-height:1.15;margin:8px 0}h2{font-size:25px;margin:0 0 12px}h2 small,h3 small{display:block;font-size:16px;font-weight:500;color:#5b6472}h3{font-size:20px;margin:18px 0 8px}section{border-top:3px solid #14171c;padding:22px 0}.say{font-size:23px;line-height:1.45;font-weight:500;background:#f4f5f7;border-left:7px solid #e8803a;border-radius:8px;padding:16px 18px;margin:12px 0}.say b{color:#b9510d;font-weight:800}.c{display:flex;gap:12px;align-items:flex-start;padding:9px 0;cursor:pointer}input{width:24px;height:24px;flex:none;accent-color:#e8803a;margin:2px 0}.g{border:2px solid #d9dde3;border-radius:12px;padding:8px 16px 14px;margin:14px 0}.bord{border-left:7px solid #14171c;background:#f4f5f7;border-radius:8px;padding:6px 16px 12px;margin:14px 0}.bord p{margin:4px 0 8px}.gt{font-size:20px}.gt em,.bord em{font-style:normal;color:#5b6472;font-size:16px;white-space:nowrap}.an{margin:0 0 10px;color:#5b6472}.comme{font-size:19px;font-weight:700;margin:6px 0}dl{display:grid;grid-template-columns:105px 1fr;gap:6px 12px;margin:8px 0}dt{font-weight:700}dd{margin:0}dd ol,dd p{margin:0;padding-left:0}dd ol{padding-left:22px}.no{color:#8f2a16}.simple{background:#eef7f0;border-radius:8px;padding:8px 12px}.es{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:14px}.es label{display:flex;gap:6px;align-items:center}.tw{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #d9dde3;vertical-align:top}.voix{color:#5b6472}.cadre{display:flex;gap:22px;align-items:center}.cadre svg{width:190px;flex:none}code{background:#f0f1f3;padding:2px 6px;border-radius:5px;overflow-wrap:anywhere}#b{position:sticky;top:0;background:#fff;padding:10px 0;z-index:2;display:flex;gap:12px;align-items:center;font-weight:700}#b div{flex:1;height:10px;background:#e4e7eb;border-radius:9px;overflow:hidden}#b i{display:block;height:100%;width:0;background:#e8803a}@media(max-width:560px){th,td{padding:8px 5px;font-size:15px}td{overflow-wrap:anywhere}td:last-child,th:last-child{white-space:nowrap}.cadre{flex-direction:column;align-items:flex-start}dl{grid-template-columns:1fr;gap:0}dd{margin-bottom:8px}}@media print{#b{display:none}.g,.v,.say{break-inside:avoid}body{font-size:13px}.say{font-size:16px}}'''
js = '''(function(){var K=KEY,b=[].slice.call(document.querySelectorAll("input")),s=[];try{s=JSON.parse(localStorage.getItem(K)||"[]")}catch(e){}function u(){var n=b.filter(function(x){return x.checked}).length;document.querySelector("#b i").style.width=100*n/b.length+"%";document.querySelector("#b span").textContent=n+" / "+b.length;try{localStorage.setItem(K,JSON.stringify(b.map(function(x){return x.checked})))}catch(e){}}b.forEach(function(x,i){x.checked=!!s[i];x.addEventListener("change",u)});u()})()'''.replace("KEY", json.dumps("fiche_" + base + "_" + str(D.get("version", 1))))
f = out / f"fiche_tournage_{base}.html"
f.write_text(f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fiche de tournage : {html.escape(D["titre"])}</title><style>{css}</style></head><body><main><h1>Fiche de tournage : {E(D["titre"])}</h1><p>{E(D["idee"])}</p><div id="b"><div><i></i></div><span></span></div>{"".join(corps)}</main><script>{js}</script></body></html>', encoding="utf-8")
for x in (f, out / f"prises_et_gestes_{base}.md", out / f"raccords_{base}.md", out / f"sfx_{base}.md"): print("->", x)
