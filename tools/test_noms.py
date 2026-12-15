"""Collisions de noms globaux entre fichiers JS (sans navigateur).

Le jeu charge tous ses scripts dans la même page : une fonction déclarée dans deux fichiers,
ou une entrée NPC.x posée dans deux fichiers, écrase silencieusement la première.
Aussi : deux cartes au même identifiant, deux succès à la même clé.
(v4.1 : « jefTalk » de Malines avait remplacé celui du champion de l'arène des Éoliennes.)
Usage : python tools/test_noms.py"""
import os, re, glob, sys, collections
sys.stdout.reconfigure(encoding='utf-8')
RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'js')
VOULUS = {'bagScreen'}   # surcharges volontaires (systemes/sac.js remplace core/menus.js)
fonc, npc = collections.defaultdict(set), collections.defaultdict(set)
for f in glob.glob(os.path.join(RAC, '**', '*.js'), recursive=True):
    s = open(f, encoding='utf-8').read(); r = os.path.relpath(f, RAC).replace('\\', '/')
    for n in re.findall(r'(?:^|[;}\n ])(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(', s): fonc[n].add(r)
    for n in re.findall(r'\bNPC\.(\w+)\s*=(?!=)', s): npc[n].add(r)
cartes, succes = collections.defaultdict(list), collections.defaultdict(list)
for f in glob.glob(os.path.join(RAC, '**', '*.js'), recursive=True):
    s = open(f, encoding='utf-8').read(); r = os.path.relpath(f, RAC).replace('\\', '/')
    for n in re.findall(r"\b(?:makeMap|room)\('(\w+)'", s): cartes[n].append(r)
    blocs = re.findall(r'Object\.assign\(ACH,\{(.*?)\}\);', s, re.S) + re.findall(r'const ACH=\{(.*?)\};', s, re.S)
    for bl in blocs:
        for n in re.findall(r'(?:^|,)\s*(\w+):\[', bl): succes[n].append(r)
ko = [('fonction', n, sorted(v)) for n, v in fonc.items() if len(v) > 1 and n not in VOULUS]
ko += [('carte', n, v) for n, v in cartes.items() if len(v) > 1]
ko += [('succès', n, v) for n, v in succes.items() if len(v) > 1]
ko += [('NPC', n, sorted(v)) for n, v in npc.items() if len(v) > 1]
for k in ko: print('  KO ', *k)
print('%d fonctions, %d entrées NPC, %d cartes, %d succès : %d collision(s)' % (len(fonc), len(npc), len(cartes), len(succes), len(ko)))
print('%d/1 vérifications OK' % (0 if ko else 1))
sys.exit(1 if ko else 0)
