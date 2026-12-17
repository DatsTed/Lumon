# Journal de vérification — versions 1.0, 1.1 et 2.0 (nuit du 28 novembre 2026)

Tout ce qui a été trouvé pendant le check-up complet du jeu (chapitres 1 à 5, flipper), et ce qui en a été fait.
Légende : **corrigé** · **réglé** (choix d'équilibrage) · **noté** (pas un bug, ou à voir avec de vraies mains).

## Comment le jeu a été passé au peigne fin
- **Tous les tests existants** relancés : partie complète, histoire, chapitres 4 et 5, combats, liens/Ranch, flipper, confort.
- **Nouvel audit des données** (`tools/test_audit.py`) :
  - les 31 espèces : types, stats, évolutions, attaques apprises, Lumidex, étymologies, modèles 3D ;
  - les 36 attaques : type, précision, PP, effet visuel ;
  - tous les objets : nom, description, icône, poche du sac ;
  - toutes les espèces et tous les objets écrits en dur dans le code ;
  - tous les dresseurs : équipe, récompense ;
  - les textes d'objectif à chaque étape de l'histoire ;
  - **les 65 arrivées sur une carte** : pas d'arrivée dans un mur, et une sortie toujours atteignable (anti-blocage).
- **Nouveau « bot bavard »** (`tools/test_bavard.py`) : il parle à **tous les PNJ** et lit **tous les panneaux** de toutes les cartes, à trois moments de l'histoire (début, fin du chapitre 3, fin du chapitre 5). Il a fait **774 interactions** et relève les erreurs JavaScript, les blocages et les textes cassés (« undefined », « NaN »…).
- **Tour en vrai rendu 3D** (`tools/vrai3d.py tour`) des 12 lieux de la carte du monde : aucune erreur.

## Bugs et incohérences trouvés

| # | Où | Problème | Gravité | Ce qui a été fait |
|---|---|---|---|---|
| 1 | Flipper | **Lucinelle se capturait au flipper**, alors que le Lumidex dit qu'elle « ne naît que d'un œuf confié par quelqu'un qui te fait vraiment confiance » (Luciole). L'œuf mythique des 100 000 points était aussi une Lucinelle chromatique. | Incohérence d'histoire | **Corrigé** : plus de Lucinelle au flipper. À la place : des starters (rareté 4-5) et un chromatique rare (rareté 6). |
| 2 | Flipper | **Trop généreux** : la rareté 4 (environ 1 chasse sur 15 à 20) donnait un **chromatique**. Les captures « d'arcade » avaient 3 stats parfaites et le Légendaire (chromatique, 4 stats parfaites) ressortait **à chaque fois** qu'on mettait 3 billes dans la tour. Aucune limite de captures. Le flipper devenait la meilleure façon d'avoir des chromatiques et des Lumons parfaits. | Équilibrage | **Réglé**, voir plus bas. |
| 3 | Lumidex | Les 6 Lumons de Liègenoir (Ratoir, Perronrat, Tchantchou, Smogule, Lucinelle, Cokelin) n'avaient **pas de « D'où vient son nom ? »** dans le Lumidex. Les 21 autres l'avaient. | Contenu manquant | **Corrigé** : 6 étymologies écrites (le Perron, Tchantchès, le smog, Luciole…). |
| 4 | Combat | Quand ton Lumon tombe K.O., le choix du suivant ne vérifiait pas la réponse. Une réponse vide (fermeture forcée de la liste) faisait **planter le combat** (écran figé). Un joueur ne peut normalement pas fermer cette liste. Le bot, lui, l'a fait. | Plantage possible | **Corrigé** : la liste se rouvre tant qu'aucun Lumon valide n'est choisi. |
| 5 | Outils | `tools/test.py` plantait sous Windows (caractère ★ dans la console). `tools/test_flipper.py` plantait quand un texte était coupé au milieu d'un emoji. | Outils de test | **Corrigé**. |
| 6 | Doc | `ETAT-DU-PROJET.md` disait « Bruxellia avant le Jour 200 ». Dans le jeu, c'est **le Jour 25** (Younes, la Prof et l'objectif sont d'accord entre eux). | Doc périmée | **Corrigé** (doc). |
| 7 | Code | `ketoRandom()` (Kétosaures qui surgissent au hasard sur la Route 1) n'est **plus jamais appelée** : les embuscades cachées l'ont remplacée. Idem `nwIxCineOld()` et `trameHistoire()`. | Code mort, sans effet | **Noté** (inoffensif). `trameHistoire` est remplacée par la voie d'Alex dans le chapitre 6. |
| 8 | Lumidex | Les formes évoluées des Lumons des boss (Noctilumière, Sambrazor, Givrâlpha, Krakamiral) ne sont pas dans le Lumidex. C'est voulu : on ne peut pas les capturer. | — | **Noté**. |
| 9 | Combat | Un Lumon qui ne connaît que des attaques Normal ne peut pas toucher Smogule (Spectre). Le bot y est resté coincé longtemps. Un joueur change d'attaque ou de Lumon. | — | **Noté** (déjà dans la liste « à vérifier » : Smogule de Lambert). |

**Ce que le bot n'a pas trouvé** (bonne nouvelle) :
- aucune erreur JavaScript en parlant à tout le monde, à aucun moment de l'histoire (hors bug n° 4) ;
- aucun texte cassé (« undefined », « NaN ») ;
- aucune arrivée de carte dans un mur ou sans sortie ;
- aucune espèce, attaque ou objet manquant.

## Nouvel équilibrage du flipper
Le but : que le flipper reste **un plaisir à côté de l'aventure**, pas la meilleure façon de progresser.
- **3 vraies captures par jour de jeu**. Un jour de jeu dure 40 minutes. Ensuite, les Lumons tapés « retournent dans la machine » : on garde les points et les tickets, mais pas le Lumon. Le compteur « 🎯 Captures du jour : x/3 » est affiché en haut du flipper. Jalal l'explique.
- **Le Légendaire de la tour dort 5 jours** (environ 3 h 20 de jeu) après chaque sortie. Pendant ce temps, la tour libère un starter normal, avec 1 stat parfaite.
- **Les Lumons attrapés ont 5 à 8 niveaux de moins que ton meilleur Lumon** (avant : 1 à 4). Il faut les entraîner.
- **Les chromatiques** ne sortent plus qu'en Ultra rare (rareté 6, environ 1 chasse sur 300) et avec le Légendaire.
- Les captures « d'arcade » ont **2 stats parfaites** (avant : 3).
- Ce qui ne change pas :
  - la 1ʳᵉ partie est offerte, puis 3 Lumisphères (24 €) la partie ;
  - les tickets rapportent au plus 20 € par partie, donc le flipper ne fait **pas gagner d'argent**.

## À vérifier avec de vraies mains (pas vérifiable par les bots)
- Flipper au doigt sur téléphone : vitesse, taille des flippers, lisibilité du compteur de captures.
- Son et musique, manette Bluetooth.
- Rythme réel du jeu : 3 captures par jour au flipper, est-ce que ça donne encore envie d'y revenir ?

## Version 1.1 : chapitres 6 et 7
Écrits cette nuit, puis passés aux mêmes contrôles que le reste du jeu.
- **`tools/test_chapitre6.py`** joue les deux chapitres de bout en bout, en **35 vérifications** :
  - Route 6, Givrâle, Namuroc, l'appel d'Alex ;
  - la joute d'échasses (jouée par un bot), Théo, le téléphérique, Snow ;
  - les herses (mauvais ordre puis bon ordre), Grognon ;
  - Route 7, Captain, le piège, Bastognac, Hélène, le code de la Fondation (faux puis juste), la Directrice, Prismalis ;
  - les défaites (Maison des Lumons la plus proche), la carte du monde, la sauvegarde.
- **Audit** : 40 espèces, 41 attaques, 49 objets, 44 cartes, 21 dresseurs, **88 arrivées de cartes** vérifiées (aucune dans un mur, toujours une sortie).
- **Bot bavard** : il parle aussi à tous les PNJ à la fin du chapitre 7.
- **Captures en vrai 3D** des 17 nouveaux lieux (`tools/vrai3d.py ch67`) : aucune erreur.

| # | Où | Problème trouvé pendant l'écriture | Ce qui a été fait |
|---|---|---|---|
| 10 | Bastognac, Route 7 | Le sol « neige » réutilisait le carrelage des intérieurs : en vrai 3D, la neige ressemblait à un carrelage mauve. | **Corrigé** : nouvelle case de neige (`'S'`) avec sa propre texture blanche. |
| 11 | Namuroc, Citadelle, Bastognac | Panneaux (escargots, téléphérique, la Noix) posés une case à côté de l'objet : on ne pouvait pas les lire. | **Corrigé** avant publication (vérifié par le bot bavard). |
| 12 | Fondation | Les indices du code étaient derrière la porte qu'ils servent à ouvrir. | **Corrigé** : ils sont sur la cloison et le bureau de l'entrée. |
| 13 | Chapitre 5 | L'objectif de fin disait « La suite bientôt ». | **Corrigé** : il mène maintenant à la Route 6. |

## Ranch et couveuses (vérification demandée par Ted)
- Le Ranch était déjà couvert par `tools/test_lot5.py` (enclos, couveuse, nid du jour, boutique, éclosion ×2, 41 vérifications) et par le bot bavard (tous les panneaux et PNJ du Ranch et de la ferme). J'ai relu tout le code du Ranch en plus.

| # | Où | Problème | Gravité | Ce qui a été fait |
|---|---|---|---|---|
| 14 | Ranch (enclos) et Pension de Mamie Rose | **On pouvait confier Laïka** à un enclos ou à la Pension. Elle quittait alors l'équipe : plus de monture, plus de caresses, et elle disparaissait des scènes où elle compte. Le PC, lui, l'interdisait déjà. | Bug | **Corrigé** : Laïka est grisée dans les deux listes. Une ancienne sauvegarde où elle est restée dans un enclos ou à la Pension la ramène en tête d'équipe au chargement. |

**Nouveau : une couveuse partout.** Il y en a une dans chacune des 7 Maisons des Lumons et dans le labo de la Prof. Elles sont toutes **reliées à la couveuse du Ranch**, comme le PC : on dépose un œuf à Charleroc, on le reprend (ou on le fait éclore) à Bastognac. Il y a 4 places, les œufs avancent à chaque pas, et les œufs déposés se voient sous le dôme de chaque couveuse. À la première utilisation, l'infirmière (ou la Prof) explique le principe.
Test : `tools/test_ranch.py` (12 vérifications).

## Version 2.0 : chapitres 8 à 10, le jeu complet
- **`tools/test_fin.py`** joue la fin du jeu de bout en bout, en **36 vérifications** :
  - Route 8, Gandoux, la Comtesse, le Gala, le coffre, Brutus, le panneau rendu (Agnelys) ;
  - Route 9, la Côte, la pêche à la crevette (jouée par un bot), Jef, Captain, le cargo, Visser ;
  - Nour, Dolba, le Conseil des Quatre (grilles), le Président-Champion, l'épilogue, le générique, l'après-jeu, la sauvegarde.
- **Audit** : 50 espèces, 44 attaques, 53 objets, 55 cartes, 28 dresseurs, **114 arrivées de cartes** vérifiées.
- **Bot bavard** : il parle à tous les PNJ à la fin du chapitre 7 et après la Ligue.
- **Captures en vrai 3D** des 16 nouveaux lieux et du générique (`tools/vrai3d.py fin`).

| # | Où | Problème trouvé pendant l'écriture | Ce qui a été fait |
|---|---|---|---|
| 15 | Ligue, Champion | Le combat du Champion utilisait une fonction (`dope`) qui n'existe que dans la scène du Baron : **le combat final ne se lançait pas**. Le test de la fin l'a vu tout de suite. | **Corrigé** : le Champion a sa propre fonction (Lumons « traités à l'Éclat », un peu moins forts que ceux du Baron, pour rester juste). |
| 16 | Écran titre, succès | Une apostrophe mal échappée (« l'aventure », « d'Ardenval ») cassait le chargement du jeu. | **Corrigé** avant publication (vu par l'audit). |
| 17 | Arène de Jef | Les éoliennes de la salle étaient à la taille de celles de la mer : elles traversaient tout l'écran. | **Corrigé** : réduites (vu en vrai 3D). |
| 18 | Tests | Le pilote automatique des tests joue toujours la 1ʳᵉ attaque : il perdait contre le Masque (Spectre) et le Président, même avec une équipe niveau 68. | **Noté** : ce n'est pas un bug du jeu (un joueur choisit ses attaques). Les tests rangent les attaques de la plus forte à la plus faible et retentent une fois après une défaite. |

## v5.4 (Flipper Lumidex) — 17 décembre 2026
Demande de Ted : revoir le flipper (les flèches CAPTURE / ÉVOLUTION étaient décoratives, « on comprend rien »), ou le refaire à neuf pour retrouver la sensation des flippers à capture, avec l'humour du jeu. Choix : tout refaire (l'ancien flipper était celui de High & Rouillé, conçu pour des voitures).
- Conception : boucle « allumer un mode avec un tir, le lancer dans le trou du centre » (KOT), modes CAPTURE / ÉVOLUTION / VOYAGE, machine à sous (Friterie), boss en multibille, montée de sphère par les couloirs du haut, sauveur de bille (Laïka). Noms, dessins, sons et musique sont originaux (fanfare de ducasse), aucune image ni nom d'une autre licence ; la bille est une bille-marbre à étoile (pas de bille rouge et blanche).
- Géométrie réglée au banc d'essai : carte des tirs (bille posée sur chaque flipper, 18 positions × 2 vitesses) puis bouches des rampes élargies pour être atteignables (flipper droit → rampe gauche, flipper gauche → rampe droite, bouts de flipper → boucles) ; Lumon sauvage déplacé au centre (il était caché entre les bumpers) ; KOT moins gourmand (Friterie au plus toutes les 15 s).
- Bugs trouvés par le robot et corrigés : nom `boucle` en double (la boucle de jeu écrasait la boucle de la table), ping-pong sans fin entre les deux slingshots (parties bloquées 900 s), entrée de rampe qui téléportait la bille.
- Robot qui joue au hasard (6 parties) : 70 à 200 s par partie, 4 à 21 rampes, une capture dans 4 parties sur 6, aucune bille hors de la table, aucune erreur. Un humain qui vise fera mieux : équilibrage à confirmer.
- `tools/test_flipper.py` : 33/33 (borne, Jalal, titre, aide au premier lancement, vrais tirs vers les rampes, capture réelle, évolution, voyage, Friterie, boss et œuf, Laïka, bille sauvée, TILT, quota, fin et euros, sauvegarde, Lumidex, rejouer, 2 parties de robot, quitter, œufs chez Jalal).
- Vrai rendu (`tools/vrai3d.py flipper`) : borne, titre, aide, partie, capture (silhouette puis Lumon), évolution, boss, Liègenoir, Lumidex, fin, avec les vraies images 3D des Lumons ; aucune erreur.
- Batterie : test_flipper 33/33, test_v53 25/25, test_v52 11/11, test_v25 40/40 (après correction ci-dessous), test_audit 3/3, test_noms 1/1, test_confort sans erreur, test_combats 11/11, test_ponts 6/6, test_histoire 20/20, test_fin 36/36, test_bavard 11/11, test.py 7/7.
- Trouvé par test_v25 : la page des notes de mise à jour dépassait l'écran (un onglet par version, une soixantaine). Corrigé : 8 onglets à la fois, ‹ › pour les plus anciennes.
- Pas vérifié : le toucher réel (moitiés d'écran, lanceur), le son et la musique, la difficulté pour un humain, la fluidité sur un vieux téléphone.

## v5.3 (Retours de partie) — 17 décembre 2026

Ted a fait jouer Claude à Lumons dans le navigateur intégré ; ses retours sont dans `docs/RETOURS-PARTIE-CLAUDE.md`. Cette version applique la liste « À modifier pour la suite ».

**Fait** (`js/systemes/partie-test.js`) : errants qui s'écartent et jamais devant une porte ; AUTO en pause sous 25 % de PV ; chance de capture affichée et bonus de statut ; revanche visible (phrase, icône VS, proposition en parlant) ; astuce objet tenu ; Sbire Kétosaure annoncé par le Scout Jules et Terrilou N.6 ; « Manette connectée » au premier vrai appui ; mode pilote `?pilote` gardé.
Puis, signalés par Ted avec des captures : le pont-levis de la Route 4 qu'on ne pouvait plus traverser vers le sud après un rechargement (barrière invisible restée solide) ; le bouton « Passer (test) » sans effet au doigt (calque `#bhud` qui laisse passer les touchers) et absent des combats en 2 contre 2, qu'on ne pouvait pas quitter ; l'écran du téléphone qui se mettait en veille en plein combat auto (API Wake Lock). Et deux restes trouvés par `test_audit` : effets visuels de Griffe draconique et Piqué du dragon, arrivée de l'autoroute sur une case libre.

Le bot bavard a trouvé un blocage causé par l'AUTO prudent (pause gardée tout le combat, même après le remplacement du Lumon K.O.) : l'AUTO reprend maintenant tout seul quand le Lumon actif repasse au-dessus de 25 %.

**Vérifié** : `tools/test_v53.py` 25/25 (dont la reprise de l'AUTO après un changement de Lumon, le pont après rechargement, « Passer » au vrai clic de souris en 1 contre 1 et en 2 contre 2, Wake Lock simulé) ; `tools/vrai3d.py v53` sans erreur, captures relues (défaut vu et corrigé : l'icône VS héritait de l'échelle du personnage et flottait contre l'horloge, elle est maintenant posée à hauteur fixe au-dessus de la tête). Batterie : test_v52 11/11, test_v51 25/25, test_v49 31/31, test_v48 24/24, test_v47 20/20, test_v45 10/10, test_combats 11/11, test_confort sans erreur, test_noms 1/1, test_ponts 6/6, test_audit 3/3, test.py 7/7 + 7/7, test_flipper 24/24, test_histoire 20/20, test_fin 36/36 (une fois 35/36 sur l'étape de la cathédrale, passée au lancement suivant), test_bavard 11/11 (3 989 interactions).

**Pas vérifié** : sur un vrai téléphone ; l'équilibrage (bonus de capture, Sbire un niveau plus bas).

## v5.2 (Tableau d'honneur) — 16 décembre 2026

Demande de Ted (par la voix, pendant la 5.1) : réorganiser l'interface des succès pour la rendre plus propre et « éviter les livres de 6 pages ».

**Fait** : Menu → Succès ouvre un seul écran, sans défilement : progression totale (barre), 5 onglets avec leur compteur (Histoire 10, Villes et légendes 15, Amis et nuits 8 ou 12, Collection 9, Voyages et jeux 5), grille de médailles (emoji doré si obtenu, cadenas sinon), détail du succès touché en bas (nom, obtenu ou à débloquer, comment l'obtenir). Les 4 succès du Perron Noir n'apparaissent qu'aux joueurs de 18 ans et plus (avant, leurs noms s'affichaient à tout le monde).

**Vérifié** : `tools/test_v52.py` 11/11 (chaque onglet tient dans 360 × 640, aucun succès oublié, détail, cadenas, retour au Menu, Perron caché ou visible selon l'âge, aucune erreur JS) ; captures relues (défaut vu et corrigé : le bandeau d'objectif et « Quête accomplie » passaient par-dessus les onglets).

**Pas vérifié** : la taille des médailles au doigt sur un vrai téléphone.

## v5.1 (Autoroute d'Ardenval) — 16 décembre 2026

Demande de Ted : une autoroute qui relie toutes les îles, accessible avec la Carte Ruber VIP d'Alex (un menu ou une interface pour s'en servir), une cinématique où Alex nous emmène, et le mode course de High & Rouillé comme mini-jeu. Ted a choisi la v2.16 locale (`Rouille-et-Gloire/game/index.html`, 21 novembre).

| # | Demande | Statut |
|---|-----|--------|
| 1 | Interagir avec la Carte Ruber VIP par un menu | **fait** : tuile « Ruber VIP » dans le Menu et bouton « Utiliser » sur la fiche de la carte. Écran sans défilement : la carte VIP, Taxi, Autoroute, Course. |
| 2 | Une autoroute qui relie les îles | **fait** : carte `autoroute` (deux chaussées, terre-plein, glissières, lampadaires, portiques bleus E411 / E40, sortie verte de la ville choisie, circulation dans les deux sens, panneaux Smile and Eat et Ruber). On y va vers n'importe quelle ville déjà visitée. |
| 3 | Cinématique : Alex nous prend dans sa voiture | **fait** : la Ruber arrive, on monte, elle repart, l'autoroute en caméra de poursuite, puis l'arrivée (on descend, Alex commente la course, il klaxonne et repart). |
| 4 | Le mode course de High & Rouillé comme mini-jeu | **fait** : le vrai jeu compilé (v2.16) tourne dans une iframe (`game/course/`), lancé directement en course : nouveau tracé « Autoroute d'Ardenval » (3,4 km), Ostwald Executive, 5 rivaux, pavé volant / frein / DRIFT / GAZ / NITRO. Sa sauvegarde est rangée à part : ni celle de Lumons ni celle de High & Rouillé ne sont touchées. |

**Vérifié** :
- `tools/test_v51.py` 25/25 : tuile du Menu, Menu → Sac → fiche → « Utiliser », villes visitées seulement, pas de défilement, voyage avec course gagnée (gains, record, succès), course perdue avec retour au même endroit, abandon, balade, 5 victoires, journal, retour au Garage Wagner si une partie se recharge sur l'autoroute, aucune erreur JS.
- Vraie course dans un vrai navigateur (temps réel, WebGL) : le départ, les feux, 6 voitures, l'Ostwald à 150 km/h, aucune erreur JS ; la place revient à Lumons.
- Vrai 3D (`tools/vrai3d.py v51`) : la carte VIP, la Ruber qui arrive, l'autoroute, l'iframe de course, l'arrivée à Bruxellia. Défauts vus et corrigés : herbe et cailloux du terrain qui traversaient l'asphalte, caméra de poursuite qui traînait, bouton ✕ par-dessus le titre de la course.
- Défaut ancien corrigé dans `sw.js` : une page ouverte dans une iframe (flipper, course) était rangée dans le cache à la place de la page du jeu ; hors ligne, Lumons aurait pu s'ouvrir sur le flipper.
- Batterie (avec l'écran des Succès de la 5.2 branché) : vrai3d v51 sans erreur, test_noms 1/1, test_v51 25/25, test_v49 31/31, test_v48 24/24, test_v47 20/20, test.py 7/7 + 7/7 (0 erreur console), test_flipper 24/24, test_bavard 11/11, test_ponts 6/6, test_histoire 20/20, test_fin 36/36 ; test_v52 11/11.

**Pas vérifié** : la course au doigt sur un vrai téléphone (pavé, dosage du gaz), son poids (la page de course fait 13,9 Mo : premier chargement plus long sur réseau mobile, puis gardée en cache), le son de la course, l'équilibrage des rivaux selon les médailles.

## v4.9 (Les Nuits du Perron) et v5.0 (Flipper d'Ardenval) — 16 décembre 2026

Suite des demandes de Ted : modéliser le Perron Noir en club techno underground vivant, avec une série de quêtes autour d'un personnage tout au long de l'aventure ; refaire les plateaux du flipper dans la direction artistique du jeu, en s'inspirant des flippers à monstres de poche.

| # | Demande | Statut |
|---|-----|--------|
| 1 | Le Perron Noir : grande boîte techno underground, danseuses, Kétosaures qui font la fête | **fait, en version adoucie** : salle 23 × 17, DJ, scène à barres, podiums, piste lumineuse, lasers, boule à facettes, bar, salon VIP, salon privé ; 4 danseuses en tenues de scène à paillettes, Kétosaures qui dansent (et deux complètement à l'ouest). **Pas de nudité ni d'acte sexuel** : le salon privé est un fondu au noir avec une phrase. Réservé aux adultes : le videur demande l'âge (`S.age18`), et un mineur ne voit ni le club ni la quête. |
| 2 | Une série de quêtes avec un protagoniste, cohérente avec l'histoire | **fait** : Jade (une des femmes que le Baron retenait au chapitre 5) reprend le club avec les autres. 8 étapes, débloquées par les chapitres 5, 6, 7 et la fin : dealers, Lil Perron aux platines, soirée d'ouverture (mini-jeu de rythme), carnet noir du Baron remis à Lambert, nuit des héros avec Nour, Fifi, Amine et Younes. |
| 3 | Flipper : fonds et dessins dans la DA du jeu, idées tirées des flippers à monstres de poche | **fait (première passe)** : un décor illustré par table (friterie, ville la nuit, fontaine de Spa, terrils, Atomium et métro, planètes, route, anneaux néon, tour du Légendaire), un Lumon mascotte, flèches CAPTURE / ÉVOLUTION, anneau du Lumidex, bandeau d'Ardenval. La mécanique (capture de Lumons, œufs, tour) existait déjà. |

**Vérifié** :
- `tools/test_v49.py` 31/31 : porte inchangée avant le chapitre 5, refus et journal vide pour un mineur, entrée après confirmation de l'âge, contenu du club, toutes les étapes de la quête, bar, salon privé, Lambert, la bande qui repart, icônes, aucune erreur JS.
- `tools/test_flipper.py` 24/24 avec les nouveaux plateaux.
- Vrai 3D : `tools/vrai3d.py v49` (entrée, bar, podiums, VIP, scène, soirée d'ouverture : Jade au centre, flèches du jeu de rythme) et `tools/vrai3d.py flip50` (les 9 plateaux, aucune erreur dans l'iframe). Défaut vu et corrigé : les mots CAPTURE / ÉVOLUTION étaient coupés au bord du plateau.
- Batterie : test_noms 1/1, test_v49 31/31, test_v48 24/24, test_v47 20/20, test.py 7/7 + 7/7 (0 erreur console), test_flipper 24/24, test_bavard 11/11, test_ponts 6/6, test_histoire 20/20, test_fin 36/36.

**Pas vérifié** : la lisibilité des décors du flipper sur un petit écran de téléphone ; le son du club ; le mini-jeu de rythme au doigt ; l'équilibrage des combats contre les dealers.

## v4.7 (Ça mord !) et v4.8 (Dans les nuages) — 16 décembre 2026

Suite des demandes de Ted : la pêche (cannes, hameçons, Lumons d'eau par biome, arrivée progressive dans l'histoire, canne ultra rare avec des IV proches de 100 %) et les dragons (œuf, bébé, ado, adulte, plusieurs types, vol d'une ville à l'autre avec animation).

| # | Demande | Statut |
|---|-----|--------|
| 1 | Différentes cannes, différents hameçons | **fait** : 4 cannes (Vieille, Bonne, Super, Lange Wapper), 4 hameçons (simple, plombé, lumineux, doré) à équiper depuis leur fiche. |
| 2 | Lumons d'eau par biome : océan, mer, rivières | **fait** : 20 espèces, 6 biomes (rivière, canal, mer, océan au large, étang, rivière souterraine), 4 rois + Abyssor. |
| 3 | La canne arrive petit à petit dans le scénario | **fait** : Jef (1re médaille), Albert sur la Route 6 (4e médaille, après l'avoir battu), Rik en mer (après l'avoir battu), Staf au phare (les 4 rois). |
| 4 | Méga canne ultra rare, IV proches de 100 % | **fait** : Canne de Lange Wapper, IV 26 à 31 sur 31 (vérifié par test). |
| 5 | Dragons œuf → bébé → ado → adulte, plusieurs types | **fait** : type Dragon, 5 lignées (Feu, Glace, Ténèbres, Électrik, Plante), évolutions aux niveaux 22 et 40. |
| 6 | Monter son dragon pour voler d'une ville à l'autre, avec animation | **fait** : Carte d'Ardenval → ville visitée → « Voler sur… » : le dragon se pose, on monte, envol, ciel, atterrissage. |

**Vérifié** :
- `tools/test_v47.py` 20/20, `tools/test_v48.py` 24/24 (avec contrôle « aucune erreur JS »).
- Vrai 3D : `tools/vrai3d.py v47` (attente du bouchon, moulinet, « Ça mord ! », combat dans la vallée) et `v48` (le dragon se pose, envol au-dessus des toits, écran du ciel, atterrissage avec le joueur sur le dos, Mira et le nid au Ranch).
- Batterie : test_noms 1/1, test_v48 24/24, test_v47 20/20, test_v46 15/15, test_v45 10/10, test.py 7/7 + 7/7 (0 erreur console), test_bavard 11/11, test_ponts 6/6, test_histoire 20/20, test_fin 36/36.
- Défauts trouvés et corrigés en route : le Pêcheur Albert est sur la Route 6 (pas à Namuroc) et doit d'abord être battu ; le nid de Mira remplaçait la liste d'animations du Ranch par une fonction (erreur JS à chaque image, vue en vrai 3D) ; décor du combat de pêche (pavés de la ville → vallée, canal, mer, grotte).

**Pas vérifié** : le dosage du moulinet au doigt (jauge de tension) et la fenêtre de ferrage sur un vrai téléphone ; l'équilibrage des chances (rois 1,5 % à la Super canne, 5 % à la légendaire) sur une vraie partie ; le son.

## v4.6 (Bête de scène) — 16 décembre 2026

Suite des demandes de Ted : le théâtre (concours, chorégraphies, mini-jeu de danse en QTE, porte normale), la fiche des objets et le Carnet d'élevage.

| # | Où | Demande | Statut |
|---|----|-----|--------|
| 1 | Théâtre Tchantchès | Concours théâtral avec les Lumons, Nour, Fifi, Amin, Younes et un nouveau, Adnan ; une pièce montée avec chorégraphies. | **fait** : quête du Grand Concours (répétition, trois tableaux, jury, Masque d'or), soirées libres. |
| 2 | Théâtre | Mini-jeu de danse en QTE, dynamique, techno. | **fait** : `danse.js` (couloirs, batterie générée, « POSE ! »), la vedette danse en 3D sur scène. |
| 3 | Outremeuse | Une porte normale au théâtre. | **fait** : porte en bois à deux battants et ampoules de spectacle. |
| 4 | Sac | Cliquer un objet pour avoir sa fiche complète. | **fait** : toucher le cadre de l'objet (« Fiche › »). |
| 5 | Carnet d'élevage | « Je ne comprends pas à quoi il sert. » | **fait** : écran du carnet (à quoi il sert, œufs, couveuse, enclos, astuces), sans défilement. |
| 6 | Vrai 3D | Pendant la danse, le joueur (au milieu du public) cachait la scène. | **corrigé** : joueur et compagnon masqués le temps du spectacle, vérifié en image. |

**Vérifié** :
- `tools/test_v46.py` 14/14 ; vrai 3D (`tools/vrai3d.py v46`) : la troupe dans la salle, la danse sur scène (projecteurs, boule à facettes, Laïka qui danse).
- Batterie : test_noms 1/1, test_v46 14/14, test_v45 10/10, test.py 7/7 + 7/7 (0 erreur console), test_bavard 11/11, test_fin 36/36, test_ponts 6/6, test_histoire 20/20.
- Deux défauts trouvés par la batterie et corrigés : une apostrophe dans la note de version cassait `interface3.js` (test_bavard 6/11 → 11/11) ; le Masque d'or n'avait pas d'icône (test_histoire 19/20 → 20/20).

**Pas vérifié** : le rythme au doigt sur un vrai téléphone (latence du toucher, difficulté des trois tableaux : le jury demande plus de 76 points) ; le son de la batterie techno.

## v4.5 (Ponts droits) — 16 décembre 2026

Retours de Ted sur téléphone (9 captures). Publiée en même temps que la 4.4. Cette version traite les corrections ; les grandes demandes (théâtre, pêche, dragons, Perron Noir, flipper, autoroute) suivent dans les versions d'après.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 4, pont-levis | « Je ne peux pas traverser en revenant. » Un panneau du jeu de la Taupe (solide) était posé au milieu du pont ; les garde-corps étaient en travers. | **corrigé** : les panneaux restent à 2 cases de l'eau et jamais dans un couloir (`hidPassage`) ; garde-corps le long du pont. |
| 2 | Toutes les cartes | Vérifier que tous les ponts se traversent dans les deux sens. | **vérifié** par `tools/test_ponts.py` : chaque case de pont est praticable, chaque pont relie ses deux rives, toutes les sorties d'une carte sont reliées en fin de partie. |
| 3 | Jourdanfritte | On passait entre l'arbre et la barrière. | **corrigé** : la barrière s'ouvrait dès que le joueur était dans la colonne x=24, même plus au sud ; maintenant seulement dans l'ouverture (pour revenir de la Route 5). Le test simule la marche case par case et le détecte. |
| 4 | Anvers | (trouvé par le test) la barrière rouge du quai se contournait par les côtés. | **corrigé** : garde-corps sur tout le quai. |
| 5 | Liègenoir | Portes mal placées, maisons cachées l'une derrière l'autre. | **corrigé** : rue des Vitrines, maisons côte à côte, porte au milieu. Le test cherche dans toutes les villes un bâtiment juste devant une porte : Charleroc (un terril haut de 4) corrigé. |
| 6 | Ranch | Lisses des clôtures à l'horizontale sur les côtés. | **corrigé** : la lisse suit la clôture (verticale sur les côtés), deux lisses. |
| 7 | Journal | Le texte n'était pas sur les lignes. | **corrigé** : grille de 24 px (titres 48 px, cadres de 24 px). |
| 8 | Ixellette | Doudoune derrière la maison. | **corrigé** : à côté de Françoise, abordable par le sud. |
| 9 | Son | Le son continue en arrière-plan. | **corrigé** : contexte audio suspendu (`visibilitychange`, `pagehide`), repris au retour. |
| 10 | Mode test | Passer les combats. | **fait** : bouton « ⏩ Passer (test) » (le combat compte comme gagné). |

**Vérifié** :
- `tools/test_v45.py` 10/10 ; `tools/test_ponts.py` 6/6 (il retrouve bien les anciennes fuites de Jourdanfritte et d'Anvers sur l'ancien code).
- Vrai 3D (`tools/vrai3d.py v45`) : rue des Vitrines, quai d'Anvers, pont-levis, barrière de Jourdanfritte, Doudoune. Captures du journal avant/après.
- Batterie : `test_noms` 1/1, `test_v45` 10/10, `test_ponts` 6/6, `test_v26` 31/31 (trésors et jeu de la Taupe, après le déplacement des panneaux), `test_v44` 22/22, `test.py` sans erreur, `test_bavard` 11/11, `test_histoire` 20/20, `test_fin` 36/36.

**Pas vérifié** : le son coupé sur un vrai téléphone (Android coupe déjà la WebView en arrière-plan selon les versions ; le test simule le passage en arrière-plan) ; le toucher.


Suite de la nuit de travail : la Route 3 s'agrandit (Waterloo), avec un deuxième bâtiment explorable (le Panorama) et une mécanique nouvelle (une montée chronométrée).

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 3 | Rien au sud. | **fait** : Waterloo (Butte du Lion, Panorama, camp), les 226 marches, le sommet, la quête « Le bicorne de l'Empereur ». |
| 2 | Camp (vrai 3D) | Le camp était collé à la rangée d'arbres du bord sud : la caméra (7,6 cases derrière le joueur) les avait entre elle et les grognards. | **corrigé** : plaine agrandie de 4 rangées vers le sud (champ de blé). |
| 3 | Sommet et escalier (vrai 3D) | Le moteur pose un grand sol d'herbe et des arbres autour de chaque carte extérieure : le sommet ressemblait à une terrasse dans un pré. | **corrigé** : terrain généré sans ce sol ni ces arbres ; le sommet flotte dans le ciel, l'escalier domine le vide. |
| 4 | Cinématique (vrai 3D) | Au premier plan, la tête du joueur cachait Gérard. | **corrigé** : caméra décalée sur le côté, vérifié en image. |

**Vérifié** :
- `tools/test_v44.py` 22/22 : accès à tous les lieux (plaine, Panorama, marches, sommet), aucune porte bouchée, branchements, Gérard, montée trop lente (40 s : on redescend, la quête continue), montée réussie puis combat au sommet, le petit lion caché du Panorama, la reconstitution, Gérard avec son bicorne, succès, fumée rangée, journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v44`, `v44b`) : sortie sud de la Route 3, la plaine et la Butte, la rotonde, le camp, la toile circulaire, l'escalier, le sommet et le Waterlion au bicorne, la reconstitution. Aucune erreur JS.
- Batterie : `test_noms` 1/1 (aucun nom en double), `test_v44` 22/22, `test.py` sans erreur, `test_bavard` 11/11, `test_histoire` 20/20 (19/20 une fois pendant que des fichiers changeaient, 20/20 relancé seul), `test_v43` 24/24, `test_fin` 36/36.

**Pas vérifié** : le toucher sur téléphone, surtout la montée en 30 secondes au joystick (la limite est généreuse : une trentaine de cases) ; la fumée du canon (trop rapide pour la capture, vérifiée par le test : rangée à la fin) ; le son.

## v4.3 (C'est jeudi) — 15 décembre 2026

Suite de la nuit de travail : un « immeuble explorable », comme demandé. L'Atomilum de Bruxellia n'était qu'un décor (« On peut monter dedans… le jeudi. On n'est jamais jeudi »).

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Bruxellia | L'Atomilum n'était pas visitable. | **fait** : trois niveaux (base, tube et escalator, sommet) et la quête « C'est jeudi ! ». |
| 2 | Cinématique (vrai 3D) | En plein jour, les sphères rallumées (jaune pâle) paraissaient blanches : on ne voyait pas le moment clé. | **corrigé** : jaune doré plus franc, vérifié en image. |
| 3 | Bruxellia, panneau de l'Atomilum (trouvé par la batterie) | `test_bavard` est tombé à 6/11 : la couche v3.4 (`systemes/v34.js`, chargée après) enveloppe ce panneau en supposant un texte ; il est devenu une fonction → erreur JS en le lisant. Et son texte de nuit (« l'Atomilum s'illumine boule par boule ») contredisait la quête (sphères éteintes). | **corrigé** : l'enveloppe accepte une fonction, et le texte de nuit n'apparaît qu'après la quête. Ajouté au test (panneau lu de jour et de nuit). Recherche des autres enveloppes de panneaux : celle du Manneken-Pis gérait déjà ce cas. |
| 4 | Fausse alerte vérifiée | En cherchant d'autres bugs « d'écrasement », la sortie de la galerie du Lumidex semblait rendre toutes les cartes visibles. | **pas un bug** : elle ne réaffiche que les cartes visibles avant l'ouverture. |

**Vérifié** :
- `tools/test_v43.py` 24/24 : accès aux trois niveaux et à tous les objets, aucune porte bouchée, branchements, guide, ascenseur en panne, technicienne (combat), mauvaise séquence (la quête continue), bonne séquence puis reine Atomax (combat), retour à Bruxellia, sphères allumées la nuit seulement, succès, ascenseur réparé, panneau de l'Atomilum lu de jour et de nuit, journal, aucune erreur JS.
- `tools/test_noms.py` étendu (cartes, succès) : 0 collision.
- Vrai 3D (`tools/vrai3d.py v43`, `v43b`) : pavillon d'entrée, sphère de base, tube (escalator arrêté puis en marche), sommet, reine dans son nid, maquette allumée, Bruxellia la nuit (l'Atomilum brille), rallumage des sphères une à une. Aucune erreur JS.
- Batterie (1er passage) : noms 1/1, v43 23/23, test 7/7, v38 14/14 (Marolles), histoire 20/20, ch4 21/21, fin 36/36, **bavard 6/11** (ligne 3). Après correction : v43 24/24, bavard 11/11.

**Pas vérifié** : le toucher sur téléphone ; la lisibilité de la séquence de lumières sur un petit écran (et sans le son) ; le son.

## v4.2 (Long cou) — 15 décembre 2026

Suite de la nuit de travail : la Route 8 s'agrandit, avec une quête d'un genre nouveau (une enquête).

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 8 | Rien au sud des polders. | **fait** : Bruges (canal, ponts, pignons, Grand-Place, dentellière, béguinage, Lac d'Amour) et la quête-enquête « Le cygne disparu ». |
| 2 | Plan (1er essai) | Le Lac d'Amour mangeait un coin de la Grand-Place, et un réverbère tombait dans l'eau. | **corrigé** avant le premier test. |
| 3 | Cinématique (vrai 3D) | Le premier plan était bouché par une maison du béguinage, et la caméra de l'envol frôlait les arbres du bord. | **corrigé** : caméras déplacées, plans vérifiés en image. |
| 4 | **Côte du Nord, arène des Éoliennes (bug de la v4.1)** | La batterie a vu `test_fin` tomber à 30/36 : le bot perdait contre Jef… parce que parler à Jef lançait le dialogue du veilleur de Malines. Les deux fonctions s'appelaient `jefTalk` : celle de Malines, chargée après, écrasait celle du champion. Pour un vrai joueur : Médaille Éolienne impossible depuis la v4.1. | **corrigé** (`mlJefTalk`). Recherche de toutes les collisions de noms entre fichiers : deux autres, sans effet visible (`NPC.fernand` en v4.0, `NPC.ingrid` en v3.5), corrigées aussi. Nouveau test `tools/test_noms.py`, qui trouve les 4 collisions sur la v4.1 publiée et 0 après correction. |

**Vérifié** :
- `tools/test_v42.py` 22/22 : accès à tous les lieux, aucune porte bouchée, branchement, accusation impossible sans les trois indices, les trois indices, deux fausses accusations démenties (la quête continue), le vrai coupable (combat), Lanchals sur le lac, succès, journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v42`, `v42b`) : sortie sud de la Route 8, canal et pont, pignons, Grand-Place, lac et cygnes, vue d'en haut, le peintre démasqué, la légende au bord du lac. Aucune erreur JS.
- Batterie (1er passage) : test 7/7, v41 20/20, v34 32/32, ch4 21/21, bavard 11/11, **fin 30/36** (le bug de Jef, ligne 4). Après correction : noms 1/1, **fin 36/36**, v41 20/20, v40 26/26, v35 66/66 (Diamant), v42 22/22.

**Pas vérifié** : le toucher sur téléphone ; la difficulté de l'enquête pour un vrai joueur (les indices sont-ils assez clairs ?) ; le son.

## v4.1 (Maneblussers) — 15 décembre 2026

Suite de la nuit de travail : la Route 4 s'agrandit.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 4 | Rien à côté de la route, après le pont-levis. | **fait** : Malines (Grand-Place, tour Saint-Rombaut, caserne, école de carillon, Opsinjoorke) et la quête « Les Éteigneurs de Lune ». |
| 2 | Malines, de nuit (vrai 3D) | Deux lunes dans le ciel : la lune du jeu (`jour-nuit.js`) et celle de la quête. | **corrigé** : la lune de la quête ne s'affiche que de jour ; de nuit, c'est la vraie lune du ciel. La caméra de la révélation regarde dans sa direction, et les nuages sont posés sur cette ligne : la lune apparaît pile au-dessus de la tour, de jour comme de nuit (vérifié en image). |
| 3 | Cinématique | Le premier plan coupait la brigade au pied de la tour. | **corrigé** : plan plus large. |

**Vérifié** :
- `tools/test_v41.py` 20/20 : accès (depuis le nord du canal), aucune porte bouchée, branchements, « feu » visible et lune cachée avant la quête (vrais booléens), les trois tâches (dont la mauvaise note au carillon, qui ne donne pas l'échelle), cinématique, feu éteint, nuages cachés, figurants partis, succès, journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v41`, `v41b`, `v41c`) : sortie ouest de la Route 4, Grand-Place de nuit, tour et lueur, Opsinjoorke, cinématique, et le ciel de la révélation de nuit et de jour (une seule lune, au-dessus de la tour). Aucune erreur JS.
- Batterie : test 7/7 (nouvelle partie et version empaquetée), v40 26/26, v35 66/66, histoire 20/20, ranch 12/12, bavard 11/11 (aucun blocage, Malines comprise).

**Pas vérifié** : l'échelle et les seaux en plein mouvement en image (l'outil de capture va trop vite pour ces tweens : la logique est vue par le test) ; le toucher sur téléphone ; le son.

## v4.0 (Le cheval Bayard) — 15 décembre 2026

Suite de la nuit de travail : la Route 6 s'agrandit, et une incohérence de la v3.7 est corrigée.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 6 | Une route le long de la Meuse sans rien à côté. | **fait** : Dinant (pont aux saxophones, collégiale, citadelle, maison de Monsieur Sax, Rocher Bayard) et la quête « Les Quatre Fils Aymon ». |
| 2 | Grottes de la v3.7 | Elles s'appelaient « grottes de Han », alors que la Grotte de Han existe depuis la v2.5 juste à côté (au nord de la Route 7, avec la Lesse et le guide Benoît) : deux lieux du même nom. | **corrigé** : elles deviennent les grottes de Remouchamps (la Cathédrale, le Rubicon, la cloche des bateliers à la place du canon). Identifiants internes inchangés : les sauvegardes restent valables. Les autres quartiers de la nuit ont été relus : pas d'autre doublon (le Parlement existait déjà à Namuroc et la v3.6 ouvre justement sa porte). |
| 3 | Dinant (1er essai) | La rangée sud (maison de Monsieur Sax, pâtisserie) était inaccessible : le banc de la statue bouchait le seul couloir et un arbre fermait l'autre. | **corrigé** : la statue n'occupe plus qu'une case, l'arbre est retiré. Vu grâce au test d'accès. |

**Vérifié** :
- `tools/test_v40.py` 26/26 : accès à tous les lieux de Dinant, aucune porte bouchée, branchements, les quatre fers (dont la mauvaise réponse au pêcheur, qui ne donne rien), le Rocher avec fuite (Bayardin attend), capture, puis un vrai combat, journal, et le nouveau nom de Remouchamps (succès et panneaux, plus de « Han »). Aucune erreur JS.
- `tools/test_v37.py` 11/11 après le changement de nom.
- Vrai 3D (`tools/vrai3d.py v40`, `v40b`) : sortie est de la Route 6, pont aux saxophones, collégiale, statue de Sax, Rocher Bayard, vue d'en haut, Remouchamps, début du bond et Bayardin à l'atterrissage. Aucune erreur JS.
- Batterie : test 7/7 (nouvelle partie et version empaquetée), v37 11/11, v36 56/56, ch6 35/35, fin 36/36, bavard 11/11.

**Pas vérifié** : l'image du cheval en plein saut (l'outil de capture n'arrive pas à figer ce moment : le saut est vu par le test, pas en image) ; le toucher sur téléphone ; l'équilibrage du combat contre Bayardin (niveau de ton meilleur Lumon moins 2).

## v3.9 (Requiem) — 15 décembre 2026

Suite de la nuit de travail : la Route 2 s'agrandit.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 2 | Une route droite sans rien à côté. | **fait** : l'abbaye de Villerès (ruines cisterciennes) et la quête « Le chant de Frère Anselme ». |
| 2 | Nef (vrai 3D, 1er essai) | Le mur sud de la nef (jusqu'à 2,8 m) cachait le joueur avec la caméra qui suit, et la caméra du requiem se plaçait dans ce mur. | **corrigé** : mur sud en ruine basse (1 m au plus), caméra du requiem dans la nef. |
| 3 | Requiem | Après s'être élevé, le fantôme réapparaissait un instant à sa place pendant la dernière phrase. | **corrigé** : la quête est validée avant de le remettre en place. |
| 4 | Requiem (vrai 3D) | Les trois lueurs autour du moine restaient visibles après son départ : Three.js ne cache un objet que si `visible === false`, et le code lui donnait `0`. | **corrigé** (`!!`) ; le test vérifie maintenant `visible === false`. Les autres quartiers ont été relus : ils donnent tous un vrai booléen. |

**Vérifié** :
- `tools/test_v39.py` 17/17 : accès (dont la tombe de l'abbé dans la crypte), aucune porte bouchée, branchements, fantôme sans ombre, les trois pages (dont le choix de la berceuse), combat du gardien, requiem, journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v39`) : sortie est de la Route 2, façade, nef, cloître et puits, réfectoire, crypte, vue d'en haut, requiem (rosace, rayons, le moine qui s'élève). Le fantôme est bien translucide (37 matériaux à 55 % d'opacité). Requiem suivi pas à pas : la quête se termine, le moine disparaît. Aucune erreur JS.
- Batterie : test 7/7 (nouvelle partie et version empaquetée), v38 14/14, ch5 25/25, combats 11/11, bavard 11/11 (aucun blocage, Frère Anselme compris).

**Pas vérifié** : le chant grégorien sur un vrai haut-parleur, le toucher sur téléphone, l'équilibrage du Gravenspectre gardien.

## v3.8 (Meyboom) — 15 décembre 2026

Suite de la nuit de travail : Bruxellia s'agrandit.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Bruxellia | Rien à l'ouest du Palais de justice. | **fait** : les Marolles (marché aux puces du Jeu de Balle, café, friterie, ascenseur du Palais) et la quête « Le Meyboom ». |
| 2 | Quête du Meyboom (1er essai) | Le combat contre les étudiants de Louvain (3 Lumons au niveau de ton meilleur moins 3) a été perdu par le bot avec une équipe de 4 Lumons de niveau 62. | **adouci** : 2 Lumons, niveau moins 5. |

**Vérifié** :
- `tools/test_v38.py` 14/14 : accès (depuis l'entrée sud de Bruxellia), aucune porte bouchée, les trois porteurs, combat, plantation (l'arbre se dresse et libère le passage), les étudiants repartent, journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v38`, `v38b`) : la descente depuis le parvis, la place et ses étals, vue d'en haut, l'arrivée des Louvanistes, le combat, la plantation. Aucune erreur JS.
- Batterie : test 7/7 (nouvelle partie et version empaquetée), v34 32/32, histoire 20/20, v37 11/11, bavard 11/11 (aucun blocage, Jos et les porteurs compris).

**Pas vérifié** : le toucher sur téléphone, l'équilibrage du combat contre les Louvanistes, le son.

## v3.7 (Sous la roche) — 15 décembre 2026

Suite de la nuit de travail : agrandir aussi les routes et ajouter des grottes.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Route 7 | Une route sans rien à côté. | **fait** : sentier vers l'ouest et grottes de Han (labyrinthe de 20 pas au plus court, vérifié par parcours en largeur ; salle du Dôme ; rivière souterraine). Quête « Perdu sous terre » avec sortie en barque et coup de canon. |

**Vérifié** :
- `tools/test_v37.py` 11/11 : accès, aucune porte bouchée, Sofie placée sur la route, quête de bout en bout (combat au Dôme, barque, retour sur la Route 7), le joueur redevient visible après la barque, journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v37`) : sentier de la Route 7, galeries, Dôme éclairé en couleurs, vue d'en haut du labyrinthe, barque sur la rivière. Aucune erreur JS.
- Batterie : test 7/7 (nouvelle partie et version empaquetée), fin 36/36, ch6 35/35, audit 3/3, v36 56/56, bavard 11/11 (aucun blocage, Sofie comprise).

**Pas vérifié** : le labyrinthe au doigt sur téléphone, le son du canon sur un vrai haut-parleur, l'équilibrage du Grottenoir (niveau calé sur ton meilleur Lumon).

## v3.6 (Légendes) — 15 décembre 2026

Suite de la nuit de travail demandée par Ted : agrandir les villes, bâtiments et grottes explorables, quêtes cohérentes avec l'histoire et cinématiques.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Liègenoir | Pas de quartier à visiter à l'est. | **fait** : Outremeuse (passerelle, marché de la Batte, statue de Tchantchès, théâtre avec salle et coulisses), quête « Tchantchès a disparu » et spectacle de marionnettes. Dans le smog tant que le Baron tient la ville. |
| 2 | Namuroc | Le Parlement n'était qu'une façade. | **fait** : hall, hémicycle avec tableau des votes, bibliothèque. Quête « La loi de l'Éclat » (après le chapitre 6). |
| 3 | Bastognac | Pas de grotte ni de lieu à l'ouest. | **fait** : Bois des Nutons (hameau, lanterne) et grotte gelée avec énigme de glissade (9 mouvements, aucune position sans retour, vérifié par un solveur). Quête « La lanterne des Nutons ». |
| 4 | Côte du Nord | Pas de lieu à l'ouest de la digue. | **fait** : les Dunes et le phare sur trois niveaux. Quête « La lumière du phare » (il faut un Lumon Électrik ; des Eolys vivent dans les oyats). |
| 5 | Grotte gelée (1er essai) | La glace était invisible : posée trop bas, puis cachée tant que la quête n'avait pas commencé. | **corrigé** (vu en vrai 3D). |
| 6 | Grotte des Nutons (1er essai) | Les rochers cachaient l'entrée. | **corrigé** : rochers plus petits, ouverture sombre bien visible. |
| 7 | Cinématiques (1er essai) | La tête du joueur masquait le castelet et la tribune ; la caméra du phare visait le ciel. | **corrigé** : plans plus hauts ou de côté, revus en vrai 3D. |
| 8 | Outremeuse | Deux portes de maisons donnaient sur la rangée d'arbres du bord. | **corrigé** (test « aucune porte bouchée »). |

**Vérifié** :
- `tools/test_v36.py` 56/56 : accès à tous les nouveaux lieux, aucune porte bouchée, branchements des villes, la glissade jouée jusqu'à l'autel, les quatre quêtes de bout en bout (mauvaises réponses, absence de café ou de Lumon Électrik comprises), journal, aucune erreur JS.
- Vrai 3D (`tools/vrai3d.py v36`, `v36b`, `v36c`, `v36d`) : Outremeuse, théâtre, coulisses, Parlement (hall, hémicycle, bibliothèque), hameau et grotte des Nutons, Dunes, phare (salle de veille, colimaçon, lanterne) ; cinématiques du spectacle, du vote, de la lanterne et du phare (faisceaux de nuit sous la pluie). Aucune erreur JS.
- Batterie : test 7/7 (nouvelle partie et version empaquetée), histoire 20/20, ch4 21/21, ch5 25/25, ch6 35/35, fin 36/36, audit 3/3, combats 11/11, ranch 12/12, v34 32/32, v35 66/66, bavard 11/11 (aucun blocage).

**Pas vérifié** : la glissade au doigt sur téléphone (joystick et glace), le rendu réel sur téléphone, l'équilibrage des combats de quête (Tchantchou, Grignard, Givrale : niveaux calés sur ton meilleur Lumon), le son. Ixellette, Bruxellia, Jourdanfritte et les routes n'ont pas reçu de nouveau quartier dans cette version.

## v3.5 (Cœur de ville) — 15 décembre 2026

Demande de Ted (nuit de travail, 4 photos de Pokédex) : agrandir villes et routes, bâtiments explorables, quêtes cohérentes avec cinématiques, menus au design cohérent avec leur catégorie (Lumidex façon Pokédex), œufs, ranch et reproduction avec une interface claire, finaliser sans bug.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Lumidex | Fiche dans un panneau du bas. | **refait** : appareil rouge (lentille, voyants, écran 3D, pages INFO/STATS/NOM, habitat, croix), portrait et paysage, texte qui rétrécit au lieu de défiler. |
| 2 | Lumidex (1er essai) | Le haut de l'appareil était opaque (on ne voyait pas le Lumon), l'appareil trop étroit (`.ov` centre ses enfants), le paysage cassé, le joystick par-dessus. | **corrigé** (vu en vrai 3D) : écran transparent, appareil pleine largeur, deux volets en paysage, caméra reculée (zoom 0,8 remis à 1 en sortant), joystick masqué. |
| 3 | Ranch | Menus successifs (enclos, couveuse) peu lisibles. | **refait** : tableau de l'élevage sur un écran (enclos, entente, prochain œuf, couveuse, œufs, objets), choix en tuiles. |
| 4 | Menus | Tout en cuir. | **fait** : un habillage par catégorie (équipe, options, succès, boutiques, labo, couveuse, journal) ; le sac (cuir), la carte (parchemin) et le Lumidex gardent le leur. |
| 5 | Fiche d'un Lumon | Ouverte depuis l'équipe, elle gardait l'habillage « équipe » et débordait (test v3.0.1). | **corrigé** : la fiche remet le cuir, les panneaux ADN prennent le labo. |
| 6 | Villes | Charleroc, Anversaille et Gandoux sans lieux à visiter. | **fait** : Bois du Cazier (Charleroc est), Quartier du Diamant (Anversaille ouest), Beffroi de Gandoux (qui n'était qu'un décor traversable : il est maintenant solide, avec une porte). |
| 7 | Quête du Sonneur | Perdre le combat validait quand même la quête. | **corrigé** : la quête n'est validée qu'en cas de victoire ou de capture. |
| 8 | Éclosion | Un œuf blanc qui tremble puis un flash. | **refait** : couleurs du type, fissures, halo, poussée de caméra, coquille qui éclate, confettis, bébé qui rebondit. |

**Vérifié** :
- `tools/test_v35.py` 66/66 : Lumidex (ouverture, fiche, pages, ◀ ▶, pas de défilement, fermeture, galerie hors Lumidex inchangée, compteur de la liste, habitat), tableau de l'élevage (tient en 360×640 et en 800×400, confier en tuiles avec Laïka grisée, entente, pommes, couveuse, œuf ramassé, éclosion depuis le tableau, reprendre), accès à tous les nouveaux lieux, aucune porte bouchée, les trois quêtes jouées de bout en bout (dont les mauvaises réponses), journal.
- Vrai 3D (`tools/vrai3d.py v35ldx`, `v35q`, `v35h`) : Lumidex portrait, paysage, 360 px ; Bois du Cazier (rue, chevalement vu d'en haut, musée et cage, galerie), Quartier et Tour du Diamant, salle des marchés, coffre, beffroi de Gandoux, carillon, balcon, cinématique du mémorial ; éclosion image par image. Aucune erreur JS.
- Batterie complète, tout vert : test 7/7 (nouvelle partie et version empaquetée), audit 3/3, histoire 20/20, ch4 21/21, ch5 25/25, ch6 35/35, combats 11/11, confort OK, flipper 24/24, minijeux 10/10, ranch 12/12, fin 36/36, lot5 41/41, v21 28/28, v22 30/30, v23 26/26, v24 33/33, v25 40/40, v26 31/31, v27 27/27, v28 25/25, v30 17/17, v301 16/16, v31 22/22, v331 7/7, v34 32/32. Ch5 (24/25) et v301 (15/16) avaient échoué une fois sous charge : relancés seuls, verts (v301 après la correction n° 5).
- `test_bavard` (2 759 interactions) : 6 blocages, parce que le bot ne savait pas fermer le tableau de l'élevage (bot corrigé), et 1 erreur JS au balcon du beffroi : la carte d'arrivée de Gandoux coupait la cinématique, et le plan de caméra suivant plantait (corrigé : les plans de caméra des quartiers relancent le mode cinéma si besoin). Relancé après correction : 11/11, aucun blocage, aucune erreur.

**Pas vérifié** : le toucher sur téléphone (croix du Lumidex, glissé, tuiles du Ranch, cloches), le rendu réel sur téléphone, l'équilibrage des combats de quête (Bling, le Sonneur, le pilleur de cuivre : niveaux calés sur ton meilleur Lumon), le son des cloches. Les autres villes et les routes ne sont pas encore agrandies.

## v3.4 (Grandeur) — 15 décembre 2026

Demande de Ted (2 captures d'un écran de boîtes) : PC inspiré des boîtes, lisible côté stats ; Jourdanfritte (barrière trop avancée, buisson devant une porte) ; Méga plus large ; Bruxellia (le Palais de justice cache l'entrée et le chemin de la Maison des Lumons), ville agrandie, Ligue à l'écart avec une allée digne d'une fin de jeu ; combat plus vivant ; fusions ; clins d'œil.

| # | Où | Bug ou demande | Statut |
|---|----|-----|--------|
| 1 | Jourdanfritte | La barrière « travaux » bloquait la colonne x=23, mais la colonne x=24 restait libre : on passait derrière par le bas ou le haut. | **corrigé** : barrière sur toute la colonne de sortie (z 11 à 15), avec poteaux. Test : route 5 inaccessible barrière fermée, accessible ouverte. |
| 2 | Jourdanfritte (et 4 autres cartes) | Les buissons de décor sont tirés au hasard (`terrain.js`) : l'un tombait juste devant la porte du bas à droite. | **corrigé partout** : au chargement, tout buisson collé à une porte est retiré (5 trouvés : jf ×3, ranch, côte). Test : aucune porte bouchée dans tout le jeu. |
| 3 | Bruxellia | Le Palais de justice, haut, se plaçait entre la caméra et la Maison des Lumons. | **corrigé** : ville de 26 à 38 rangées, Palais reculé au sud-ouest (visitable), allée dégagée vers la Maison. |
| 4 | Ligue | La Ligue était un bâtiment parmi d'autres en ville. | **fait** : nouvelle carte « Allée des Champions » (portique, bannières, statue, braseros), la Ligue au bout. Sortie de la Ligue → l'allée. |
| 5 | Méga-évolution | Le cadrage mesurait la hauteur du Lumon avec les effets (colonne de lumière, éclats) : en élargissant, le Lumon devenait minuscule au loin. | **corrigé** : plan « grandeur » mesuré sur le modèle seul, caméra basse (contre-plongée), à ~6 m. Vu en vrai 3D. |
| 6 | PC | Liste de choix en 3 menus successifs. | **refait** : écran de boîtes (équipe, 30 cases, fiche, déplacer, filtre, tri), portrait et paysage, sans défilement. |
| 7 | Combat auto en pause | Le « coup parfait » ne doit pas apparaître quand l'auto joue, mais doit apparaître quand l'auto est en pause (Lumon jamais capturé : c'est toi qui joues). | **réglé** dans la condition. |
| 8 | Fusions | Chaque partie venait d'un parent au hasard : une fusion pouvait ressembler à un seul parent. | **corrigé** : chaque parent donne au moins 2 parties visibles (test sur 20 fusions : 0 échec). |

**Vérifié** :
- `tools/test_v34.py` 32/32 : Jourdanfritte, portes, Bruxellia (Maison, Night White, Palais, Allée, routes 3 et 4 atteignables depuis l'entrée sud), allers-retours Bruxellia ↔ Allée ↔ Palais ↔ Route 2, PC (ouverture, 6 + 30 cases, pas de défilement en 360×640, boîte 2, Laïka refuse, dépôt, échange, filtre, fermeture), fusions, coup parfait (anneau, PARFAIT au bon moment, jamais quand l'auto joue).
- Vrai 3D (`tools/vrai3d.py v34`, `v34b`, `v34c`, `v34d`) : Bruxellia (Maison, sud, Palais, Atomilum, boulevard), Allée (portique, statue, Ligue), intérieur du Palais, Jourdanfritte, PC en portrait et paysage, séquence Méga, fusions de face et de dos. Aucune erreur.
- Batterie complète, tout vert : test 7/7, audit 3/3, histoire 20/20, ch4 21/21, ch5 25/25, ch6 35/35, combats 11/11, confort OK, flipper 24/24, minijeux 10/10, ranch 12/12, fin 36/36, lot5 41/41, v21 28/28, v22 30/30, v23 26/26, v24 33/33, v25 40/40, v26 31/31, v27 27/27, v28 25/25, v30 17/17, v301 16/16, v31 22/22, v331 7/7, bavard 11/11. Tests adaptés : `test_chapitre4` (dépôt au PC par l'écran de boîtes), `test_fin` (après le refus de la Ligue on reste dans l'Allée), `test_bavard` et `test.py` (le bot ferme l'écran du PC). v22 et v28 ont échoué une fois en parallèle (lenteur) et passent seuls.

**Pas vérifié** : le coup parfait au doigt sur téléphone (le rythme de l'anneau), le rendu réel sur téléphone, l'équilibrage des bonus (+15/+20 %), et les autres villes (non agrandies dans cette version).

## v3.3.1 (Évolution visible) — 14 décembre 2026

Signalé par Ted (capture : écran entièrement noir) : « des écrans noirs quand un monstre évolue après un combat ».

| # | Où | Bug | Statut |
|---|----|-----|--------|
| 1 | Fin de combat → évolution | La fin de combat fond l'écran au noir, puis lance `checkEvos` avant de le rallumer. Depuis la v2.2, `checkEvos` pose d'abord « … est prêt à évoluer, tu le laisses évoluer ? » ; or le voile `#fade` (z-index 40) est au-dessus du dialogue (30). Question invisible, jeu en attente sous le noir. Même chose pour la réponse au refus. Les tests ne le voyaient pas : ils répondent sans regarder l'écran. | **Corrigé** : l'écran se rallume avant la question (`confort.js`). |

**Vérifié** : `tools/test_v331.py` 7/7. Il échoue sans le correctif (voile à 100 % au moment de la question et du refus) et passe avec : question visible, évolution faite, retour au monde rallumé, refus visible. Recherche dans tout le code d'autres dialogues lancés juste après un fondu au noir : aucun.

## v3.3 (Le grand contrôle) — 12 décembre 2026

Demande de Ted : « vérifie toutes les animations, toutes les cinématiques, tous les mouvements caméra, toutes les interfaces, tous les menus, tous les décors ».

**Comment** : trois audits automatiques nouveaux, plus une visite en vrai 3D.
- `tools/audit_anim.py` (vrai Three.js, rendu coupé) : les 66 techniques, les 5 méga-attaques, les poses de combat et 6 cinématiques du monde. Après chacune : objets 3D oubliés dans l'arène ou la scène, attaquant et cible revenus à leur place, à leur taille et visibles, caméra revenue, flash et surimpressions éteints, aucune erreur. **Résultat : 0 problème.**
- `tools/audit_camera.py` (vrai Three.js) : dans les 20 lieux de la carte du monde, 5 cinématiques (arrivée, quête, chapitre, joie, nouveau Lumon), caméra suivie image par image (dans un mur ? joueur caché par le décor en fin de plan ?). **16 problèmes avant, 2 après correction.**
- `tools/audit_menus.py` (360×640 et 412×915) : chaque tuile du menu, chaque onglet, et 9 écrans hors menu (boutique, PC, médailles, VS, sac, fiche, téléphone, starter, volumes). Relève défilement, débordement, texte coupé. **Aucun défilement nulle part.**
- `tools/vrai3d.py tour` : 20 lieux en vrai 3D, aucune erreur ; `tools/vrai3d.py pluie` : pluie et arrivée à Charleroc.

| # | Où | Bug | Statut |
|---|----|-----|--------|
| 1 | Caméra après un combat, après la galerie / le Lumidex | La cible de la caméra restait sur l'arène (x = 300) ou la galerie (x = 500) : la caméra traversait toute la carte pendant le fondu de retour. | **Corrigé** (`boucle.js` : recalage immédiat si l'écart dépasse 20). |
| 2 | Scène « quête accomplie / nouvelle quête » | La caméra tournante passait dans les arbres, les haies et les murs dans 13 lieux sur 20 (seul le départ de l'arc était vérifié). | **Corrigé** : `cnSafeOrbit` vérifie tout l'arc (7 points), 16 départs, les 2 sens, et resserre le rayon s'il n'y a pas mieux. |
| 3 | Arrivée dans une ville (Charleroc, Bruxellia) | Le plan final (4,8 m) pouvait finir dans une façade : on voyait un mur et un pigeon, pas le joueur. | **Corrigé** : angle final choisi dégagé. |
| 4 | Scènes « joie » et « nouveau Lumon » | Caméra dans un mur (Bruxellia, Route 6). | **Corrigé** (contrôle à 3,3 m ; angle libre autour du Lumon et du joueur, rayon resserré sinon). |
| 5 | Pluie | Invisible dans presque toutes les cartes : sa géométrie démarre à zéro, Three.js calculait une seule fois sa sphère englobante (un point à l'origine) et l'éliminait dès que l'origine sortait du champ. | **Corrigé** (`frustumCulled=false`, gouttes plus longues et plus claires). |
| 6 | Cinématiques | Menu, étiquette Quête et joystick restaient affichés par-dessus les bandes noires. | **Corrigé** (s'effacent tant que les bandes sont là ; « Passer » reste). |
| 7 | Menus ouverts, appel téléphonique | L'étiquette Quête flottait au-dessus de la boutique, du PC, de l'appel. | **Corrigé** (cachée quand le joueur n'a pas la main, sauf l'annonce d'une nouvelle quête). |
| 8 | Notification + astuce + carte de quête | Empilées au même endroit (vu à Ixellette en vrai 3D). | **Corrigé** (décalées les unes sous les autres). |
| 9 | Journal des quêtes, Labo ADN (360 px) | Le panneau dépassait de 8 px / 3 px de chaque côté (bordure en cuir en plus de la largeur). | **Corrigé** (`box-sizing` + largeur max = écran). |
| 10 | Volumes, présentoir à médailles | Curseurs violets et bouton cyan, hors charte. | **Corrigé** (or et crème). |
| 11 | Notes de version | Avec 4 entrées, le journal de développement débordait de 8 px (vu par test_v27). | **Corrigé** (textes raccourcis). |

**Garde-fou commun** : dehors, tout plan de cinématique qui tombe dans une case occupée (arbre, haie, mur) monte au-dessus (3,6 m) puis redescend en douceur (`cnClamp`).

**Restes connus (noté)** : scène « nouveau Lumon » à l'entrée de la Route 6 (couloir d'arbres : la caméra traverse un arbre pendant son glissement, ~1 s) ; scène de joie sur la Route 8 (le joueur passe ~1 s derrière un petit décor). À revoir avec de vraies mains.

**Batterie** : toute la batterie verte. v30 voyait le même débordement des notes de version (corrigé, 17/17). v26, chapitre 6, test et histoire ont échoué une fois en parallèle (machine saturée par les rendus 3D : page qui ne charge pas à temps) et passent seuls (31/31, 35/35, 7/7, 20/20).

**Pas vérifié** : toucher réel sur téléphone, son, rendu réel des polices et émojis sur téléphone, équilibrage.

## v3.2 (Cuir et toile) — 12 décembre 2026

- **Vérifié** : captures de tous les menus en 400×720 (`tools/captures_menus.py`) avant et après la charte ; la carte en 400×720 et 360×640, le plan de ville, sans erreur console ; l'étiquette de quête (petite, grande 6 s quand l'objectif change, un toucher ouvre le journal) ; liaisons de la carte comparées aux vraies sorties `goMap` de toutes les cartes (2 liaisons fantômes retirées). Batterie complète verte (26 fichiers de test) : `test` 7/7 (game et dist), audit 3/3, histoire, chapitres 4 à 6, fin, combats, confort, flipper, mini-jeux, ranch, lot5, bavard, v21 à v31 et v301 tous OK. Régressions de la 3.1 trouvées et corrigées : la livraison du sac (déclenchée par la 1re médaille) occupait le jeu pendant les anciens tests v23 à v28, qui considèrent maintenant le sac déjà reçu ; test_v301 ouvre la pochette de la ceinture ; méga-attaques déclarées dans `MOVEFX`. test_v25 a échoué une fois avec 6 tests lancés en parallèle (combat trop lent), mais passe à 40/40 lancé seul.
- **Pas vérifié** : au doigt sur téléphone (zoom et glisser de la carte), rendu sur un vrai téléphone (polices, émojis des lieux).

## v3.1 (Méga-attaques et sac à dos) — 12 décembre 2026

- **Vérifié** : `tools/test_v31.py` 22/22 (méga-attaque ajoutée en 5e capacité avec 2 PP, bouton à côté de Retour, cinématique jouée et dégâts, PP décomptés, capacité retirée après le combat et absente de la sauvegarde, soin de Floraison Cristal, capacité apprise en Méga sans écraser la méga-attaque ; ceinture au début, bouton « Ceinture » en combat, livraison du sac à Charleroc, cinq compartiments, objet important non utilisable, Sirop utilisé depuis le sac ; tient sans défilement en 360×640 et 400×720). Captures de l'écran du sac et de la ceinture. Le premier passage en vrai 3D a montré une caméra trop proche à la charge et une bulle d'astuce par-dessus : corrigé.
- **Pas vérifié** (poussé à la demande de Ted pour jouer tout de suite) : la batterie complète n'a pas été relancée ; la cinématique corrigée n'a pas encore été revue image par image en vrai 3D ; la livraison du sac par le Pigeolet et le sac sur le dos du héros n'ont pas été vus en vrai 3D ; sons ; au doigt sur téléphone.

## v3.0.1 (Sac et fiches) — 12 décembre 2026

- **Sac inaccessible** (signalé par Ted) : impossible à reproduire par le code (`bagScreen` s'ouvre), reproduit au vrai toucher : après la carte « Objet important », un clic sur la tuile Sac tombait sur la carte invisible (`elementFromPoint` → `#kcard`). Lumons et Lumidex étaient bloqués aussi. Après correctif : toutes les tuiles libres, le vrai toucher ouvre le sac (400×720 et 360×640). Aucune autre surcouche invisible du même genre trouvée dans le CSS.
- **Fiches** : lignée et niveaux vérifiés sur Laïkamobile N.12 et Cerbiscuit ; tout tient sans défilement aux deux tailles (capture).
- **Non vérifié** : sur ton téléphone réel (le correctif vise exactement ce cas, mais je ne l'ai pas touché avec un doigt).

## v3.0 (L'Éclat ultime) — nuit du 11 au 12 décembre 2026

- **Chasse aux bugs** : toute la batterie (25 tests, dont le bot bavard qui parle à tous les PNJ et lit tous les panneaux) relancée avant et après la v3.0. Deux échecs du chapitre 7 (Directrice, Prismalis) venaient de la charge de la machine (rendus 3D en parallèle) : le test repasse 35/35 seul. `test_v21` plantait sur le numéro de version « 2.8.1 » : corrigé.
- **Écran titre** : le monde 3D n'avait jamais été visible derrière le titre (fond opaque, puis une règle CSS `!important` d'une ancienne version) ; il suivait aussi l'heure réelle (nuit noire à 3 h du matin) et la météo du jour 0 (drache). Maintenant : fin d'après-midi dorée, beau temps, caméra de cinéma qui survole Ixellette ; l'heure et la météo réelles reviennent dès qu'on joue. Le logo avait un « n » fantôme (dégradé sur des lettres animées) : corrigé.
- **Écran VS** : vérifié en vrai 3D (Ginette, « Maîtresse d'arène · Roche », ton nom, tes médailles) ; pas d'écran VS pour un dresseur ordinaire.
- **Le Lien de Laïka** : la logique est vérifiée (coup fatal → 1 PV, une seule fois par combat) ; le test avait d'abord trois défauts (adversaire qui ne frappait pas, attente terminée avant le combat, hasard non remplacé), corrigés.
- **Tests** : `tools/test_v30.py` 17/17 ; captures en vrai 3D de l'écran titre (`tools/titre3d.py`), de l'écran VS et de la tension à PV bas.
- **Non vérifié** : battements de cœur et sons du VS (vrais haut-parleurs), lisibilité de l'écran VS sur un vrai téléphone, fréquence du Lien (30 à 60 %) sur une longue partie. Les animations CSS (bannière « SUPER EFFICACE ! », cœur du Lien) ne s'animent pas dans le navigateur de capture : vérifiées par le test (affichage, texte), pas en image.

## v2.8.1 (mini-jeux réparés) — 2026-12-11

- **Séquence ADN des fusions impossible** (signalé par Ted) : chaque toucher, et chaque seconde du chrono, remplaçait toute la fenêtre. L'animation d'ouverture rejouait (« la fenêtre s'ouvre et se ferme »), et un bouton remplacé entre l'appui et le relâchement du doigt ne reçoit pas le clic : la base tapée était perdue. Les anciens tests cliquaient instantanément et ne le voyaient pas.
- **Même défaut ailleurs** : grue du port (chaque seconde), escalier de Bueren (chaque seconde), joute d'échasses et pêche à la crevette (20 fois par seconde : presque aucun toucher ne passait).
- **Correctif** (`minijeux.js`) : la fenêtre de ces mini-jeux se met à jour sur place (textes, styles, classes), les boutons restent les mêmes ; ligne du chrono à chiffres de largeur fixe ; fenêtres au-dessus des commandes ; bouton de l'ADN qui clignote en rouge sur une erreur (le rouge était effacé aussitôt).
- **Test** `tools/test_minijeux.py` : touchers lents (appui, le chrono tourne, relâchement) : 10/10 avec le correctif, 2/10 sans (`--sans-correctif`, aucun toucher compté). Tests des chapitres 4, 5, 6, fin, combats, v2.1, v2.2, v2.7 et v2.8 relancés : tout passe.
- **Non vérifié** : sur un vrai téléphone (toucher réel), même si le test imite l'appui et le relâchement du doigt.

## v2.8 (Méga-Éclat) — 2026-12-11

- **Meubles dans les murs** (capture de Ted, boutique de Charleroc) : un script parcourt les 33 pièces en vrai rendu 3D et repère tout objet qui dépasse des murs de plus de 4 cm. Corrigés : étagères et comptoir de la boutique, sphères de l'arène, néon des Night White, four de la Cokerie, frigo de la coloc, tableaux du Gala, borne du flipper, rochers collés aux murs des arènes. Restent signalés, sans gêne : des halos de lumière (sprites) et la grotte (pas de vrais murs).
- **Pluie à l'intérieur** (signalé de nouveau) : le test force la drache et entre dans **les 34 intérieurs** : pas de pluie, horloge « À l'abri ». L'horloge affichait « ☂ Il drache » même dedans, ce qui a pu faire croire à de la pluie. Si la pluie revient sur le téléphone : vider le cache de la PWA (ancienne version gardée).
- **Voyageurs immobiles** : ils étaient placés devant la Maison des Lumons avec 2 cases de balade. Maintenant : un point de départ au hasard, puis des chemins calculés sur toute la ville (ni portes, ni panneaux, ni marches). Test : 13 à 30 cases parcourues en une minute.
- **Mode en ligne retiré** : `reseau.js` et son test rangés dans `archives/en-ligne/` (avec la marche à suivre pour le remettre) ; Voyageurs gardés hors ligne avec un menu (duel, journée, échange unique, cadeau). Anciens tests adaptés (v2.3, v2.4, v2.5, v2.6).
- **Méga-évolution** (vrai rendu 3D) : bouton, colonne de lumière, cocon blanc, Méga-Cerbiscuit paré (aura, cristaux, couronne, éclats en orbite), types et stats affichés ; la sauvegarde garde toujours la forme normale. Corrigé en cours de route : teinte trop forte (Lumon tout orange), caméra trop serrée après la transformation.
- **K.O. final** : la caméra se plaçait derrière ton Lumon qui bouchait la vue ; maintenant plan de côté, à distance selon la taille du Lumon.
- **Décors** : 22 décors rendus en vrai 3D à midi ; toits en losange remplacés par de vrais toits à deux pans, rocher de Namuroc redimensionné.
- **Audit** : les formes Méga sont des espèces cachées (pas dans le Lumidex, modèle dérivé) : exclues de l'audit.
- **Non vérifié** : toucher du bouton MÉGA sur téléphone, sons réels de la transformation, équilibrage de la jauge (environ 3 à 5 tours pour la remplir) et de la puissance des formes Méga, fluidité des décors sur téléphone.

## v2.7 (le jeu en cinématiques) — 2026-12-11

- **Pluie dans les immeubles** (signalé par Ted) : la pluie suivait la caméra partout et le bruit de drache restait à 60 % à l'intérieur ; le Labo n'était pas compté comme intérieur. Corrigé : en intérieur, ni pluie, ni brume, ni ciel assombri, ni bruit, dès le changement de carte (`inDoorsNow`, qui réutilise `isIndoor` de `nuit.js`).
- **Nom déjà pris** : une première version déclarait une 2e fonction `isIndoor` (déjà une `const` dans `nuit.js`) : le script de la météo plantait. Repéré par le test, corrigé.
- **Devlog cassé** par une apostrophe mal échappée (« l'intérieur ») : repéré par le test (vérification de syntaxe de chaque fichier modifié dans un vrai navigateur).
- **Caméra des cinématiques** (vrai rendu 3D) : elle se plaçait parfois dans une maison voisine (écran noir), derrière un mur du labo ou dans la tête du joueur. Maintenant : angle choisi dégagé (aucune case pleine entre le sujet et la caméra), caméra gardée dans la pièce en intérieur, plans fixes posés tout de suite. La colonne de lumière masquait le Lumon : moins opaque.
- **Fusionneur** : les Lumisphères du bureau et le comptoir bouchaient les gros plans : sphères cachées pendant la scène, trappe déplacée sur la face avant, plans pris depuis le côté droit du labo.
- **Tests** : `tools/test_v27.py` 27/27 (météo dehors/dedans/labo, Fusionneur de bout en bout, scène de quête et carte, compteur sans scène, objet important, arrivée une seule fois par lieu, fin de chapitre, Lumon reconnu, œuf, joie, barrière, retable, passer d'un toucher, devlog). Toute la batterie repassée (21 fichiers de test, robot bavard sans blocage).
- **Vrai rendu 3D** (SwiftShader) : toutes les étapes du Fusionneur, la scène de quête, le survol de Namuroc, Escargolin dans sa colonne, l'œuf, le saut de joie, la barrière, le retable, la pluie dehors et pas dedans.
- **Non vérifié** : sons réels (grondement, arcs, fanfare), fluidité sur téléphone, et si la scène de quête à chaque étape n'est pas trop fréquente à la longue (elle dure 3 s et se passe d'un toucher).

## v2.6 (portes, médailles et trésors) — 2026-12-10

- **Portes** : les 52 panneaux-portes plats des bâtiments sont retrouvés automatiquement (`tools/inventaire_portes.py`) et remplacés par des portes 3D (29 vitrées à deux battants, le reste en bois) ; ouverture animée + son en entrant, fermeture derrière soi en sortant. Entrée de la Grotte de Han refaite en arche.
- **Enseigne de l'arène de Charleroc** : les piliers cachaient « ARÈNE DE CHARLEROC » ; écartés (vérifié en vrai rendu 3D).
- **Présentoir à médailles** : le couvercle affichait son texte à l'envers une fois ouvert ; il montre maintenant son velours intérieur, le titre passe sur une plaque dorée.
- **Cherche-objet** : il se lançait hors `runScript` (le joueur restait libre pendant la fouille) ; corrigé. Les cachettes évitent l'eau, les portes, les PNJ et les cases cachées par un arbre ou un mur devant ; une capsule tombée sur une case devenue solide a été déplacée. Le sonar (anneau) et l'éclat de la case sont visibles de jour.
- **Décors de combat** : le carré de terre de l'arène restait sous tous les décors (teinté ou masqué selon le décor) ; un rocher et des nuages bouchaient la vue (placés derrière et sur les côtés seulement).
- **Robot bavard** : il cliquait sur « Reprendre la main » pendant le combat auto (corrigé). Les combats contre un Lumon Spectre (Smogule de la Route 5, Cokerie) durent ~5-6 min simulées avec son équipe de test (attaques Normal), autant en v2.5 qu'en v2.6 (mesuré) : au-delà de sa limite de 260 s, ils étaient comptés comme blocages selon le hasard. Limite portée à 600 s. Ce n'était pas un bug du jeu.
- **Test des chapitres 6-7** : le pilote (toujours la 1re attaque) a perdu deux fois contre la Directrice dans la batterie complète, 35/35 en relance seule (hasard connu).
- **Tests** : `tools/test_v26.py` 31/31 (présentoir et animation, Multi-XP en combat, Jeanne et le Cherche-objet, cachettes, énigmes de la Taupe, capsules, journal, choix des décors, portes, devlog) ; toute la batterie repassée.
- **Vrai rendu 3D** (SwiftShader) : portes vitrées et en bois (fermée/ouverte), entrée de grotte, Jeanne, tas de terre, sonar, déblocage d'une médaille, scène du concert de Snow, les 14 décors de combat.
- **Non vérifié** : toucher sur téléphone (bouton 📡), vrais sons des portes et de la fanfare, fluidité des animations sur téléphone, équilibrage du Multi-XP.

## v2.5 (légendes, grotte et mer du Nord) — 2026-12-09

- **Échange unique bloquait tout** : la garde « déjà échangé » testait `troc!=null`, or `troc` vaut `-1` par défaut : aucun échange n'aurait jamais été possible. Corrigé (`troc>=0`), et vérifié par un vrai échange avec Margaux suivi d'un refus au 2e.
- **Robot de test coincé en combat** : `test_bavard` jouait toujours la 1re attaque ; contre un Lumon Spectre (Smogule), une attaque Normal ne fait rien et le combat tournait en rond (Guetteur Momo sur la Route 5, Kétosaure Lila dans la grotte). Le robot joue maintenant en combat auto (meilleure attaque) : 466 interactions, 0 blocage. L'équipe de Lila a quand même été changée.
- **Nom déjà pris** : `SURF` existait (textures du sol) ; l'état du surf s'appelle `SURFB`. Les halos de nuit (`glowAt`) ne s'allument que la nuit : les braseros, l'autel et les légendaires ont leur propre halo permanent.
- **Galerie noire** : elle ne s'ouvrait qu'au changement de carte ; elle s'ouvre maintenant dès que la lanterne est reçue.
- **Devlog** : sur un écran de 720 px il débordait de 12 px ; il passe à 3 nouveautés par page si besoin (mesuré à l'écran).
- **Défensif** : chaque zone se construit dans son propre `try/catch` (une erreur ne bloque ni le monde ni la sauvegarde), les légendaires non capturés restent et reviennent, le surf s'arrête en quittant la mer, l'animation d'échange ne peut pas bloquer (sautable, protégée, ignorée en combat).
- **Tests** : `tools/test_v25.py` 43/43 (Lumisphère, volume des voix, équipe de 6 sur un écran de 720 px, échange unique avec l'animation, chat refait, grotte : lanterne, braseros dans le mauvais puis le bon ordre, Docteur Ossa, fossile ; Lumeçon, quiz de Botrange, Margaux et le surf, Wapperzee, journal 3/3, bornes de flipper, quiz de Lola, carte du monde, devlog au lancement). Batterie complète verte (17 tests + `test_bavard`), audit 3/3 (127 arrivées testées).
- **Vrai rendu 3D** (SwiftShader) : Lumisphères (bouton blanc), entrée de la grotte, camp, Salle du Dôme, Antre du Lumeçon, Signal de Botrange, Croix des Fiancés, surf, épave, borne de flipper, animation d'échange, devlog, chat, équipe.
- **Non vérifié** : toucher sur téléphone, équilibrage des légendaires N.55 et des zones N.36-48, sons de l'animation d'échange, réponses de Claude dans le chat (l'artefact seul les a).

## v2.4 (menus sans défilement) — 2026-12-09

- **Meubles traversables** : les étagères, comptoirs, bancs, bacs et autres décors posés sur des cases marchables n'avaient aucune collision. `tools/collisions.py` parcourt chaque carte en vrai rendu 3D, repère les objets posés au sol sur une case libre (forme ronde : centre dans le rayon ; boîte : centre dedans ou recouvrement ≥ 50 %), écarte portes, marches, panneaux, PNJ, arrivées et buissons d'embuscade, et refuse toute case qui couperait un passage. Résultat : 75 cases sur 11 cartes dans `js/data/collisions.js`. Le rayon du joueur passe de 0,26 à 0,32 case : on ne s'enfonce plus à moitié dans les buissons des villes.
- **Bouton balade en combat** : il pouvait rester affiché quand le combat démarrait par une cinématique. Il est maintenant caché dès que `B` existe, que le HUD de combat est affiché, ou dans les 2,5 s qui suivent le début d'un combat, et sa position est fixée en ligne (rien ne peut la déplacer).
- **Quête sous la mini-carte** : la bulle passe en pleine largeur sous la ligne du haut ; le bouton Réseau descend en bas à droite.
- **Listes qui défilaient** : une couche commune découpe toute liste trop longue en pages mesurées à l'écran (sans l'animation d'entrée des lignes, qui faussait la mesure de 8 px), avec onglets quand la liste a des sections (Options) ou des catégories (boutiques). Piège évité : la classe `sw` existait déjà (pastilles de couleur de 30 px) et écrasait la liste du combat ; renommée `swl`.
- **Tests** : `tools/test_v24.py` 33/33 (positions mesurées, panneau de quêtes, glisser-déposer réel à la souris, fiche sans défilement et boutons à l'écran, onglets des Options et de la boutique avec achat du bon objet, Lumidex paginé, efficacités contre Terrilou, collisions, choix des voix avec de fausses voix d'appareil).
- **Vrai rendu 3D** (SwiftShader) : HUD, panneau de quêtes, équipe, fiche, Options, Lumidex, boutique, changement de Lumon en combat.
- **Non vérifié** : glisser au doigt sur téléphone, voix réelles (elles dépendent des voix installées sur l'appareil : sans voix d'homme, la voix est rendue plus grave), toucher la quête sur téléphone.

## v2.3 (interface) — 2026-12-09

- **Quête cachée** : la bulle de quête débordait de 12 px sous la mini-carte (largeur maximale calculée sans les marges) et le bouton « 🌐 Réseau » se posait exactement dessus après la 1re médaille ; le texte était coupé à une ligne. Corrigé : 2 lignes, toujours à gauche de la mini-carte, dépliable au toucher ; Réseau sous la mini-carte.
- **Tests** : `tools/test_v23.py` 28/28 (positions mesurées du HUD, bouton balade caché en combat, menu Équipe, fiche, sauvegarder / écraser / charger avec rechargement de la page, écran titre).
- **Vrai rendu 3D** (SwiftShader) : quête repliée et dépliée, menu Équipe, fiche, écran Sauvegardes, combat sans bouton balade.
- **Non vérifié** : toucher sur téléphone (taille des boutons, toucher la quête), sauvegardes dans l'appli Android et dans l'artefact (les emplacements restent sur l'appareil ; seule la sauvegarde auto part en ligne).

## v2.2 — 2026-12-08

- **Joueur coincé contre un dresseur** : avec le déplacement libre, le dresseur s'arrêtait sur la case voisine de `player.x` alors que la position réelle (`player.px`) débordait déjà sur cette case. `blockedAt` refusait alors toutes les directions. Corrigé : le blocage compare la pénétration (on peut toujours s'éloigner d'un obstacle, jamais s'y enfoncer), le joueur est recentré sur sa case quand un dresseur le repère, et un filet de sécurité le recale après chaque scène.
- **Tests** : `tools/test_v22.py` 30/30 (déblocage, évolution refusée puis acceptée, balade auto avec un vrai combat, pochettes : valeur moyenne 18,2 € sur 4000 tirages et Master 0,45 %, Margaux, 40 Lumons, Labo ADN). Batterie complète verte (audit 3/3 après ajout des effets des 12 attaques ; chapitre 4 adapté à la confirmation d'évolution).
- **Vrai rendu 3D** (SwiftShader) : 40 nouveaux Lumons, Margaux sur la Route 1, balade auto, pochette, Labo ADN (grille, arbre, ADN, fusions).
- **Non vérifié** : toucher sur téléphone, voix et sons, équilibrage des nouveaux Lumons et de la balade auto sur une longue session.

## v2.1 (confort) — 2026-12-08

- **Appliques murales devant les enseignes** (toutes les pièces) : elles étaient réparties à intervalles réguliers sur le mur du fond, sans tenir compte des panneaux. Au Night White, une applique cachait le logo, une autre « SPÉCULOOS −20 % ». Corrigé dans `wallLamps` (nuit.js) : les appliques évitent les panneaux, logos, affiches et grands meubles collés au mur. Vérifié en vrai rendu 3D (Night White, Maison des Lumons, Boutique Lumi).
- **Night White trop blanc** : sol, rayons et bandeau lumineux presque blancs, éclairage chaud. Passé en noir et blanc sobre (damier, rayons noirs à liseré blanc, néons froids, lumière plus douce) avec un tapis au logo à l'entrée.
- **Capture sans expérience** : capturer un Lumon ne rapportait rien. Il rapporte maintenant autant que si on l'avait battu.
- **Sac de combat en vrac** : Lumisphères, soins et boosts mélangés. Rangé par poches.
- Le combat automatique n'existait pas. Le test du chapitre 4 a montré qu'un sac ouvert sur « Soins » gênait la capture ; le sac s'ouvre donc sur les Lumisphères face à un Lumon sauvage.
