"""Régénère docs/STRUCTURE.md : chaque fichier, son rôle, sa taille et ce qu'il déclare.
Usage : python tools/structure.py   (à relancer après chaque modification qui ajoute/déplace des fonctions)"""
import os, re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME = os.path.join(RACINE, 'game')

ROLE = {
 'css/style.css': "Toute la mise en page (HUD, dialogues, menus, overlays, combat).",
 'js/core/base.js': "Raccourcis globaux ($, sleep, V, PI, rnd), état de partie `S`, drapeaux `F()`, options `OPT` (clé lumons_opt).",
 'js/data/musiques.js': "Partitions `SONGS` (une entrée par musique) : dont `drame`/`celeste` (ouverture), `keto`/`ketoboss` (techno psy des Kétosaures), `lift` (ascenseur des Night White).",
 'js/core/audio.js': "Synthé WebAudio : musiques (mélodie, basse, batterie, nappes `padTone`, basse acide `acidTone`), ambiances météo (volume à part), bruitages, fanfare, bouton muet.",
 'js/data/personnages.js': "`CH` : apparences de tous les personnages (peau, cheveux, tenues…).",
 'js/models/portraits2d.js': "Portraits 2D en SVG (chibi) pour l'intro et les menus, `STARTER_SVG`.",
 'js/data/types.js': "12 types, table d'efficacité `CHART`, `effOf`.",
 'js/data/attaques.js': "`MV` : toutes les capacités.",
 'js/data/especes.js': "`SP` : espèces de Lumons (stats, évolutions, lore), `ETY` étymologies, `DEX`, `STARTERS`, `CRY`.",
 'js/data/objets.js': "`ITEMS` (objets) + utilisation : `healAll`, `canUse`, `applyItem`.",
 'js/data/icones.js': "Icônes dessinées à la main (`ICON`, `ico`).",
 'js/data/economie.js': "Économie réaliste (`PRIX`), Lumisphères (`BALLS`, paliers `BALL_UNLOCK`/`ballsDispo`, `ballMult`), clopes et alcool du Night White (`bst`, `useBattleBoost`).",
 'js/systemes/lumons.js': "Création et stats des Lumons : `mkMon`, `calc`, natures, sexe, gènes, soins (`healMachine`).",
 'js/data/succes.js': "21 succès `ACH`, `unlock`, `checkAch`.",
 'js/systemes/journal.js': "Astuces (`hintT`) et journal.",
 'js/core/moteur.js': "Three.js : renderer, scène, caméra, soleil, matériaux toon, aides `add`/`box`/`plane`, `ANIMS`.",
 'js/models/humains.js': "`human()` : modèle 3D des humains (coiffures, tenues, accessoires).",
 'js/models/lumons3d.js': "`MODELS` : modèles 3D des Lumons, `MSCALE`, `monModel`.",
 'js/models/vehicules.js': "Voitures du garage Wagner (`CARS`, `carModel`) : Rolls-Royce d'après le modèle GLB (silhouette relevée), Audi A6 Avant S-line.",
 'js/systemes/nuit.js': "Lumière la nuit (`glowAt`, `nightApply`), lanternes des routes, buissons à objets (`itemBushes`), Lumons compagnons des persos (`PETS`, `addPet`), `nightSetup`.",
 'js/world/entites.js': "Classe des personnages (`Char`), joueur, PNJ (`npc`), déplacements, `gotoMap`, compagnon.",
 'js/world/terrain.js': "`makeMap`, grilles, textures de sol, `terrain`, panneaux/objets au sol, aides `centreRoom`, `wildNight`, `treesRim`.",
 'js/models/decor.js': "Décor 3D : maisons, bâtiments, labo, beffroi, fontaine, friterie, terril, arche, pièces (`room`).",
 'js/systemes/cinema.js': "Caméra cinéma : `CINE`, `cineOn`/`cineOff`, `camShot`, `track`.",
 'js/systemes/nightwhite.js': "Night White : façade, boutique, personnel, salle (`nwRoom`), service/mini-jeux (`nwJob`), test d'embauche + entretien (`nwInterview`, `NW_ITW`).",
 'js/histoire/cinematiques.js': "Cinématiques Night White : Younes et Fifi (`nwIxCine`), Younes rasé, révélation d'Amin + appel visio, Younes en congé maladie (`younesSickScene`).",
 'js/world/ixellette.js': "Carte d'Ixellette (`buildIxellette`) et ses PNJ (`placePNJIxellette`).",
 'js/world/interieurs.js': "Intérieurs : labo (`buildLabo`), centres/boutique de Charleroc, Night White, boutique, arène de Ginette.",
 'js/world/route1.js': "Carte de la Route 1.",
 'js/world/charleroc.js': "Carte de Charleroc.",
 'js/world/route2.js': "Carte de la Route 2.",
 'js/world/bruxellia.js': "Carte de Bruxellia.",
 'js/world/route3.js': "Carte de la Route 3 (+ garage d'Alex).",
 'js/world/jourdanfritte.js': "Carte de Jourdanfritte.",
 'js/world/arene.js': "Arène de combat et galerie 3D (`ARENA`, `GAL`).",
 'js/world/route4.js': "Route 4 (Bruxellia ↔ Anversaille) : canal, pont-levis de l'éclusier, dresseurs.",
 'js/world/anversaille.js': "Anversaille : port, containers, grue, Maison des Lumons (`CENTREA`), arène de Marieke (`GYMA`).",
 'js/world/monde.js': "Variables des cartes (TOWN, LAB…), `buildWorld` (appelle chaque carte dans l'ordre), `goMap`, `refreshNPCs`, centre de soin après défaite (`RESPAWN`, `respawnCentre`).",
 'js/core/ui.js': "Dialogues (`say`, `choose`, `msg`), overlays (`show`/`hide`), fondus, bannière, listes, icônes d'équipe, `toast`, `give`.",
 'js/histoire/objectifs.js': "`objText` : la chaîne d'objectifs affichée, `setObj`.",
 'js/core/save.js': "Sauvegarde `saveGame`/`loadGame` (lumons_save, version 5), `newGame`, `continueGame`.",
 'js/core/menus.js': "Menu du monde, sac par poches, options/volumes, soins, boutiques, fiche de Lumon (`statScreen`).",
 'js/systemes/lumidex.js': "Galerie/visionneuse 3D, Lumidex et sa voix (synthèse vocale).",
 'js/core/manette.js': "Manette (Gamepad API) : déplacement, A/B, Start = menu, Select = carte, navigation dans les menus.",
 'js/core/voix.js': "Voix des personnages façon Animal Crossing (`VOIX`, `voiceBlip`), une voix par personnage, option `OPT.vx`.",
 'js/core/input.js': "Clavier, croix, joystick, bouton A, `runScript`. Mode pilote `?pilote` (un appui court = un pas, pour les agents).",
 'js/systemes/monture.js': "Monture (Laïka) : `toggleRide`, `rideTick`, caresser Laïka.",
 'js/world/interactions.js': "Compagnon, `interact`, pas (`onStepped`), dresseurs, rencontres sauvages, PNJ temporaires.",
 'js/combat/combat.js': "Combat : état `B`, HUD, menu, `useMove`, statuts, XP, captures, `battle`.",
 'js/combat/ia.js': "Choix de l'adversaire (`foeChoice`).",
 'js/combat/effets.js': "Effets visuels des attaques (textures, rayons, éclairs, pluie…), `sparkAt`.",
 'js/combat/duo.js': "Combats en duo (2 contre 2) : `duoLoop`, placement face à face `duoPlace`/`duoGround`, barres de vie `duoHud` — `battle({duo:2,…})`.",
 'js/systemes/evolution.js': "`checkEvos`, `evolve`, cinématique d'évolution.",
 'js/systemes/adn.js': "Mini-jeu ADN de la fusion (`dnaGame` : raté / bien / parfait).",
 'js/systemes/fusion.js': "Génération procédurale (`GENES`, `genModel`), `fuse` (naît au stade le plus bas des parents, `stageOf`), formes/Éclats, Fusionneur, cinématique de fusion.",
 'js/systemes/boss.js': "Évolutions des Lumons uniques des boss (`BOSS_EVO`, `bossMon`), combat de Snow et MC Sambre en 2 contre 2 (`snowBattle`), combats du mode test (`testCombats`).",
 'js/systemes/apparence.js': "Personnalisation du héros : `LOOKS`, palettes, `pickLook`, `pickGender`, aperçu 3D `lookPreview`.",
 'js/histoire/prologue.js': "Prologue : ouverture (Laïka sauvée des Kétosaures sous le pont, `NARR`, `narrLoop`), nom, Prof (`talkProf`, `profIntro`), famille, Danny, labo, starter, duel Dolba.",
 'js/histoire/chapitre1.js': "Chapitre 1 : barrières, Kétosaures, Luciole (combat du terril), concert de MC Sambre (`sambreConcert`, `SAMBRE_RIMES`) puis battle, friterie, Rudy, Gérard (Lumisphère), Ginette.",
 'js/histoire/chapitre2.js': "Chapitre 2 : Route 2 (cinématique de bagarre `r2Fight`, enveloppe, Lemaire), Alias, Smile and Eat.",
 'js/histoire/chapitre3.js': "Chapitre 3 : Pigeolet royal, deal Cisoa d'Alex, Captain et Pirate Bob (2 contre 2).",
 'js/histoire/luciole.js': "Rencontres scénarisées de Luciole sans combat (`LUC_RDV` : Ixellette, Bruxellia), `placePNJLuciole`, `lucRefresh`.",
 'js/histoire/essai.js': "Période d'essai chez Amin : repas au Smile and Eat, quête de l'huile de coude (`HUILE`, `huile()`), `aminTrial`, Danny qui crie (`dannyShout`), pharmacie, Smile and Eat (`SMILE`).",
 'js/systemes/telephone.js': "Appel vidéo de groupe à l'écran (`phoneOn`, `phoneSpeak`, `phoneOff`).",
 'js/histoire/chapitre4.js': "Chapitre 4 : PC d'Alex (`alexPCScene`), Nour, énigme de l'éclusier, secret de Luciole, arène de Marieke, grue du port (`craneGame`), Snow au port, fin du chapitre.",
 'js/systemes/pc.js': "PC de stockage Wagner (`S.box`, `pcMenu`, `receiveMon`), colis de la Prof (`profColis`).",
 'js/systemes/pcboites.js': "v3.4 : écran du PC en boîtes (`pcBoxScreen`) : équipe, boîtes de 30 cases, fiche lisible, déplacer/échanger, filtre par type, tri.",
 'js/systemes/partie-test.js': "v5.3 : corrections tirées de la partie test de Claude (errants qui s'écartent, AUTO prudent, chance de capture, revanche visible, astuce objet tenu, Sbire Kétosaure annoncé), `block()` des cartes rappelé à chaque arrivée (pont-levis de la Route 4), écran allumé (Wake Lock)",
 'js/systemes/succes-ecran.js': "v5.2 : l'écran des Succès sans défilement (onglets, grille de médailles, détail) ; la liste reste dans `js/data/succes.js`",
 'js/systemes/autoroute.js': "v5.1 : la Carte Ruber VIP (Menu → Ruber VIP, fiche → Utiliser), la carte `autoroute`, le voyage avec Alex et la course de High & Rouillé (iframe `game/course/`, `hwCourse`), gains et succès",
 'js/world/perron.js': "v4.9 : le Perron Noir, club pour adultes repris par Jade (contrôle d'âge à la porte, grande salle, bar, salon privé) et la série de quêtes « Les Nuits du Perron »",
 'js/systemes/peche.js': "v4.7 : la pêche (cannes, hameçons, biomes, touche, moulinet, rois des eaux, Canne de Lange Wapper), les quatre pêcheurs",
 'js/data/especes-eau.js': "v4.7 : les 20 Lumons d'eau de la pêche, par biome",
 'js/systemes/dragons.js': "v4.8 : Mira la dragonnière (Ranch), les œufs de dragon, le vol à dos de dragon depuis la Carte d'Ardenval",
 'js/data/especes-dragons.js': "v4.8 : le type Dragon, ses attaques et les cinq lignées de dragons",
 'js/systemes/v46.js': "v4.6 : fiche détaillée d'un objet (toucher le cadre de l'objet dans le Sac) et écran du Carnet d'élevage (œufs, couveuse, enclos)",
 'js/systemes/danse.js': "v4.6 : mini-jeu de danse en rythme (quatre couloirs, batterie techno, « POSE ! » en QTE), utilisé par le concours du théâtre",
 'js/world/quartiers12.js': "v4.6 : le Grand Concours de la Scène au Théâtre Tchantchès (Adnan, la bande, pièce en trois tableaux, soirées libres), vraie porte du théâtre",
 'js/systemes/v45.js': "v4.5 : buissons qui enferment une porte ou une sortie retirés, son coupé en arrière-plan, bouton « Passer » du mode test, journal aligné sur les lignes du carnet",
 'js/systemes/v34.js': "v3.4 : portes jamais bouchées par un buisson, coup parfait + enchaînements en combat (`qteRun`), fusions lisibles (`v34Balance`, marque d'Éclat), clins d'œil.",
 'js/systemes/lumidex2.js': "v3.5 : le Lumidex devient un appareil (`lumidexDevice`) : coque rouge, Lumon en 3D dans l'écran, pages INFO/STATS/NOM, habitat (`ldxHabitat`), liste dans la même coque.",
 'js/systemes/ranchboard.js': "v3.5 : tableau de l'élevage du Ranch (`ranchBoard`) : enclos, entente, prochain œuf, couveuse, œufs portés, choix en tuiles.",
 'js/systemes/habillage.js': "v3.5 : un habillage par catégorie de menu (`skinOf`) : équipe, options, succès, boutiques, labo, couveuse, journal.",
 'js/world/quartiers11.js': "v4.4 : Waterloo au sud de la Route 3 (Butte du Lion, Panorama de la bataille à visiter, camp de la reconstitution, 226 marches, sommet) et la quête « Le bicorne de l'Empereur » (montée chronométrée, Waterlion, reconstitution)",
 'js/world/quartiers10.js': "v4.3 : l'Atomilum explorable à Bruxellia (sphère de base, tube et escalator, sphère du sommet) et la quête « C'est jeudi ! » (séquence de lumières de la maquette, reine Atomax, sphères allumées la nuit, ascenseur)",
 'js/world/quartiers9.js': "v4.2 : Bruges au sud de la Route 8 (canaux, pignons, Grand-Place, dentellière, béguinage, Lac d'Amour) et la quête-enquête « Le cygne disparu » (trois indices, trois suspects, la légende de Lanchals)",
 'js/world/quartiers8.js': "v4.1 : Malines à l'ouest de la Route 4, après le pont-levis (Grand-Place, tour Saint-Rombaut, caserne, école de carillon, Opsinjoorke) et la quête « Les Éteigneurs de Lune » (la légende des Maneblussers)",
 'js/world/quartiers7.js': "v4.0 : Dinant à l'est de la Route 6 (pont aux saxophones, collégiale, citadelle, maison de Monsieur Sax, Rocher Bayard) et la quête « Les Quatre Fils Aymon » (quatre fers, le bond de Bayardin par-dessus la Meuse)",
 'js/world/quartiers6.js': "v3.9 : l'abbaye de Villerès à l'est de la Route 2 (nef et rosace, cloître, réfectoire, crypte) et la quête « Le chant de Frère Anselme » (moine fantôme, trois pages, requiem)",
 'js/world/quartiers5.js': "v3.8 : les Marolles à l'ouest du parvis du Palais de justice (Bruxellia), le marché aux puces, et la quête « Le Meyboom » (trois porteurs, les étudiants de Louvain, la plantation)",
 'js/world/quartiers4.js': "v3.7 : les grottes de Remouchamps à l'ouest de la Route 7 (galeries, la Cathédrale, le Rubicon souterrain ; identifiants internes « han ») et la quête « Perdu sous terre » (sortie en barque, cloche des bateliers)",
 'js/world/quartiers3.js': "v3.6 : les Dunes à l'ouest de la Côte du Nord, le phare sur trois niveaux et la quête « La lumière du phare » (il faut un Lumon Électrik pour relancer la dynamo)",
 'js/world/quartiers2.js': "v3.6 : Outremeuse (Liègenoir, théâtre de marionnettes), Parlement d'Ardenval (Namuroc, hall, hémicycle, bibliothèque), Bois des Nutons (Bastognac, hameau, grotte gelée à glissades) et leurs trois quêtes avec cinématiques",
 'js/world/quartiers.js': "v3.5 : nouveaux quartiers et bâtiments à étages : Bois du Cazier (Charleroc), Quartier du Diamant (Anversaille), Beffroi (Gandoux), et leurs quêtes avec cinématiques.",
 'js/systemes/oeufs.js': "Œufs, Pension, compatibilité, éclosion au pas.",
 'js/systemes/embuscades.js': "Embuscades cachées Kétosaures / Pirates.",
 'js/systemes/mode-test.js': "Mode test (Options), combat 2 contre 2 aléatoire (`testDuo`).",
 'js/systemes/liens.js': "Liens avec Luciole et Alex (`lienChoix`, `lienCheck`, voies et cadeaux `LIEN_REW`), écran `liensScreen`, discussion du jour au garage (`alexTalk`, `ALEX_SUJETS`), Marché gris, Alex en panne sur la Route 5 (`alexR5`), balades de Luciole au Ranch (`lucBalade`).",
 'js/systemes/flipper.js': "Flipper Lumidex du Smile and Eat (v5.4) : borne (`buildFlipper`, `flipBorne`, dialogues de Jalal), iframe `game/flipper/` (`flipperOpen`, voir `game/flipper/LISEZMOI.md`), passerelle `LUMPIN` (Lumisphères, vraies captures et quota du jour, images `icon`, Lumidex `seen`, œufs `flipOeuf`/`palier`, tickets), pause du jeu.",
 'js/world/ranch.js': "Ranch du Pays de Herve (`RANCH`) : enclos A/B avec Lumons en 3D, couveuse, nid du jour, boutique, Grand Livre ; ferme (`FERME`) ; appart d'Alex (`COLOC`) ; éclosion ×2 au Ranch, Couverture, Fromage de Herve.",
 'js/world/route5.js': "Route 5 (Jourdanfritte ↔ Liègenoir) : cheminées, dresseurs Kétosaures, chemin du sud vers le Ranch.",
 'js/world/liegenoir.js': "Liègenoir (smog) : Perron, club du Baron, Cokerie, Montagne de Bueren, rue des Vitrines, Maison des Lumons, arène de Lambert.",
 'js/histoire/chapitre5.js': "Chapitre 5 : Route 5, Poudre d'Éclat, Samira (œuf), Lambert, énigme des fours (œuf de Cokelin), escalier et battle de rap, le Baron, choix avec Luciole.",
 'js/combat/techniques.js': "Un effet visuel propre à chaque technique (`MOVEFX`, dessins `MTEX`).",
 'js/systemes/formes.js': "Silhouettes des Lumons générés (`planOf` : quadrupède, bipède, serpent, volant, flottant, boule).",
 'js/data/especes-liegenoir.js': "Lumons de Liègenoir (Ratoir, Perronrat, Tchantchou, Smogule, Lucinelle, Cokelin).",
 'js/data/especes-ardennes.js': "Lumons des chapitres 6 et 7 (Escargolin, Citadescar, Échassor, Anguimeuse, Marcassor, Sanglardenne, Fagnelin, Cervolt, Prismalis) + attaques Vol, Électrik, Sol et leurs effets.",
 'js/histoire/chapitre6.js': "Chapitre 6 : Route 6 (agent Verhaegen, Luciole selon la voie), Givrâle sous le viaduc, Namuroc (appel d'Alex selon la voie), joute d'échasses (`jouteJeu`) et Théo, téléphérique, Snow à la Citadelle, herses des souterrains, Hector Grognon.",
 'js/histoire/chapitre7.js': "Chapitre 7 : Route 7 (Captain, le piège du marcassin), Bastognac, Noix & Jambon, arène d'Hélène, code de la Fondation Ardenne, la Directrice et Prismalis, fin (Snow, Luciole, la Prof).",
 'js/world/namuroc.js': "Cartes du chapitre 6 : Route 6, Namuroc (Parlement, Halle des Échasseurs, téléphérique), Citadelle, souterrains de la Compagnie Grognon.",
 'js/world/bastognac.js': "Cartes du chapitre 7 : Route 7 enneigée, Bastognac (la Noix, arène d'Hélène), laboratoire de la Fondation Ardenne.",
 'js/data/especes-belges.js': "v2.2 : 40 Lumons belges (Bintjou, Pralinou, Atomini, Drachon, Houblin, Gilloche, Saxolin, Bayardin…), 12 attaques et leurs effets, ajout aux rencontres des routes 1 à 9 et du Ranch (`BE_WILD`, `belgWild`).",
 'js/data/especes-flandre.js': "Lumons des chapitres 8 et 9 (Moulivent, Canardin, Gravenfant, Gravenspectre, Agnelys, Crevetin, Crevettor, Mouettor, Éolys, Dunelle) + attaques Écume, Tempête de sable, Carillon.",
 'js/histoire/chapitre8.js': "Chapitre 8 : Route 8 (invitation d'Alex selon la voie), Gandoux, la Comtesse (Spectre), le Gala chez Gravenholding, les tableaux et le coffre du Président, Brutus, le panneau des Juges intègres (Agnelys).",
 'js/histoire/chapitre9.js': "Chapitre 9 : Route 9 (Luciole rentre au port), Côte du Nord, pêche à la crevette à cheval (`crevetteJeu`), Jef (Électrik), Captain et Luciole, le cargo « Northern Star » et Visser.",
 'js/histoire/chapitre10.js': "Chapitre 10 (fin) : Nour maître de l'arène de Bruxellia (Feu), l'entrée de la Ligue et Dolba, le Conseil des Quatre (`CONSEIL`, grilles), le Président-Champion, l'épilogue et le générique (`credits`), l'objectif d'après-jeu.",
 'js/world/flandre.js': "Cartes des chapitres 8 à 10 : Route 8 (polders, moulin), Gandoux (château, cathédrale, canal, Gravenholding, Gala), Route 9 (dunes), Côte du Nord (digue, estacade, cargo), arènes, la Ligue d'Ardenval.",
 'js/systemes/interface2.js': "Interface (v2.4) : menus sans défilement (onglets, catégories de boutique, pages), panneau de quêtes, efficacité des types au changement de Lumon, équipe réordonnable en glissant, fiche sur un écran, voix des personnages.",
 'js/data/especes-legendes.js': "Lumons légendaires (v2.5) : Lumeçon, Botrangel, Wapperzee, le fossile Iguanodor → Bernissaure, leurs attaques, et les objets clés (Os de Bernissart, planche de surf, lanterne).",
 'js/world/aventure.js': "Zones v2.5 : Grotte de Han (lanterne, braseros du Doudou, Docteur Ossa, fossile), Antre du Lumeçon, Hautes Fagnes (quiz du Signal de Botrange), mer du Nord en surf, flippers des Maisons des Lumons, quiz de Lola, journal des quêtes.",
 'js/models/portes.js': "Portes v2.6 : remplace chaque panneau-porte plat par une porte 3D (cadre, battant(s) en bois ou vitrés) qui s'ouvre avec un bruit de porte en entrant et se referme derrière soi ; entrée de grotte en arche.",
 'js/systemes/medailles.js': "Présentoir à médailles v2.6 : coffret en velours (Carte de dresseur › Médailles), dessins des 8 médailles, animation de déblocage à la place de la bannière « Médaille X obtenue ! ».",
 'js/world/tresors.js': "Trésors v2.6 : Cherche-objet (bouton 📡 / touche F) donné par Jeanne à Bruxellia, objets cachés et tas de terre, 5 capsules de l'Expo 58, énigmes de la Taupe, easter eggs, Multi-XP (objet tenu, colis de la Prof après la 3e médaille).",
 'js/histoire/cinematiques2.js': "Cinématiques v2.7 : réveil du Fusionneur (Lumisphère d'Éclat), scène à chaque nouvelle quête, carte des objets importants, survol des lieux, fin de chapitre, Lumon / œuf qui rejoint l'équipe, saut de joie, barrière de la mine, retable ; caméra toujours dégagée, passable d'un toucher.",
 'js/combat/decors.js': "Décors de combat v2.6 : scène du concert de Snow (battle de MC Sambre), club, une ambiance par arène, Ligue, grotte, mer, ville ; choisis d'après le lieu et l'adversaire.",
 'js/systemes/interface3.js': "Interface v2.5 : équipe toujours sur un écran, nouvelle fenêtre de chat des dresseurs IA, animation d'échange au câble Link, devlog des mises à jour (au lancement et dans les Options).",
 'js/data/collisions.js': "Collisions des meubles et décors (généré par tools/collisions.py) : cases rendues solides au chargement du monde.",
 'js/systemes/interface.js': "Interface (v2.3) : HUD rangé (quête sur 2 lignes dépliable, bouton Réseau sous la mini-carte, bouton balade en bas à droite et caché en combat), menu Équipe et fiche du Lumon redessinés (`partyRow`, `statScreen`), 3 emplacements de sauvegarde + auto (`saveScreen`, `slotWrite`, `slotLoad` : recharge la page puis reprend la partie).",
 'js/systemes/confort.js': "Confort de jeu (v2.1) : combat automatique et vitesse ×1/×2/×3 (`VIT()` dans base.js accélère `sleep`, `tween` et les dialogues en combat), sac de combat par poches, objets tenus (`m.held`, utilisés tout seuls : soin sous la moitié des PV, cure, spéculoos qui relève, boost à l'entrée), expérience à la capture, menu principal en tuiles, Options par sections, Labo ADN (arbre généalogique, simulateur de fusion), voix parlées (synthèse vocale de l'appareil).",
 'js/systemes/voyageurs.js': "Voyageurs v2.8 (hors ligne) : Margaux, Idriss et Elsa changent de ville chaque jour et se promènent librement (chemins calculés sur toute la carte), menu duel / journée / échange unique / cadeau d'amitié, chambre de Luciole. Le mode en ligne est rangé dans `archives/en-ligne/`.",
 'js/combat/decors2.js': "Décors de combat v2.8 : un décor par route et par ville (22 : campagne, canal, polders, dunes, Bruxellia, Namuroc…), nuit, pluie et neige pendant le combat.",
 'js/systemes/mega.js': "Méga-Éclat v2.8 : Bracelet d'Éclat, jauge d'Éclat en combat, bouton MÉGA, cinématique, 5 formes Méga (Laïkador, Cerbiscuit, starters finaux), Dolba et les boss méga-évoluent aussi ; retour à la normale après le combat.",
 'js/systemes/epique.js': "L'Éclat ultime v3.0 : écran titre épique (monde 3D derrière, logo animé, éclats), écran VS avant les grands duels, « SUPER EFFICACE ! » / « COUP CRITIQUE ! » en grand avec zoom, tension sous 25 % de PV (bord rouge, battements de cœur), le Lien de Laïka (tient bon à 1 PV une fois par combat).",
 'js/systemes/fiches.js': "v3.0.1 : chaîne d'évolution avec les niveaux sur la fiche du Lumon et dans le Lumidex (⚡ Méga), et correctif de la carte « Objet important » invisible qui bloquait les touchers (Sac).",
 'js/systemes/charte.js': "v3.2 : charte graphique « Cuir & Toile » inspirée du sac (panneaux, lignes, boutons, onglets, dialogue, combat, joystick) et quête en cours réduite à une étiquette qui ne s'ouvre en grand que quand l'objectif change.",
 'js/systemes/megaattaque.js': "v3.1 : méga-attaques. Chaque Méga gagne une attaque signature (2 PP) le temps du combat, avec un bouton spécial dans le menu des attaques et une cinématique propre (bandes noires, bandeau, charge d'Éclat, frappe, impact).",
 'js/systemes/sac.js': "v3.1 : la ceinture à Lumisphères (début de partie), la livraison du sac à dos par la Lumi-Poste à Charleroc, l'écran du sac à cinq compartiments dessinés, la ceinture et le sac sur le modèle 3D du héros.",
 'js/systemes/minijeux.js': "Mini-jeux au doigt v2.8.1 : la fenêtre des mini-jeux (ADN de la fusion, grue, escalier, joute, pêche) se met à jour sur place au lieu d'être reconstruite (plus de touchers perdus ni d'animation d'ouverture qui rejoue), mise en page figée.",
 'js/combat/spectacle.js': "Spectacle de combat v2.8 : K.O. final au ralenti, célébration de victoire sous les confettis, montée de niveau en combat.",
 'js/systemes/jour-nuit.js': "Ciel, heure (journée de 40 min), météo, `updateEnv`.",
 'js/world/carte-monde.js': "Mini-carte et carte du monde (+ téléportation en mode test, `WMTP`).",
 'js/world/monde-vivant.js': "Poussière de course, PNJ qui se baladent, bulle d'action.",
 'js/core/boucle.js': "Boucle de rendu `loop`, garde-fou anti-écran noir.",
 'js/main.js': "Démarrage : construit le monde, écran titre, boutons Nouvelle partie / Continuer / Galerie.",
}

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jstok import line_states


