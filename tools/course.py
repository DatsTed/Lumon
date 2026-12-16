"""Fabrique game/course/index.html à partir du jeu compilé de High & Rouillé (le mode course, joué dans Lumons).

Usage : python tools/course.py [chemin vers le game/index.html de High & Rouillé]
Par défaut : ../High & Rouille/Rouille-et-Gloire/game/index.html (v2.16).
On ajoute lumons-tete.js tout en haut (sauvegarde rangée à part), lumons-course.js tout en bas (lance la course
sur l'Autoroute d'Ardenval et renvoie le résultat à Lumons), et on retire le manifeste et le service worker du jeu
d'origine (Lumons a les siens)."""
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, '..', '..', 'High & Rouille', 'Rouille-et-Gloire', 'game', 'index.html')
OUT = os.path.join(ICI, '..', 'game', 'course', 'index.html')
s = open(SRC, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
rep('<link rel="manifest" href="manifest.webmanifest">', '')
i = s.index('<head>') + len('<head>')
s = s[:i] + '\n<script src="lumons-tete.js"></script>' + s[i:]
j = s.rindex('<script>if(\'serviceWorker\' in navigator')
k = s.index('</script>', j) + len('</script>')
s = s[:j] + '<script src="lumons-course.js"></script>' + s[k:]
open(OUT, 'w', encoding='utf-8', newline='\n').write(s)
print('game/course/index.html : %d Ko' % (len(s.encode('utf-8')) // 1024))
