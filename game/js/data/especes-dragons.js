/* ---- v4.8 : les dragons d'Ardenval ----
   Un nouveau type, Dragon. Cinq lignées qui naissent d'un œuf (bébé → adolescent → adulte), chacune avec son élément :
   Feu, Glace, Ténèbres, Électrik, Plante. Les œufs se reçoivent au Ranch, auprès de Mira la dragonnière.
   Un dragon adolescent ou adulte dans l'équipe : on peut monter sur son dos et voler d'une ville à l'autre (Carte d'Ardenval). */
TC.Dragon='#7a5af0';TFX.Dragon='flame';
CHART.Dragon={Dragon:2};CHART.Glace.Dragon=2;['Feu','Eau','Plante','Électrik'].forEach(t=>{CHART[t]=CHART[t]||{};CHART[t].Dragon=.5});
Object.assign(MV,{
 dsouffle:{n:'Souffle du dragon',t:'Dragon',p:50,a:100,pp:20},
 dgriffe:{n:'Griffe draconique',t:'Dragon',p:75,a:100,pp:15},
 dpique:{n:'Piqué du dragon',t:'Vol',p:80,a:95,pp:10},
 dcolere:{n:'Colère du Lumeçon',t:'Dragon',p:110,a:85,pp:5}});
Object.assign(MOVEFX,{
 dgriffe:async(a,d)=>{sfx(220,.25,'sawtooth',.06);await lunge(a,d.base);await slashFx(D_(d),'lame',3,1.7,'#b49cff');await Promise.all([shock(d.base,'#7a5af0',1.5),camShake(220,.13)])},
 dpique:async(a,d)=>{sfx(900,.3,'triangle',.1);await lunge(a,d.base);sfx(160,.2,'sawtooth',.06);await Promise.all([burstAt(D_(d),'plume',12,1.4,.5,600),shock(d.base,'#cfc0ff',1.9),camShake(260,.16)])},
 dsouffle:async(a,d)=>{sfx(180,.5,'sawtooth',.05);await streamFx(A_(a),D_(d),'flame',12,.4,520,.3);await Promise.all([shock(d.base,'#7a5af0',1.7),camShake(200,.1)])},
 dcolere:async(a,d)=>{sfx(90,.9,'sawtooth',.07);flashScr('#3a1a8a',420,.55,'multiply');await streamFx(A_(a),D_(d),'flame',18,.5,700,.35);
  await Promise.all([fountainFx(D_(d),'spark',14,.32,600,1.4),shock(d.base,'#7a5af0',2.4),shock(d.base,'#ffb020',1.5,300),camShake(360,.18)])}});
