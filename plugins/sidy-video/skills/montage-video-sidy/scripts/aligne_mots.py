#!/usr/bin/env python3
"""Pose le TEXTE EXACT du script sur les temps entendus par whisper -> src/words.ts (temps locaux à chaque scène).
Usage : python aligne_mots.py scenes.json montage/src/words.ts
scenes.json :
{"P1": {"texte": "Tu tapes un nom. …",                # texte exact (textes_*.md)
        "transcription": "montage_src/transcripts/P1_IMG_0001.json",
        "debut": 1.55, "fin": 11.30,                    # fenêtre gardée dans le rush = coupes de prepare_*.sh
        "corrections": {"0": 0.13}}}                    # facultatif : indice du mot -> temps local mesuré à la main
Les chemins sont relatifs au dossier courant."""
import difflib, json, re, sys, unicodedata
from pathlib import Path

if len(sys.argv) != 3: sys.exit(__doc__)
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())

def recolle(ws):  # « l » + « 'envoie », « pré » + « -signée »
    o = []
    for w in ws:
        if o and w["w"][:1] in ("'", "’", "-") and len(w["w"]) > 1: o[-1] = {**o[-1], "w": o[-1]["w"] + w["w"], "e": w["e"]}
        else: o.append(dict(w))
    return o

def aligne(script, ent):
    n, m = len(script), len(ent)
    sim = [[difflib.SequenceMatcher(None, norm(a), norm(b["w"])).ratio() for b in ent] for a in script]
    D = [[-0.5 * (i + j) for j in range(m + 1)] for i in range(n + 1)]
    B = [[1 if j == 0 else 2 for j in range(m + 1)] for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            s = sim[i-1][j-1]
            D[i][j], B[i][j] = max((D[i-1][j-1] + (2*s - 0.8 if s > 0.45 else -0.9), 0), (D[i-1][j] - 0.5, 1), (D[i][j-1] - 0.5, 2))
    i, j, sur, place = n, m, {}, {}
    while i or j:
        k = B[i][j] if i and j else (1 if i else 2)
        if k == 0:
            (sur if sim[i-1][j-1] > 0.45 else place)[i-1] = j-1
            i, j = i-1, j-1
        elif k == 1: i -= 1
        else: j -= 1
    return sur, place  # reconnus ; mal entendus mais à la même place

res, alerte = {}, False
for sid, c in json.loads(Path(sys.argv[1]).read_text()).items():
    ent = [w for w in recolle(json.loads(Path(c["transcription"]).read_text())["words"]) if c["debut"] - 0.05 <= w["s"] <= c["fin"]]
    mots = []
    for t in c["texte"].replace("…", "… ").split():
        if re.search(r"\w", t): mots.append(t)
        elif mots: mots[-1] += "\u00a0" + t  # « ? », « : » collés au mot précédent
    if not ent: sys.exit(f"{sid} : aucun mot entendu entre {c['debut']} et {c['fin']} s")
    sur, place = aligne(mots, ent); tous = {**place, **sur}
    t = [round(ent[tous[i]]["s"] - c["debut"], 3) if i in tous else None for i in range(len(mots))]
    e = [round(ent[tous[i]]["e"] - c["debut"], 3) if i in tous else None for i in range(len(mots))]
    for i, v in c.get("corrections", {}).items(): t[int(i)], e[int(i)] = float(v), None
    ok = [i for i, x in enumerate(t) if x is not None]
    if not ok: sys.exit(f"{sid} : aucun mot du script reconnu, mauvais fichier ?")
    for i in range(len(mots)):
        if t[i] is None:
            g = max((k for k in ok if k < i), default=None); d = min((k for k in ok if k > i), default=None)
            t[i] = max(0, t[d] - 0.25*(d-i)) if g is None else t[g] + 0.25*(i-g) if d is None else t[g] + (t[d]-t[g])*(i-g)/(d-g)
    for i in range(1, len(t)): t[i] = max(t[i], t[i-1] + 0.03)
    for i in range(len(t)):
        suiv = t[i+1] if i + 1 < len(t) else t[i] + 0.5
        e[i] = min(e[i] if e[i] and e[i] > t[i] else suiv, suiv if i + 1 < len(t) else 1e9)
    part = len(sur) / len(mots); alerte |= part < 0.8
    print(f"{sid} : {len(sur)}/{len(mots)} mots reconnus" + ("  <-- À VÉRIFIER" if part < 0.8 else ""))
    if place: print("   entendu autrement : " + ", ".join(f"{mots[i]} ← {ent[j]['w']}" for i, j in sorted(place.items())))
    res[sid] = {"dur": round(c["fin"] - c["debut"], 3), "words": [{"w": w, "t": round(a, 3), "e": round(b, 3)} for w, a, b in zip(mots, t, e)]}
Path(sys.argv[2]).write_text("// Généré par aligne_mots.py : texte exact, temps réels, LOCAUX à chaque scène (s). Corrige scenes.json, pas ce fichier.\n"
    "export type Word = { w: string; t: number; e: number };\nexport const WORDS_BY_SCENE: Record<string, { dur: number; words: Word[] }> = " + json.dumps(res, ensure_ascii=False, indent=1) + ";\n")
print("->", sys.argv[2]); sys.exit(2 if alerte else 0)
