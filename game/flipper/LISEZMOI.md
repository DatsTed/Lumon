# Flipper Lumidex (Smile and Eat de Jalal, Jourdanfritte)

Flipper 2D écrit pour Lumons (v5.4), qui remplace l'ancien flipper repris de High & Rouillé. Boucle de jeu des flippers « à capture » : on allume un mode avec un tir, on le lance dans le trou du centre (le KOT). Tout est original : noms, dessins, sons, musique.

## Comment il s'ouvre
- La borne est dans le coin du Smile and Eat (case 9,1), construite par `buildFlipper()` dans `js/systemes/flipper.js` ; d'autres bornes sont dans les Maisons des Lumons (`flipBorneLoin`, `js/world/aventure.js`).
- `flipBorne()` fait parler Jalal, puis `flipperOpen()` ouvre `flipper/index.html` dans une iframe en plein écran. La boucle du jeu est en pause (`FLIP.on`).
- Le flipper parle au jeu par `window.parent.LUMPIN` (`js/hote.js`, objet `HOTE`). Ouvert seul, il tourne en démo (parties gratuites, rien n'est donné).
- La progression (`DATA` : record, Lumidex du flipper, région) est rangée dans la sauvegarde du jeu, `S.flipper.arc` (`v:2`).

## Les fichiers (`js/`, dans l'ordre de chargement)
- `donnees.js` : les 8 régions et leurs Lumons sauvages (tirés des vraies tables du jeu), `ESP` (nom, type, évolution).
- `moteur.js` : physique (`PB`) : segments, cercles, flippers, capteurs, 10 sous-pas par image ; rampes et boucles = chemins (la bille quitte la physique).
- `table.js` : la géométrie (`TB`, `construireTable`), symétrique autour de x = 150.
- `hote.js` : le lien avec le jeu (`HOTE`).
- `sons.js` : bruitages synthétisés, jingles, deux airs originaux (`SON`).
- `jeu.js` : les règles (`J`, modes, Friterie, boss, Laïka, bille sauvée, TILT, fin de partie). Minuteries en temps de jeu (`plus`).
- `dessin.js` : le rendu (couche fixe par région, couche « en l'air » des rampes, tableau à points `bandeau`).
- `ui.js` : écrans (titre, Comment jouer, Lumidex, pause, fin), commandes (moitiés d'écran, clavier, manette), boucle `tourne`.

## Les règles
- Rampe gauche ×3 puis KOT : CAPTURE. Silhouette à 6 tuiles (bumpers, rampes et boucles en dévoilent une), puis le Lumon descend au centre : 3 coups. Vraie capture par `LUMPIN.capture` (3 par jour de jeu, ensuite relâché).
- Rampe droite ×3 puis KOT : ÉVOLUTION d'un Lumon attrapé au flipper : 3 Speculoos sur la table, puis KOT.
- Boucles ×2 puis KOT : VOYAGE (région suivante).
- KOT sans rien d'allumé : la Friterie (au plus toutes les 15 s).
- 3 captures ou évolutions : le Grand Kétosaure, multibille, 6 coups, un œuf rare (`LUMPIN.palier(3)`, une fois par partie).
- F-R-I-T (les flippers déplacent les lettres) : sphère ×1, ×2, ×3, ×5. L-U-M : bonus de fin de bille ×2…×5.
- Laïka (boucles, bumpers) : renvoie la bille tombée dans la sortie du côté du dernier flipper touché.
- Coup d'adresse : au lancement, la lettre qui clignote (+20 000). Bille sauvée au début de chaque bille et de chaque mode. Trois secousses en 5 s : TILT.
- Fin : Jalal rachète les tickets, 1 € par 20 000 points (40 € au plus).

## Tests
- `tools/test_flipper.py` (dans le vrai jeu, 33 vérifications) ; `tools/vrai3d.py flipper` (captures en vrai rendu).
