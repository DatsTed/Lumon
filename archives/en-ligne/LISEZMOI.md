# Mode en ligne (mis de côté en v2.8)

Retiré du jeu à la demande de Ted (v2.8) : il ne servait pas encore et alourdissait le jeu.

- `reseau.js` : l'ancien module complet (v2.2 à v2.7) : joueurs en direct (`room`), Salon des Dresseurs à Bruxellia,
  discussion libre avec les Voyageurs et Luciole via Claude (`sample`), sauvegarde en ligne (`db` + `user`), bouton « Réseau ».
- `test_reseau.py` : son test (faux Claude, deux joueurs en direct).

Ce qui reste dans le jeu, hors ligne : `game/js/systemes/voyageurs.js` (Margaux, Idriss, Elsa, qui se promènent librement,
duels, échanges, cadeaux ; la chambre et Luciole). Les données de sauvegarde `S.reseau` sont gardées telles quelles.

Pour remettre le mode en ligne : recharger `reseau.js` à la place de `voyageurs.js` dans `game/index.html`
(attention : `voyageurs.js` reprend une partie de son code, les deux ne doivent pas être chargés ensemble).
