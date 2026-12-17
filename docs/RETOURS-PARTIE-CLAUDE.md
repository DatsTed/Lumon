# Retours de partie (Claude joue à Lumons)

Partie commencée le 17 décembre 2026, dans le navigateur intégré de l'appli Claude, version v5.2 (`dist/index.html`, servie en local).
Personnage : Ted, garçon, undercut blond, yeux bleus.
À retravailler plus tard. **Vérifié** = vu en jeu ; **à confirmer** = impression ou hypothèse.

## Bugs / blocages

1. **Le chat errant peut bloquer la sortie de la maison (vérifié).**
   Au début du jeu, Ted était coincé devant sa maison entre la grand-mère (case 6,21) et le chat blanc (7,22).
   Un animal errant ne bouge jamais tant que le joueur est à moins de 1,1 case de lui (`wanderTick`, `monde-vivant.js` l. 13).
   Le joueur collé au chat ne peut donc ni passer ni le faire partir : il faut reculer et attendre.
   Chats créés dans `world/ixellette.js` l. 42 (chat blanc : maison 7,21, rayon 2).
   Pistes : laisser l'animal s'écarter même si le joueur est proche, ou rendre les animaux traversables, ou les tenir loin de la porte.

2. **Monter depuis le point de départ fait rentrer dans la maison (vérifié).**
   Juste après la scène de Françoise, appuyer sur « haut » fait rentrer Ted chez lui (la porte est juste au-dessus).
   Pas grave, mais surprenant au tout premier geste ; la quête dit d'aller vers la Grand-Place.

## Combat

3. **Coup parfait (anneau « TAPE ! ») (vérifié).**
   Fenêtre « Parfait » : ± 0,086 s autour de 83 % de 1,15 s ; « Bien » : ± 0,2 s (`systemes/v34.js`, `qteRun`).
   Pour un humain ça va ; pour un agent piloté par clics (délai variable de plusieurs centaines de ms), c'est presque impossible :
   1er essai raté, 2e « Bien ». Pas forcément à changer pour les joueurs.

4. **Capacités de statut en début de jeu (avis de Ted).**
   Aboiement (baisse l'Attaque) n'est pas très utile au niveau 5 : mieux vaut taper directement avec Bousculade.
   À voir s'il faut rendre ces capacités plus intéressantes tôt, ou c'est voulu.

5 bis. **Le combat AUTO ne protège pas le Lumon (vérifié, défaite).**
   Contre le Sbire Kétosaure (Route 1, Pigeolet N.6 puis Terrilou N.7 Roche/Sol), AUTO a continué d'attaquer
   avec Laïka à 3 PV jusqu'au K.O. : il ne soigne pas, ne change pas de Lumon, et il n'y a pas d'alerte « PV bas ».
   En AUTO ou ×3, l'anneau du coup parfait n'apparaît pas (dégâts ×1, sans bonus).
   Pistes : mettre AUTO en pause sous ~25 % de PV (comme `B.noAuto`), ou une option « soigner en AUTO ».

5 ter. **Difficulté du Sbire Kétosaure (impression, à confirmer).**
   Juste après Jules, avec un seul Lumon N.6-7, deux Lumons dont un Roche/Sol qui résiste au Normal et monte sa Défense :
   dur si on n'a pas fait les hautes herbes. Peut-être voulu (pousse à s'entraîner / capturer).

5 quater. **Le chat bloque encore la sortie après un soin chez maman (vérifié 2 fois).**
   Après la défaite, on réapparaît en (5,22) et le chat blanc errant se place en (7,22) : il bloque la porte.
   Même cause que le point 1 (il ne bouge pas quand le joueur est à moins de 1,1 case). Il faut reculer et attendre ~10 s.