def noms(txt):
    """Noms déclarés au premier niveau (function, class, const, let, var)."""
    out = []
    def cb(li, d, mot, apres):
        if d == 0 and mot in ('function', 'class', 'const', 'let', 'var'):
            m = re.match(r'\s*\*?\s*([A-Za-z_$][\w$]*)', apres)
            if m and m.group(1) not in out: out.append(m.group(1))
    line_states(txt, cb)
    return out


def main():
    html = open(os.path.join(GAME, 'index.html'), encoding='utf-8').read()
    fichiers = re.findall(r'href="(css/[^"]+)"', html) + re.findall(r'<script src="(js/[^"]+)"', html)
    lignes = ["# Structure du projet Lumons", "",
      "À lire en premier à chaque demande, puis n'ouvrir que les fichiers concernés.", "",
      "## Principes",
      "- Scripts classiques (pas de modules ES) : toutes les variables de premier niveau sont globales et partagées.",
      "- **L'ordre des balises `<script>` de `game/index.html` remplace les imports.** Un fichier peut utiliser à son chargement",
      "  ce que déclarent les fichiers *précédents* ; dans le corps d'une fonction, il peut utiliser n'importe quoi.",
      "- Nouveau fichier JS : l'ajouter dans `game/index.html`, puis `python tools/build.py` (met à jour `sw.js`), puis `python tools/structure.py`.",
      "- `tools/build.py` → `dist/index.html` (fichier unique, pour un artefact ou une comparaison).",
      "- `tools/test_confort.py` (manette, ordre des attaques, téléport) et `tools/test_histoire.py` (scènes, essai chez Amin, défaites, test de Nour), `tools/test_combats.py` (duo, Snow, fusions), `tools/test_chapitre4.py` (lot 3 et chapitre 4), `tools/test_chapitre5.py`, `tools/test_lot5.py` (liens, Ranch), `tools/test_flipper.py`, `tools/test_ranch.py` (Laïka protégée, couveuses reliées), `tools/test_chapitre6.py` (chapitres 6 et 7), `tools/test_fin.py` (chapitres 8 à 10 jusqu'au générique), `tools/test_v28.py` (v2.8 : Voyageurs, pluie en intérieur, décors, méga-évolutions), deux joueurs en direct).",
      "- `tools/test_audit.py` (données, dresseurs, arrivées de cartes) et `tools/test_bavard.py` (parle à tous les PNJ à 3 moments de l'histoire) : à lancer avant chaque version. `tools/vrai3d.py tour` : toutes les villes en vrai 3D. Journal des bugs trouvés : `docs/JOURNAL-VERIFICATION.md`.",
      "- Audits v3.3 : `tools/audit_anim.py` (chaque technique, méga-attaque et cinématique en vrai Three.js : caméra, modèles, objets oubliés), `tools/audit_camera.py` (caméra des cinématiques dans chaque lieu : mur, joueur caché), `tools/audit_menus.py` (chaque menu et écran à 360×640 et 412×915 : défilement, débordement, texte coupé). `tools/test_v331.py` : évolution après un combat, question visible (pas sous l'écran noir).",
      "- `tools/test_v34.py` : PC en boîtes, Jourdanfritte, portes, Bruxellia agrandie et Allée des Champions, fusions, coup parfait. `tools/vrai3d.py v34` : captures en vrai 3D.",
      "- `tools/test_flipper.py` : le Flipper Lumidex (v5.4) dans le vrai jeu : borne, Jalal, aide au premier lancement, écrans sans défilement, vrais tirs vers les rampes, capture réelle, évolution, voyage, Friterie, boss et œuf, Laïka, bille sauvée, TILT, quota, fin, sauvegarde, 2 parties de robot. `tools/vrai3d.py flipper` : captures en vrai rendu.",
      "- `tools/test_v53.py` : retours de la partie test (chat qui s'écarte, aucun errant devant une porte, AUTO en pause sous 25 % de PV puis reprise, chance de capture et bonus, revanche : phrase, icône VS, proposition ; astuce objet tenu, Sbire annoncé, pont-levis de la Route 4 après rechargement, « Passer (test) » au vrai clic en 1 contre 1 et 2 contre 2, écran allumé, manette, mode pilote). `tools/vrai3d.py v53` : captures en vrai 3D.",
      "- `tools/test_v52.py` : l'écran des Succès (Menu → Succès, chaque onglet tient sur 360 × 640, aucun succès oublié, détail, succès du Perron cachés aux mineurs), captures dans le dossier donné.\n"
      "- `tools/test_v51.py` : Carte Ruber VIP (tuile du Menu, fiche → Utiliser), villes visitées, voyage, course simulée (gagnée, perdue, abandonnée), balade, gains, succès, journal, retour au garage si la partie se recharge sur l'autoroute. `tools/vrai3d.py v51` : la cinématique et la vraie course. `tools/course.py` refait `game/course/index.html` depuis High & Rouillé.\n"
      "- `tools/test_v49.py` : contrôle d'âge du Perron Noir (refus, rien dans le journal pour un mineur), le club, toute la série de quêtes de Jade, bar, salon privé, aucune erreur JS. `tools/vrai3d.py v49` ; `tools/vrai3d.py flipper` : le Flipper Lumidex (v5.4) en vrai rendu.\n"
      "- `tools/test_v47.py` : cannes données par l'histoire, biomes, partie de pêche jouée par un bot, ferrer trop tôt, tirages par canne, canne légendaire (IV). `tools/vrai3d.py v47`.\n"
      "- `tools/test_v48.py` : type Dragon, œufs de Mira (carnet, médailles, Lumeçon, trois œufs max), éclosion, vol à dos de dragon (tout est rangé après). `tools/vrai3d.py v48`.\n"
      "- `tools/test_v46.py` : fiche d'un objet depuis le Sac, Carnet d'élevage sans défilement, concours du théâtre de bout en bout (bot de danse), soirée libre, mini-jeu sans toucher = note D. `tools/vrai3d.py v46`.\n"
      "- `tools/test_ponts.py` : toutes les cartes (ponts praticables et traversables, sorties reliées en fin de partie, façades visibles, barrières qu'on ne contourne pas, même en marchant). `tools/test_v45.py` : corrections de la 4.5 (pont de la Route 4, Doudoune, Liègenoir, Anvers, son en arrière-plan, bouton Passer, journal).\n"
      "- `tools/test_v44.py` : Waterloo (accès à tous les lieux, montée trop lente puis réussie, combat au sommet, secret du Panorama, reconstitution, bicorne, journal). `tools/vrai3d.py v44` : captures en vrai 3D.",
      "- `tools/test_v43.py` : l'Atomilum (accès aux trois niveaux, ascenseur en panne puis réparé, technicienne, mauvaise puis bonne séquence, reine, lumières de nuit, journal). `tools/vrai3d.py v43` : captures en vrai 3D.",
      "- `tools/test_noms.py` : collisions de noms globaux entre fichiers (fonctions, entrées NPC, identifiants de cartes, succès), sans navigateur, en une seconde.",
      "- `tools/test_v42.py` : Bruges (accès, enquête de bout en bout : accusation impossible sans indices, deux fausses accusations, le vrai coupable). `tools/vrai3d.py v42` : captures en vrai 3D.",
      "- `tools/test_v41.py` : Malines (accès, quête des éteigneurs de lune de bout en bout, dont la mauvaise note au carillon). `tools/vrai3d.py v41` : captures en vrai 3D.",
      "- `tools/test_v40.py` : Dinant (accès, quête des Quatre Fils Aymon : fuite, capture, vrai combat) et le nouveau nom des grottes de Remouchamps. `tools/vrai3d.py v40` : captures en vrai 3D.",
      "- `tools/test_v39.py` : l'abbaye de Villerès (accès, quête de Frère Anselme de bout en bout). `tools/vrai3d.py v39` : captures en vrai 3D.",
      "- `tools/test_v38.py` : les Marolles (accès, quête du Meyboom de bout en bout). `tools/vrai3d.py v38` : captures en vrai 3D.",
      "- `tools/test_v37.py` : grottes de Remouchamps (accès, labyrinthe, quête de bout en bout). `tools/vrai3d.py v37` : captures en vrai 3D.",
      "- `tools/test_v36.py` : accès à Outremeuse, au Parlement et au Bois des Nutons, la glissade de la grotte gelée, les trois quêtes de bout en bout. `tools/vrai3d.py v36` : captures en vrai 3D.",
      "- `tools/test_v35.py` : Lumidex appareil, tableau de l'élevage, accès aux nouveaux quartiers, les trois quêtes de bout en bout. `tools/vrai3d.py v35ldx|v35q|v35h` : captures en vrai 3D.",
      "- `tools/test.py` → test automatique (Playwright, faux Three.js). `--ancien git:<commit>` compare avec une ancienne version.",
      "- Sauvegarde : localStorage `lumons_save` (version 5), options `lumons_opt`. Ne pas casser la compatibilité.",
      "- Publication : push sur `main` → GitHub Actions publie `game/` sur GitHub Pages (cache du service worker renouvelé).", "",
      "## Arborescence", "```",
      "game/            le jeu publié tel quel (index.html, css/, js/, manifest, icônes, sw.js)",
      "  js/core/       moteur, audio, entrées, interface, sauvegarde, menus, boucle",
      "  js/data/       données pures : types, attaques, espèces, objets, personnages, musiques, succès, icônes",
      "  js/models/     modèles 3D et portraits 2D",
      "  js/world/      terrain, une carte par fichier, entités, interactions, carte du monde",
      "  js/combat/     combat, IA, effets visuels",
      "  js/systemes/   fusion, évolution, œufs, Night White, monture, jour/nuit, embuscades, cinéma, Lumidex, mode test",
      "  js/histoire/   objectifs, prologue, chapitres 1 à 10, cinématiques",
      "tools/           build.py, test.py, structure.py",
      "docs/            STRUCTURE.md (ce fichier), CHANGELOG.md, ETAT-DU-PROJET.md", "```", "",
      "## Fichiers (dans l'ordre de chargement)", "",
      "| Fichier | Ko | Rôle | Déclare |", "| --- | --- | --- | --- |"]
    for f in fichiers:
        txt = open(os.path.join(GAME, f), encoding='utf-8').read()
        n = noms(txt) if f.endswith('.js') else []
        d = ', '.join('`%s`' % x for x in n[:28]) + (' … (+%d)' % (len(n) - 28) if len(n) > 28 else '')
        lignes.append('| `%s` | %.1f | %s | %s |' % (f, len(txt.encode()) / 1024, ROLE.get(f, '?'), d))
    open(os.path.join(RACINE, 'docs', 'STRUCTURE.md'), 'w', encoding='utf-8').write('\n'.join(lignes) + '\n')
    print('docs/STRUCTURE.md : %d fichiers' % len(fichiers))


if __name__ == '__main__':
    main()