const DRG_SP={
 // --- Feu
 braisillon:{n:'Braisillon',t:['Dragon','Feu'],b:[44,52,40,48],xp:62,cr:45,evo:[22,'fournidrake'],L:[[1,'bousculade'],[1,'grogne'],[6,'braise'],[12,'dsouffle'],[18,'morsure']],
  G:BEG('bipede','round',.55,'#e86a2a','#ffd04a','#fff0c8','round','none','horns','arms','ember','two','belly'),
  d:"Un bébé dragon qui tient dans les bras. Quand il éternue, il roussit les sourcils de tout le monde. Il adore dormir près des poêles à charbon.",cry:'Brai-brai !'},
 fournidrake:{n:'Fournidrake',t:['Dragon','Feu'],b:[62,76,58,66],xp:142,cr:45,evo:[40,'volcadragon'],L:[[1,'braise'],[1,'dsouffle'],[22,'grisou'],[28,'dgriffe'],[34,'haufo']],
  G:BEG('bipede','tall',.85,'#d8501e','#ffb020','#ffe6a0','fierce','spikes','horns','claws','ember','two','belly'),
  d:"Un dragon adolescent, bravache et chaud comme un four de boulanger. Il porte déjà un voyageur sur son dos, à condition qu'il ne se plaigne pas de la chaleur.",cry:'Fourni-drake !'},
 volcadragon:{n:'Volcadragon',t:['Dragon','Feu'],b:[90,112,84,96],xp:250,cr:45,L:[[1,'grisou'],[1,'dgriffe'],[40,'dpique'],[46,'haufo'],[54,'dcolere']],
  G:BEG('quadrupede','tall',1.3,'#b8381a','#ff8a1a','#ffd84a','fierce','crown','horns','wings','ember','four','stripes'),
  d:"Il vole au-dessus des terrils en crachant des gerbes d'étincelles. Les anciens disent que les feux de la Saint-Jean, c'est lui qui les allume.",cry:'Volca-GRAAAH !'},
 // --- Glace
 givrillon:{n:'Givrillon',t:['Dragon','Glace'],b:[46,46,46,46],xp:62,cr:45,evo:[22,'frimadrake'],L:[[1,'bousculade'],[1,'grogne'],[6,'givre'],[12,'dsouffle'],[18,'verglas']],
  G:BEG('bipede','round',.55,'#9ad8f0','#ffffff','#e8f8ff','round','none','horns','arms','tail','two','spots'),
  d:"Un bébé dragon tout frisé de givre. Il souffle sur les vitres pour y dessiner des fleurs de glace, puis il les lèche.",cry:'Givri-iii !'},
 frimadrake:{n:'Frimadrake',t:['Dragon','Glace'],b:[66,68,64,62],xp:142,cr:45,evo:[40,'blizzaragon'],L:[[1,'givre'],[1,'dsouffle'],[22,'verglas'],[28,'dgriffe'],[34,'blizzard']],
  G:BEG('bipede','tall',.85,'#6ab8e0','#e8f8ff','#ffffff','fierce','spikes','horns','claws','tail','two','belly'),
  d:"Un dragon adolescent qui se rafraîchit en se roulant dans la neige des Hautes Fagnes. Son dos est assez large pour une personne, et assez froid pour la réveiller.",cry:'Frima-drake !'},
 blizzaragon:{n:'Blizzaragon',t:['Dragon','Glace'],b:[96,100,96,84],xp:250,cr:45,L:[[1,'verglas'],[1,'dgriffe'],[40,'dpique'],[46,'bisefagnes'],[54,'dcolere']],
  G:BEG('quadrupede','tall',1.3,'#4a98d0','#d8f4ff','#ffffff','fierce','crown','horns','wings','tail','four','glow'),
  d:"Quand il passe au-dessus d'une ville, il neige en plein mois d'août. Il garde le Signal de Botrange et ne descend que pour les voyageurs qu'il respecte.",cry:'Blizza-RRAAH !'},
 // --- Ténèbres
 ombrillon:{n:'Ombrillon',t:['Dragon','Ténèbres'],b:[42,54,40,52],xp:62,cr:45,evo:[22,'nuitadrake'],L:[[1,'bousculade'],[1,'regard'],[6,'morsure'],[12,'dsouffle'],[18,'pave']],
  G:BEG('bipede','round',.55,'#4a3a6a','#a04ae8','#d8c8f0','sleepy','none','horns','arms','tail','two','glow'),
  d:"Un bébé dragon qui dort le jour et chaparde la nuit. On retrouve dans son nid des clés, des bouchons de bière et une chaussette.",cry:'Ombri… zzz.'},
 nuitadrake:{n:'Nuitadrake',t:['Dragon','Ténèbres'],b:[60,80,56,72],xp:142,cr:45,evo:[40,'tenebragon'],L:[[1,'morsure'],[1,'dsouffle'],[22,'pave'],[28,'dgriffe'],[34,'nuitbxl']],
  G:BEG('bipede','tall',.85,'#2a2040','#8a3ad8','#c8a8f0','fierce','spikes','horns','claws','tail','two','glow'),
  d:"Un dragon adolescent qui vole sans bruit au-dessus des toits de Liègenoir. Il accepte qu'on le monte, mais seulement la nuit, et sans lampe.",cry:'Nuita-drake…'},
 tenebragon:{n:'Ténébragon',t:['Dragon','Ténèbres'],b:[88,114,80,100],xp:250,cr:45,L:[[1,'pave'],[1,'dgriffe'],[40,'dpique'],[46,'triplecroc'],[54,'dcolere']],
  G:BEG('quadrupede','tall',1.3,'#1a1428','#7a2ad0','#ff3b5c','fierce','crown','horns','wings','tail','four','glow'),
  d:"Ses ailes avalent la lumière des réverbères. Quand il se pose sur le Perron, les étoiles s'éteignent une à une, puis se rallument quand il repart.",cry:'Téné-GRRRAAH !'},
 // --- Électrik
 etincillon:{n:'Étincillon',t:['Dragon','Électrik'],b:[42,48,40,56],xp:62,cr:45,evo:[22,'voltadrake'],L:[[1,'bousculade'],[1,'grogne'],[6,'etincelle'],[12,'dsouffle'],[18,'atomium']],
  G:BEG('bipede','round',.55,'#f6c80f','#3a8ae8','#fff6c0','round','antennae','horns','arms','tail','two','stripes'),
  d:"Un bébé dragon qui grésille quand on le caresse. Il recharge les téléphones en s'asseyant dessus, et parfois il les fait fondre.",cry:'Étin-zzzip !'},
 voltadrake:{n:'Voltadrake',t:['Dragon','Électrik'],b:[58,72,56,84],xp:142,cr:45,evo:[40,'fulguragon'],L:[[1,'etincelle'],[1,'dsouffle'],[22,'atomium'],[28,'dgriffe'],[34,'foudre']],
  G:BEG('bipede','tall',.85,'#e8b80c','#2a6ad8','#fff0a0','fierce','antennae','horns','claws','tail','two','stripes'),
  d:"Un dragon adolescent qui file entre les éclairs les soirs d'orage. Le chevaucher, c'est garder les cheveux dressés sur la tête pendant trois jours.",cry:'Volta-drake !'},
 fulguragon:{n:'Fulguragon',t:['Dragon','Électrik'],b:[84,104,78,118],xp:250,cr:45,L:[[1,'atomium'],[1,'dgriffe'],[40,'dpique'],[46,'foudre'],[54,'dcolere']],
  G:BEG('quadrupede','tall',1.3,'#d8a00a','#1a4ac8','#ffffff','fierce','crown','horns','wings','tail','four','glow'),
  d:"Le plus rapide des dragons d'Ardenval : il traverse le pays entre deux coups de tonnerre. Les sphères de l'Atomium s'allument quand il passe.",cry:'Fulgu-KRRRAAK !'},
 // --- Plante
 moussillon:{n:'Moussillon',t:['Dragon','Plante'],b:[50,46,50,42],xp:62,cr:45,evo:[22,'sylvadrake'],L:[[1,'bousculade'],[1,'grogne'],[6,'feuille'],[12,'dsouffle'],[18,'fouet']],
  G:BEG('bipede','round',.55,'#6aa83a','#b8e07a','#f0f8d8','round','leaves','horns','arms','tail','two','spots'),
  d:"Un bébé dragon couvert de mousse. S'il reste trop longtemps immobile, des champignons lui poussent sur le dos ; ça le fait rire.",cry:'Mou-mousss !'},
 sylvadrake:{n:'Sylvadrake',t:['Dragon','Plante'],b:[72,66,72,58],xp:142,cr:45,evo:[40,'fagnoragon'],L:[[1,'feuille'],[1,'dsouffle'],[22,'houblon'],[28,'dgriffe'],[34,'tranche']],
  G:BEG('bipede','tall',.85,'#4a8a2a','#a0d060','#e8f4c8','fierce','leaves','horns','claws','tree','two','belly'),
  d:"Un dragon adolescent qui sent la forêt après la pluie. Sur son dos, on voyage assis dans les fougères.",cry:'Sylva-drake !'},
 fagnoragon:{n:'Fagnoragon',t:['Dragon','Plante'],b:[104,94,100,78],xp:250,cr:45,L:[[1,'houblon'],[1,'dgriffe'],[40,'dpique'],[46,'tranche'],[54,'dcolere']],
  G:BEG('quadrupede','tall',1.3,'#3a6a2a','#8ac050','#d8f0a0','fierce','tree','horns','wings','tree','four','spots'),
  d:"Le gardien des Hautes Fagnes. Une forêt entière pousse sur son dos ; quand il se pose, on ne le distingue plus d'une colline.",cry:'Fagno-GRAAAH !'}};