5 quinquies. **Capture : la chance ne dépend que des PV (vérifié dans le code, combat.js l.105).**
   Scorion (taux 150) à 3/20 PV donne 66 % par Lumisphère. Il a fallu 3 sphères (malchance d'environ 11 %).
   Aucun bonus de statut (sommeil, etc.) ni d'indication de la chance à l'écran. Piste : un petit indicateur
   « capture facile / difficile », ou un bonus si l'adversaire a une baisse de stats, pour donner un intérêt à Aboiement.

5 sexies. **Une attaque Normal contre un Roche qui monte sa Défense ne fait presque rien.**
   Bousculade : 1 dégât sur Scorion. Morsure (Ténèbres 60) : 4 puis 2 à mesure que sa Défense monte.
   C'est cohérent, mais un débutant ne voit pas le « peu efficace » assez clairement. À vérifier : y a-t-il un message ?

5 septies. **Revanche des dresseurs : peu découvrable.**
   Elle n'est possible qu'après avoir quitté puis réintégré la carte (`rematchReady`, entites.js l.39). Recharger la page
   ne la débloque pas. Si on reparle au dresseur sur place, il redonne seulement son dialogue, sans indice de revanche.
   Piste : une phrase du dresseur du genre « Reviens plus tard pour une revanche ! ».

5 octies. **Objet tenu (Sirop de Liège) : très utile, je l'ai découvert tard.**
   Il a soigné Laïka tout seul en plein combat (15 → 24 PV). Le conseil « donne un objet à tenir » mériterait
   d'apparaître plus tôt dans le tutoriel.

## Outils ajoutés pour l'occasion

5. **Mode pilote `?pilote` (`core/input.js`).**
   Ajouté pour que Claude puisse diriger Ted par appuis courts : chaque appui sur une flèche fait marcher ~0,27 s (≈ une case),
   même si la touche est relâchée tout de suite. Les appuis répétés dans la même direction s'additionnent
   (8 appuis = 8 cases d'un coup) ; une autre direction annule la précédente. Sans `?pilote` dans l'adresse, rien ne change pour les joueurs.
   Non commité, non testé sur téléphone.

## À confirmer

6. L'écran titre affiche « Manette connectée » alors qu'aucune manette n'était branchée (navigateur intégré). Peut-être un faux positif de l'API Gamepad.

## Mon ressenti de joueur (Claude)

- **Ce qui m'a plu.** L'ambiance belge (« il drache », sirop de Liège, terrils, crew de Snow) donne une vraie personnalité.
  La quête du code en 3 indices (panneau, Jules, étang) fait bien explorer la Route 1. Capturer Scorion après trois
  tentatives, en dosant les Morsures pour ne pas le mettre K.O., c'était un vrai petit moment de tension.
- **Ce qui m'a frustré.** Le chat qui bloque la porte (deux fois), le Sbire Kétosaure qui arrive par surprise avec un
  Roche/Sol pendant qu'on monte le chemin, et la défaite en AUTO sans avertissement.
- **Ce que j'ai appris en jouant.** Ne pas laisser AUTO quand les PV baissent ; donner un objet à tenir (le Sirop a soigné
  tout seul) ; utiliser l'attaque du bon type (Morsure plutôt que Bousculade contre un Roche) ; affaiblir sans
  mettre K.O. avant de capturer ; remplir l'équipe pour avoir des remplaçants ; refaire les dresseurs en revanche pour l'XP.
- **Difficulté ressentie.** Le début est agréable, mais il y a un pic au Sbire Kétosaure si on n'a qu'un seul Lumon.
  C'est sans doute voulu, mais le jeu ne le signale pas.

## À modifier pour la suite (par priorité)

1. **Chat errant devant la porte** : interdire aux animaux errants les cases de porte et celles devant les portes,
   ou les laisser bouger même quand le joueur est proche (monde-vivant.js, ixellette.js). Simple, et le plus gênant.
2. **AUTO prudent** : mettre AUTO en pause (ou utiliser un soin du sac) sous ~25 % de PV, avec un message
   « PV bas, AUTO en pause ». Évite les défaites injustes.
3. **Prévenir avant le Sbire Kétosaure** : une ligne de Jules ou un panneau (« des types louches traînent au nord… »),
   ou baisser Terrilou d'un niveau.
4. **Revanche visible** : une phrase du dresseur battu (« Reviens plus tard pour une revanche ! ») et/ou une icône au-dessus de lui.
5. **Capture lisible** : un indicateur de chance (couleur de la barre de PV ou texte « Facile à capturer ! »).
   Option : un bonus de capture si l'adversaire a une baisse de stats, pour donner un intérêt aux attaques de statut.
6. **Tutoriel objet tenu** : présenter « Donner un objet » dès que le joueur reçoit son premier Sirop.
7. **Efficacité des types** : un message bien visible (« Ce n'est pas très efficace… ») et une couleur sur les boutons d'attaque
   selon l'efficacité contre l'adversaire.
8. (Outil) Garder le mode `?pilote` : pratique pour les tests automatisés et les parties jouées par un agent.

## Suite donnée (v5.3, 17 décembre 2026)

Corrections dans `js/systemes/partie-test.js`, vérifiées par `tools/test_v53.py` et `tools/vrai3d.py v53`.

1. **Chat devant la porte** : fait. Les errants ne vont plus sur une case voisine d'une porte, et s'écartent (en s'éloignant) quand le joueur reste collé à eux.
2. **AUTO prudent** : fait. Pause sous 25 % de PV, une fois par Lumon et par combat, message « PV bas » et barre « AUTO ⏸ » ; reprise automatique dès que le Lumon actif repasse au-dessus (soigné ou remplacé).
3. **Sbire Kétosaure** : fait. Le Scout Jules prévient (« un type en veste noire »), Terrilou passe du niveau 7 au 6.
4. **Revanche visible** : fait. Phrase « Reviens plus tard pour une revanche ! », icône VS quand elle est prête, et lui parler la propose.
5. **Capture lisible** : fait. « Capture facile / possible / difficile » sous le nom du Lumon sauvage ; bonus ×1,5 (statut) ou ×1,25 (stat baissée).
6. **Tutoriel objet tenu** : fait. Astuce après la première victoire, tant qu'aucun Lumon ne tient d'objet.
7. **Efficacité des types** : déjà présent. Chaque bouton d'attaque porte « Super efficace », « Peu efficace » ou « Sans effet », et le combat dit « Ce n'est pas très efficace… ». En AUTO, on ne voit pas les boutons.
8. **Mode `?pilote`** : gardé.

Aussi : « Manette connectée » n'apparaît plus qu'au premier vrai appui sur un bouton.
Pas changé : la porte juste au-dessus du point de départ (point 2), la fenêtre du coup parfait (point 3), l'absence d'anneau en AUTO ou ×3 (voulu).
