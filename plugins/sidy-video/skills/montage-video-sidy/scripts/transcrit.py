#!/usr/bin/env python3
"""Transcrit mot à mot des rushes et des voix (faster-whisper medium, français, tout en local).
Usage : python transcrit.py <fichier_ou_dossier> [...] --sortie montage_src/transcripts
Écrit un JSON par fichier ({file, words:[{w,s,e,p}]}) et RESUME.md (texte, pauses, mots incertains).
Passage douteux : --passage 12.0 15.5 (un seul fichier) retranscrit cette fenêtre isolée, sans rien écrire."""
import argparse, json, subprocess, sys
from pathlib import Path

EXT = {".mov", ".mp4", ".m4a", ".wav", ".mp3", ".aac"}
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("sources", nargs="+"); ap.add_argument("--sortie", default="montage_src/transcripts")
ap.add_argument("--modele", default="medium"); ap.add_argument("--passage", nargs=2, type=float)
a = ap.parse_args()
try:
    import numpy as np
    from faster_whisper import WhisperModel
except ImportError:
    sys.exit("faster-whisper absent : python3 -m venv .venv && .venv/bin/pip install faster-whisper, puis .venv/bin/python transcrit.py …")

fichiers = []
for s in map(Path, a.sources):
    if not s.exists(): sys.exit(f"Introuvable : {s}")
    fichiers += sorted(f for f in s.rglob("*") if f.suffix.lower() in EXT) if s.is_dir() else [s]
if not fichiers: sys.exit("Aucun fichier audio ou vidéo.")
if a.passage and len(fichiers) != 1: sys.exit("--passage : donne un seul fichier.")

def audio(p):
    win = ["-ss", str(a.passage[0]), "-to", str(a.passage[1])] if a.passage else []
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", *win, "-i", str(p), "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)

m = WhisperModel(a.modele, device="cpu", compute_type="int8")
def mots(p):
    segs, _ = m.transcribe(audio(p), language="fr", word_timestamps=True, beam_size=5, vad_filter=False)
    d = a.passage[0] if a.passage else 0
    return [{"w": w.word.strip(), "s": round(w.start + d, 3), "e": round(w.end + d, 3), "p": round(w.probability, 2)} for s in segs for w in s.words]

if a.passage:
    print(" ".join(f"{w['w']}@{w['s']}({w['p']})" for w in mots(fichiers[0]))); sys.exit()
out = Path(a.sortie); out.mkdir(parents=True, exist_ok=True)
res = ["# Transcriptions\n"]
for f in fichiers:
    nom = f"{f.parent.name}_{f.stem}".replace(" ", "_"); js = out / f"{nom}.json"
    ws = json.loads(js.read_text())["words"] if js.exists() else mots(f)
    js.write_text(json.dumps({"file": str(f), "words": ws}, ensure_ascii=False, indent=1))
    if not ws: res.append(f"## {nom}\n- aucune parole\n"); continue
    pauses = [f"{b['s']-x['e']:.2f} s après « {x['w']} » ({x['e']:.2f})" for x, b in zip(ws, ws[1:]) if b["s"] - x["e"] > 0.25]
    flous = [f"{w['w']} ({w['p']})" for w in ws if w["p"] < 0.5]
    res.append(f"## {nom}\n- parole : {ws[0]['s']:.2f} → {ws[-1]['e']:.2f} s\n- texte : {' '.join(w['w'] for w in ws)}\n- pauses : {' ; '.join(pauses) or 'aucune'}\n- incertains : {', '.join(flous) or 'aucun'}\n")
    print(nom, "ok", flush=True)
(out / "RESUME.md").write_text("\n".join(res))