for(const[id,d]of Object.entries(DRG_SP)){const cry=d.cry;delete d.cry;registerSpecies(id,d);CRY[id]=cry;if(!DEX.includes(id))DEX.push(id)}
const DRG_LIGNES=[['braisillon','fournidrake','volcadragon','Feu'],['givrillon','frimadrake','blizzaragon','Glace'],['ombrillon','nuitadrake','tenebragon','Ténèbres'],
 ['etincillon','voltadrake','fulguragon','Électrik'],['moussillon','sylvadrake','fagnoragon','Plante']];
const drgStade=sp=>{for(const l of DRG_LIGNES){const i=l.indexOf(sp);if(i>=0&&i<3)return i+1}return 0};
Object.assign(ETY,{
 braisillon:"De <b>braise</b> et du suffixe <b>-illon</b> (comme un oisillon).",fournidrake:"De <b>fournaise</b> et de <b>drake</b>, vieux mot pour « dragon ».",volcadragon:"De <b>volcan</b> et de <b>dragon</b>.",
 givrillon:"De <b>givre</b> et du suffixe <b>-illon</b>.",frimadrake:"De <b>frimas</b>, le brouillard givrant, et de <b>drake</b>.",blizzaragon:"De <b>blizzard</b> et de <b>dragon</b>.",
 ombrillon:"D'<b>ombre</b> et du suffixe <b>-illon</b>.",nuitadrake:"De <b>nuit</b> et de <b>drake</b>.",tenebragon:"De <b>ténèbres</b> et de <b>dragon</b>.",
 etincillon:"D'<b>étincelle</b> et du suffixe <b>-illon</b>.",voltadrake:"De <b>volt</b> et de <b>drake</b>.",fulguragon:"De <b>fulgurant</b> et de <b>dragon</b>.",
 moussillon:"De <b>mousse</b> et du suffixe <b>-illon</b>.",sylvadrake:"Du latin <b>silva</b>, la forêt, et de <b>drake</b>.",fagnoragon:"Des <b>Fagnes</b>, les hauts plateaux de tourbe, et de <b>dragon</b>."});
