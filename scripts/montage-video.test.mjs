import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SKILL = fileURLToPath(new URL('../plugins/sidy-video/skills/montage-video-sidy/', import.meta.url));
const EXEMPLE = JSON.parse(readFileSync(join(SKILL, 'assets/dossier_exemple.json'), 'utf8'));

// Lance dossier.py sur l'exemple, modifié par `change`, dans un dossier temporaire.
function lance(change = () => {}) {
  const dossier = structuredClone(EXEMPLE);
  change(dossier);
  const sortie = mkdtempSync(join(tmpdir(), 'video-'));
  const fichier = join(sortie, 'dossier.json');
  writeFileSync(fichier, JSON.stringify(dossier));
  const r = spawnSync('python3', [join(SKILL, 'scripts/dossier.py'), fichier], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  return { code: r.status, texte: r.stdout + r.stderr, sortie };
}
const raccord = (d, scene) => d.raccords.find((r) => r.scene === scene);

test("l'exemple passe et produit les quatre fichiers", () => {
  const { code, texte, sortie } = lance();
  assert.equal(code, 0, texte);
  for (const f of ['fiche_tournage_exemple_dns_p1.html', 'prises_et_gestes_exemple_dns_p1.md', 'raccords_exemple_dns_p1.md', 'sfx_exemple_dns_p1.md']) {
    assert.ok(existsSync(join(sortie, f)), f);
  }
});

test('un changement de plan sans transition est refusé, sans rien écrire', () => {
  const { code, texte, sortie } = lance((d) => { d.raccords = d.raccords.filter((r) => r.scene !== 'P2 → FIN'); });
  assert.equal(code, 1);
  assert.match(texte, /P2 → FIN : aucun effet de transition/);
  assert.ok(!existsSync(join(sortie, 'fiche_tournage_exemple_dns_p1.html')));
});

test('deux gestes trop rapprochés sont refusés', () => {
  const { code, texte } = lance((d) => { d.scenes[0].gestes[1].t = 1.4; });
  assert.equal(code, 1);
  assert.match(texte, /infaisable/);
});

test('un objet peut se transformer d\'une scène à l\'autre (morph)', () => {
  const { code, texte } = lance((d) => { raccord(d, 'P1 → L1').type = 'morph'; });
  assert.equal(code, 0, texte);
});

test('les entrées et sorties sont absentes par défaut, affichées si la vidéo en a une', () => {
  const lit = (s) => readFileSync(join(s, 'fiche_tournage_exemple_dns_p1.html'), 'utf8');
  assert.doesNotMatch(lit(lance().sortie), /Tes entrées et sorties/);
  const avec = lance((d) => {
    raccord(d, 'P1 → L1').type = 'handCover';
    d.scenes[0].sortie = { nom: 'main sur l\'objectif', comment: 'avance la paume', secours: 'zoom' };
  });
  assert.equal(avec.code, 0, avec.texte);
  assert.match(lit(avec.sortie), /Tes entrées et sorties/);
});
