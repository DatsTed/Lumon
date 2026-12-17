/* Interface v2.5 : équipe toujours sur un seul écran (lignes compactes, plus de flèches de pages), fenêtre de discussion
   des dresseurs IA refaite, animation d'échange façon câble Link de console portable, devlog (notes de mise à jour)
   affiché au lancement après chaque mise à jour et dans les Options. Chargé après aventure.js. */

// ---------- équipe et changement de Lumon : on resserre avant de découper en pages
{const pl=plLayout;plLayout=function(t,L){try{if(L.classList.contains('team')||L.classList.contains('swl')){L.classList.remove('tight');L.classList.add('noanim');void L.offsetHeight;
   if(L.scrollHeight>L.clientHeight+2)L.classList.add('tight');void L.offsetHeight;L.classList.remove('noanim')}}catch(e){}return pl(t,L)}}
{const pl=pickList;pickList=function(...a){const p=pl.apply(this,a);p.then(()=>{const L=$('pList');if(L)L.classList.remove('tight')});return p}}

// ---------- discussion avec les dresseurs IA : même fonctionnement, nouvelle fenêtre
if(typeof netChat==='function'){const nc=netChat;netChat=function(o){const p=nc(o);try{const ov=$('iachat'),pn=ov&&ov.querySelector('.panel');if(pn){pn.classList.add('ic');
  const k=Object.keys(VOY).find(k=>String(o.titre||'').startsWith(VOY[k].n)),v=k&&VOY[k],col=(v&&v.col)||'#3ef0ff';pn.style.setProperty('--ac',col);
  let img='';try{if(k&&CH[k])img=`<img src="${svgURI(chibi(CH[k]))}" alt="">`}catch(e){}
  const h=pn.querySelector('h3');if(h){const t=$('iaT'),nt=$('iaNote');const hd=document.createElement('div');hd.className='ichd';
   hd.innerHTML=`<span class="icav">${img||`<b>${netEsc(String(o.titre||'?').charAt(0))}</b>`}</span><span class="ictx"></span>`;hd.querySelector('.ictx').append(t,nt);h.prepend(hd)}
  const f=$('iaForm');if(f){const b=f.querySelector('button');if(b){b.textContent='➤';b.setAttribute('aria-label','Envoyer')}}
  const log=$('iaLog');if(log){const mo=new MutationObserver(()=>{log.querySelectorAll('p.a:not([data-n])').forEach(e=>{e.dataset.n=1;if(v)e.dataset.who=v.n})});mo.observe(log,{childList:true})}}}catch(e){console.error('chat',e)}return p}}

// ---------- échange : animation câble Link
function tradeAnim(mine,got,name){return new Promise(res=>{if(!mine||!got){res();return}let ov=$('trOv');if(!ov){ov=document.createElement('div');ov.id='trOv';ov.className='ov';document.body.appendChild(ov)}
 const gb=(side,who,m)=>`<div class="gb ${side}"><div class="gbs"><div class="lcd"><div class="lci">${iconHTML(m)}</div><div class="lcn">${netEsc(nm(m))}</div></div></div><div class="gbn">${netEsc(who)}</div><div class="gbk"><i class="dp"></i><i class="ba"></i><i class="bb"></i></div></div>`;
 ov.innerHTML=`<div class="trw"><div class="trh">Échange en cours…</div><div class="trg">${gb('l',S.name||'Toi',mine)}<svg class="cab" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0,30 C25,0 75,0 100,30" /></svg><i class="trb"></i>${gb('r',name,got)}</div><div class="trt" id="trT"></div><small class="trs">Touche pour passer</small></div>`;
 show('trOv');let done=false,skip=false;ov.onclick=()=>{skip=true};
 const ball=ov.querySelector('.trb'),T=$('trT'),L=ov.querySelector('.gb.l .lci'),R=ov.querySelector('.gb.r .lci'),Ln=ov.querySelector('.gb.l .lcn'),Rn=ov.querySelector('.gb.r .lcn');
 const fly=async(ltr)=>{ball.style.display='block';await tween(1400,q=>{if(skip)q=1;const x=ltr?q:1-q,y=Math.sin(x*PI);ball.style.left=(14+x*72)+'%';ball.style.top=(62-y*34)+'%';if(Math.random()<.18)sfx(900+Math.random()*700,.03,'square',.04)});ball.style.display='none'};
 (async()=>{try{T.textContent=`Envoi de ${nm(mine)} à ${name}…`;sfx(660,.08,'square',.06);await sleep(skip?0:500);
   L.classList.add('out');await fly(true);R.classList.add('flash');sfx(523,.1,'square',.06);
   T.textContent=`${name} t'envoie ${nm(got)} !`;await sleep(skip?0:400);R.classList.add('out');await fly(false);
   L.innerHTML=iconHTML(got);Ln.textContent=nm(got);L.classList.remove('out');L.classList.add('flash','in');R.innerHTML=iconHTML(mine);Rn.textContent=nm(mine);R.classList.remove('out','flash');
   for(const f of[523,659,784,1046])sfx(f,.12,'square',.07);T.textContent='Échange réussi !';ov.querySelector('.trh').textContent='Échange terminé';await sleep(skip?150:1300)}catch(e){console.error('échange',e)}
  if(!done){done=true;hide('trOv');ov.innerHTML='';res()}})()})}
async function tradeAnimSafe(mine,got,name){try{if(B)return;await tradeAnim(mine,got,netTxt?netTxt(name,20):String(name))}catch(e){console.error(e);try{hide('trOv')}catch(_){}}}

// ---------- devlog : notes de mise à jour
const DEVLOG=[
 {v:'5.4',d:'17 décembre 2026',t:"Flipper Lumidex",l:[
  ['🕹️',"Un flipper tout neuf","Chez Jalal, refait de zéro : toute la table à l'écran, et le tableau du haut te dit quoi viser."],
  ['🎯',"CAPTURE","Rampe gauche ×3, puis le Kot : un Lumon sauvage. Les Gaufrelins le dévoilent, frappe-le 3 fois : il est à toi."],
  ['✨',"ÉVOLUTION","Rampe droite ×3 : ramasse 3 Speculoos, puis vise le Kot."],
  ['🗺️',"VOYAGE","Boucles ×2 : la table part dans une autre région, avec ses Lumons."],
  ['🍟',"Friterie et boss","Le Kot fait tourner la Friterie. Trois réussites : le Grand Kétosaure, un œuf rare à la clé."],
  ['🐕',"Laïka","Elle renvoie la bille qui tombe sur le côté. WOUF !"]]},
 {v:'5.3',d:'17 décembre 2026',t:"Retours de partie",l:[
  ['🌉',"Le pont de l'éclusier","Le pont-levis de la Route 4 se traverse à nouveau dans les deux sens, même après avoir rechargé ta partie."],
  ['⏩',"« Passer » en mode test","Le bouton répond enfin au doigt, et il marche aussi dans les combats en 2 contre 2 (le duel compte comme gagné)."],
  ['🔆',"L'écran reste allumé","Le téléphone ne se met plus en veille pendant que tu joues, combat auto compris. Il se remet en veille normalement quand tu quittes le jeu."],
  ['🐈',"Le chat ne bloque plus la porte","Les animaux et passants qui se promènent ne s'arrêtent plus devant une porte, et s'écartent si tu restes collé à eux."],
  ['⏸️',"AUTO prudent","En combat auto, quand ton Lumon passe sous 25 % de ses PV, le combat se met en pause et te rend la main. Soigne-le ou change de Lumon et l'AUTO repart tout seul, ou touche AUTO."],
  ['🎯',"Chance de capture","Sous le nom d'un Lumon sauvage : capture facile, possible ou difficile. Un Lumon endormi, empoisonné ou affaibli (une stat baissée, merci Aboiement) s'attrape plus facilement."],
  ['⚔️',"Revanches visibles","Un dresseur battu te dit de revenir plus tard. Quand il est prêt, une icône VS flotte au-dessus de lui, et lui parler propose la revanche."],
  ['💡',"Conseils","Après ta première victoire, une astuce explique comment donner un objet à tenir. Le Scout Jules te prévient du Kétosaure qui traîne plus haut sur la Route 1 (son Terrilou passe au niveau 6)."]]},
 {v:'5.2',d:'16 décembre 2026',t:"Tableau d'honneur",l:[
  ['🏆',"Les Succès sur un seul écran","Fini le livre de six pages : Menu → Succès montre ta progression, cinq onglets (Histoire, Villes et légendes, Amis et nuits, Collection, Voyages et jeux) et une grille de médailles. Touche une médaille pour savoir comment l'obtenir."]]},
 {v:'5.1',d:'16 décembre 2026',t:"Autoroute d'Ardenval",l:[
  ['🚕',"La Carte Ruber VIP s'utilise","Dès que tu as la carte d'Alex : Menu → « Ruber VIP » (ou Sac → la carte → « Utiliser »). Taxi vers une ville déjà visitée, autoroute d'Ardenval, ou une course et retour au même endroit."],
  ['🛣️',"L'autoroute d'Ardenval","Alex arrive dans sa Ruber, tu montes, et c'est parti : portiques bleus, circulation, la sortie de ta ville en vert. Balade tranquille ou course."],
  ['🏁',"Le mode course de High & Rouillé","La course est le vrai mode course de High & Rouillé : volant, frein, DRIFT, GAZ et NITRO, 5 rivaux sur l'Autoroute d'Ardenval, au volant de l'Ostwald Executive. Ta place rapporte de l'argent, et Alex tient le compte des victoires."]]},
 {v:'5.0',d:'16 décembre 2026',t:"Flipper d'Ardenval",l:[
  ['🎰',"Neuf plateaux redessinés","Chaque table du flipper du Smile and Eat a son décor dans le style du jeu : le cornet de frites, la ville la nuit et son vinyle, la fontaine de Spa, les terrils et le chevalement, l'Atomium et le métro, les planètes, la route d'Ardenval, les anneaux néon, la tour à l'œuf d'or. Un Lumon mascotte sur chaque table."],
  ['🎯',"Flèches et anneau","Des flèches lumineuses CAPTURE et ÉVOLUTION sur les couloirs de retour, un anneau du Lumidex autour du trou central et le bandeau d'Ardenval en bas du plateau."]]},
 {v:'4.9',d:'16 décembre 2026',t:"Les Nuits du Perron",l:[
  ['🌃',"Le Perron Noir rouvre","Après la chute du Baron, Jade et les filles reprennent le club où il les retenait : c'est devenu leur club techno underground. Réservé aux adultes : le videur demande l'âge à l'entrée."],
  ['📜',"Les Nuits du Perron","Une série de quêtes avec Jade tout au long de l'aventure : chasser les derniers dealers, convaincre Lil Perron de mixer et faire les lumières de la soirée d'ouverture, porter le carnet noir du Baron à l'Inspecteur Lambert, puis une dernière fête avec toute la bande."]]},
 {v:'4.8',d:'16 décembre 2026',t:"Dans les nuages",l:[
  ['🐉',"Les dragons d'Ardenval","Un nouveau type, Dragon, et cinq lignées qui naissent d'un œuf : Braisillon (Feu), Givrillon (Glace), Ombrillon (Ténèbres), Étincillon (Électrik), Moussillon (Plante). Bébé, puis adolescent au niveau 22, puis adulte au niveau 40."],
  ['🥚',"Mira la dragonnière","Au Ranch, Mira garde un nid d'œufs de dragon. Il te faut le carnet d'élevage de Petit Arnaud. Un premier œuf au choix, puis un de plus à chaque nouvelle médaille, et tous les autres quand le Lumeçon t'a reconnu."],
  ['☁️',"Voler à dos de dragon","Un dragon adolescent ou adulte dans l'équipe : ouvre la Carte d'Ardenval et touche une ville déjà visitée. Ton dragon se pose, tu montes sur son dos, il s'envole au-dessus des nuages et te dépose dans la ville choisie."]]},
 {v:'4.7',d:'16 décembre 2026',t:"Ça mord !",l:[
  ['🎣',"La pêche","Face à l'eau, canne en poche, la bulle d'action apparaît : lance, attends que le bouchon plonge (pas trop tôt !), ferre, puis mouline sans casser la ligne. Le Lumon pêché se bat, et tu peux le capturer."],
  ['🐟',"20 Lumons d'eau","Chaque eau a ses Lumons : rivière, canal et fleuve, mer du Nord, océan (au large, quand il n'y a que de l'eau autour du bouchon), étang, rivière souterraine. Et quatre rois des eaux, très rares, plus Abyssor au fond de l'océan."],
  ['🏆',"Cannes et hameçons","Vieille canne (Pêcheur Jef, après la 1re médaille), Bonne canne (Pêcheur Albert, Route 6, après la 4e), Super canne (Pêcheur Rik, en mer), et la légendaire Canne de Lange Wapper (le gardien du phare, quand les quatre rois sont pris) : IV presque parfaits. Hameçons plombé, lumineux et doré à équiper depuis leur fiche."]]},
 {v:'4.6',d:'16 décembre 2026',t:'Bête de scène',l:[
  ['🎭','Le Grand Concours de la Scène',"Au Théâtre Tchantchès (Outremeuse), après le retour de Tchantchès : Adnan, metteur en scène, réunit Nour, Fifi, Amin et Younes pour un concours. Choisis ta vedette, répète, puis joue la pièce « Li Lumon d'Outremeuse » en trois tableaux. Ensuite, soirées libres pour battre ton record. Le théâtre a enfin une vraie porte en bois."],
  ['💃','Mini-jeu de danse',"Les pas tombent dans quatre couloirs (Saut, Tourne, Pose, Bras) : touche au bon moment, sur une batterie techno. Quand le cercle « POSE ! » apparaît, touche-le avant que l'anneau se referme. Ton Lumon danse sur scène, sous les projecteurs et la boule à facettes."],
  ['🎒',"Fiche des objets et Carnet d'élevage","Dans le Sac, touche le cadre de l'objet choisi : sa fiche complète s'ouvre (description entière, comment s'en servir). Le Carnet d'élevage s'ouvre depuis sa fiche : tes œufs et leurs pas restants, la couveuse, les enclos (entente, prochain œuf) et comment aller plus vite."]]},
 {v:'4.5',d:'16 décembre 2026',t:'Ponts droits',l:[
  ['🌉','Ponts et barrières',"Le pont-levis de la Route 4 a ses garde-corps dans le bon sens, et plus aucun panneau du « jeu de la Taupe » ne se pose sur un pont ou au bord de l'eau. La barrière de Jourdanfritte ne se contourne plus par le sud, le quai d'Anvers a son garde-corps. Toutes les cartes sont vérifiées : chaque pont se traverse dans les deux sens, aucune barrière ne se contourne."],
  ['🏘️','Villes',"Liègenoir : les deux maisons de la rue des Vitrines sont côte à côte, porte au milieu (avant, l'une cachait l'autre). Charleroc : le terril qui cachait une porte est plus bas. Ixellette : Doudoune attend à côté de Françoise, plus derrière la maison. Ranch : les clôtures des enclos suivent leur contour."],
  ['📓','Journal et confort',"Le journal de quêtes écrit sur les lignes du carnet. Le son se coupe quand le jeu passe en arrière-plan (autre appli, écran verrouillé). Mode test : un bouton « ⏩ Passer » compte le combat comme gagné."]]},
 {v:'4.4',d:'15 décembre 2026',t:'226 marches',l:[
  ['🦁','Route 3 : Waterloo',"Un chemin part vers le sud : la Butte du Lion et son lion de fonte, le Panorama de la bataille (une rotonde à visiter, avec sa toile circulaire… et un secret du peintre), le camp de la reconstitution. Quête : un Lionbutte a volé le bicorne de l'Empereur ! Monte les 226 marches en moins de 30 secondes pour le rattraper au sommet."]]},
 {v:'4.3',d:'15 décembre 2026',t:"C'est jeudi",l:[
  ['⚛️',"Bruxellia : on peut monter dans l'Atomilum","« On peut monter dedans… le jeudi. » Aujourd'hui, c'est jeudi ! Entrée au pied de la structure : la sphère de base et l'Expo 58, le tube et son escalator de 35 mètres, la sphère du sommet et son panorama. Quête : les neuf sphères se sont éteintes. Refais la séquence de lumières de la maquette… et affronte la reine qui boit le courant. Ensuite, l'ascenseur remarche, et la nuit, l'Atomilum brille sur Bruxellia."]]},
 {v:'4.2',d:'15 décembre 2026',t:'Long cou',l:[
  ['🦢','Route 8 : Bruges',"Un chemin part vers le sud des polders : les canaux et leurs ponts, les maisons à pignons, la Grand-Place et sa friterie, la dentellière, le béguinage, le Lac d'Amour et ses cygnes. Quête-enquête : Lanchals, le plus vieux cygne, a disparu. Trois indices, trois suspects… à toi de trouver le coupable."],
  ['🛠️','Correction importante',"Depuis la v4.1, parler à Jef, le champion de l'arène des Éoliennes (Côte du Nord), lançait par erreur le dialogue du veilleur de Malines : la Médaille Éolienne était impossible à gagner. C'est réparé, et un nouveau test vérifie qu'aucun nom ne s'écrase plus entre deux fichiers."]]},
 {v:'4.1',d:'15 décembre 2026',t:'Maneblussers',l:[
  ['🌕','Route 4 : Malines',"Après le pont-levis, un chemin part vers l'ouest : la Grand-Place, la tour Saint-Rombaut et ses cadrans géants, l'école de carillon, l'Opsinjoorke qui vole dans son drap. Quête : le sommet de la tour rougeoie, « Au feu ! »… À toi de rassembler la brigade."]]},
 {v:'4.0',d:'15 décembre 2026',t:'Le cheval Bayard',l:[
  ['🎷','Route 6 : Dinant',"Un chemin part vers l'est, au bord de la Meuse : le pont aux saxophones géants, la collégiale et son bulbe, la citadelle et ses 408 marches, la maison de Monsieur Sax, le Rocher Bayard. Quête : retrouve les quatre fers de Bayard… et vois le cheval de la légende franchir la Meuse."],
  ['🦇','Grottes de Remouchamps',"Les grottes de la v3.7, à l'ouest de la Route 7, portaient le même nom que la Grotte de Han, juste à côté. Elles s'appellent maintenant les grottes de Remouchamps, avec leur Cathédrale et le Rubicon, la plus longue rivière souterraine qu'on visite en barque."]]},
 {v:'3.9',d:'15 décembre 2026',t:'Requiem',l:[
  ['⛪','Route 2 : l\'abbaye de Villerès',"Un chemin part vers l'est : les ruines d'une abbaye cistercienne, sa nef sans toit et sa rosace, le cloître, le réfectoire, la crypte des abbés. Quête : rends son chant à Frère Anselme, le moine fantôme."]]},
 {v:'3.8',d:'15 décembre 2026',t:'Meyboom',l:[
  ['🌳','Bruxellia : les Marolles',"Sous le Palais de justice, descends vers l'ouest : la place du Jeu de Balle et son marché aux puces, les cafés, l'ascenseur. Quête : planter le Meyboom avant que les étudiants de Louvain ne le volent."]]},
 {v:'3.7',d:'15 décembre 2026',t:'Sous la roche',l:[
  ['🦇','Route 7 : les grottes de Remouchamps',"Un sentier part vers l'ouest : galeries en labyrinthe, la Cathédrale et son spectacle de lumières, le Rubicon souterrain. Quête : Noah s'est perdu, et on ressort en barque… en sonnant la cloche des bateliers."]]},
 {v:'3.6',d:'15 décembre 2026',t:'Légendes',l:[
  ['🎭','Liègenoir : Outremeuse',"À l'est, passe la passerelle : le marché de la Batte, la statue de Tchantchès et le théâtre de marionnettes. Quête : Tchantchès a disparu, et le grand spectacle du 15 août."],
  ['🏛️',"Namuroc : le Parlement d'Ardenval","Le hall, l'hémicycle et la bibliothèque se visitent. Après la chute de Grognon, quête : réunir trois députés pour voter la loi contre la Poudre d'Éclat."],
  ['🧊','Bastognac : le Bois des Nutons',"À l'ouest, le hameau des Nutons et leur grotte gelée : on glisse sur la glace jusqu'au rocher. Quête : rallumer la lanterne du hameau."],
  ['🗼','Côte du Nord : les Dunes et le phare',"À l'ouest de la digue : les dunes, un pêcheur de crevettes à cheval et un phare sur trois niveaux. Quête : la foudre a grillé la dynamo, et une tempête arrive."]]},
 {v:'3.5',d:'15 décembre 2026',t:'Cœur de ville',l:[
  ['📕','Le Lumidex, un vrai appareil',"Coque rouge, lentille bleue, écran où le Lumon tourne en 3D, pages INFO, STATS, NOM et l'habitat. La croix fait défiler, glisse du doigt aussi."],
  ['🐄',"Tableau de l'élevage","Au Ranch, tout sur un écran : les deux enclos, l'entente en cœurs, la barre du prochain œuf, la couveuse et tes œufs. Confier se fait en tuiles."],
  ['🎨','Un style par menu',"L'équipe en bleu ceinture, les options en boîtier, le journal en carnet à spirale, les succès en vitrine, une enseigne par boutique."],
  ['⛏️','Charleroc : le Bois du Cazier',"À l'est, le musée de la mine, la descente en cage, la galerie Sainte-Barbe et le mémorial. Quête : la lampe de Giuseppe."],
  ['💎','Anversaille : le Quartier du Diamant',"À l'ouest, la Tour du Diamant sur trois étages. Quête : qui a volé le Cœur de l'Escaut ? Interroge, cherche les indices, accuse."],
  ['🔔','Gandoux : le Beffroi',"Le beffroi se visite enfin : archives, carillon, balcon avec vue sur la ville. Quête : le carillon fantôme."],
  ['🥚','Éclosions',"L'œuf prend les couleurs du type, se fissure, la caméra s'approche, la coquille éclate et le bébé rebondit."]]},
 {v:'3.4',d:'14 décembre 2026',t:'Grandeur',l:[
  ['🗄️','Nouveau PC en boîtes',"Ton équipe à gauche, des boîtes de 30 cases, et la fiche lisible du Lumon touché : stats, caractère, potentiel, attaques. On déplace d'un toucher."],
  ['🏛️','Bruxellia agrandie',"La capitale s'étend vers le sud : Palais de justice visitable (échafaudé !), place de l'Atomilum, échoppes. La Ligue est au bout de l'Allée des Champions."],
  ['🎯','Coup parfait',"Quand tu attaques, tape au moment où l'anneau touche le cercle doré : dégâts bonus et enchaînements. Jamais en combat auto."],
  ['🧬','Fusions plus belles',"On reconnaît les deux parents, le dos prend la couleur du second, et un cristal d'Éclat flotte au-dessus de la tête."],
  ['🍟','Jourdanfritte et Méga',"La barrière de la Route 5 ne se contourne plus, une porte n'est plus bouchée par un buisson, et la Méga-évolution se voit en grand."]]},
 {v:'3.3.1',d:'14 décembre 2026',t:'Évolution visible',l:[
  ['🌱',"Plus d'écran noir à l'évolution","Après un combat, la question « … est prêt à évoluer » était posée sous l'écran noir : on ne voyait rien. L'écran se rallume maintenant avant la question."]]},
 {v:'3.3',d:'12 décembre 2026',t:'Le grand contrôle',l:[
  ['🎬','Tout a été rejoué',"Chaque technique, méga-attaque et cinématique rejouée et contrôlée : caméra, Lumons et effets reviennent en place."],
  ['🎥','Caméra plus sûre',"Elle ne traverse plus la carte après un combat, et ne passe plus dans les arbres ni les façades pendant les scènes."],
  ['🧭','Écran plus propre',"Menu, quête et joystick s'effacent pendant les cinématiques et les menus ouverts. La pluie se voit enfin."],
  ['🧵','Finitions de la charte',"Notifications et astuces ne se chevauchent plus, volumes et médailles aux couleurs du cuir, rien ne dépasse sur petit écran."]]},
 {v:'3.2',d:'12 décembre 2026',t:'Cuir et toile',l:[
  ['🧵','Une vraie charte graphique',"Tous les menus prennent le style du sac : cuir brun, toile tissée, coutures en pointillé, boutons dorés. Menu, équipe, fiches, Lumidex, options, quêtes, sauvegardes, dialogues et combat."],
  ['📜','Quête plus discrète',"L'objectif ne reste plus affiché en grand : c'est une petite étiquette « Quête » sous le Menu. Il s'affiche en entier quelques secondes quand il change. Touche l'étiquette pour le journal."],
  ['🗺️','Nouvelle carte d\'Ardenval',"Carte redessinée sur parchemin : villes en sceaux rouges, routes numérotées, lieux spéciaux avec leur icône, Meuse, Sambre, Ardennes et Mer du Nord. Plus aérée et lisible, et seules les liaisons qui existent vraiment sont tracées."]]},
 {v:'3.1',d:'12 décembre 2026',t:'Méga-attaques et sac à dos',l:[
  ['⚡','Méga-attaques',"Chaque Méga a son attaque signature, 2 fois par combat : Croc d'Éclipse, Trinité Ardente, Floraison Cristal, Coulée d'Acier, Raz-de-Nacre. Avec sa cinématique."],
  ['🎒','Le sac à dos',"Au début, tu n'as qu'une ceinture à Lumisphères. À Charleroc, maman t'envoie son vieux sac à dos par la Lumi-Poste. Tu le portes sur le dos !"],
  ['🧳','Un vrai sac à compartiments',"Rabat pour les objets importants, grande poche pour les soins, poche avant pour les snacks, filet à Lumisphères, étui à éclats. Touche une poche pour l'ouvrir."]]},
 {v:'3.0.1',d:'12 décembre 2026',t:'Sac et fiches',l:[
  ['🎒','Le Sac répond de nouveau',"La carte dorée « Objet important » (le Bracelet d'Éclat…) restait invisible au milieu de l'écran et avalait les touchers : Sac, Lumons et Lumidex ne s'ouvraient plus. Réparé."],
  ['📈','Évolutions sur les fiches',"La fiche d'un Lumon montre toute sa lignée avec les niveaux (Laïkamobile → N.16 Laïkador → N.36 …) et combien de niveaux il lui reste. Le Lumidex aussi."],
  ['⚡','Méga indiquée',"Les Lumons qui peuvent méga-évoluer portent la mention ⚡ Méga."]]},
 {v:'3.0',d:'12 décembre 2026',t:"L'Éclat ultime",l:[
  ['🎬','Nouvel écran titre',"Le monde en 3D derrière, survolé à la caméra de cinéma, logo doré qui brille et éclats d'Éclat qui montent."],
  ['⚡','Écran VS',"Avant chaque grand duel (arènes, Dolba, boss, Conseil des Quatre, Champion) : toi et ton adversaire face à face, éclair et « VS » qui claque."],
  ['💥','Gros coups',"« SUPER EFFICACE ! » et « COUP CRITIQUE ! » en grand, avec zoom et secousse. Sous 25 % de PV : écran rouge et battements de cœur."],
  ['♥','Le Lien de Laïka',"Une fois par combat, Laïka peut tenir bon à 1 PV pour toi au lieu de tomber K.O."],
  ['🧹','Chasse aux bugs',"Toute la batterie de tests relancée (tous les PNJ, tous les chapitres, la fin) avant la nouvelle partie."]]},
 {v:'2.8.1',d:'11 décembre 2026',t:'Mini-jeux réparés',l:[
  ['🧬','Séquence ADN des fusions',"La fenêtre ne se ferme et ne se rouvre plus à chaque toucher, et chaque base tapée compte enfin, même avec un doigt lent."],
  ['🎮','Tous les mini-jeux',"Même correctif pour la grue du port, l'escalier de Bueren, la joute d'échasses et la pêche à la crevette : boutons stables, plus de touchers perdus."]]},
 {v:'2.8',d:'11 décembre 2026',t:'Méga-Éclat',l:[
  ['⚡','Méga-évolutions',"Avec le Bracelet d'Éclat de la Prof, la jauge d'Éclat se charge en combat : Laïkador, Cerbiscuit et les starters finaux méga-évoluent, en grande cinématique. Gare à Dolba à la Ligue…"],
  ['🏞','Un décor par lieu',"22 nouveaux décors de combat : chaque route et chaque ville a le sien, avec la nuit, la pluie et la neige pendant le combat."],
  ['💥','Du spectacle',"K.O. final au ralenti, célébration de victoire sous les confettis, montée de niveau en combat."],
  ['🚶','Les Voyageurs se baladent',"Margaux, Idriss et Elsa marchent librement dans les villes. Le mode en ligne est mis de côté pour alléger le jeu."],
  ['🪑','Intérieurs plus propres',"Les meubles ne rentrent plus dans les murs, et plus jamais de pluie dans les bâtiments (« À l'abri » sur l'horloge)."]]},
 {v:'2.7',d:'11 décembre 2026',t:'Le jeu en cinématiques',l:[
  ['⚡','Le réveil du Fusionneur',"Quand tu donnes la Lumisphère d'Éclat à la Prof : elle l'insère dans la machine, qui tousse, crachote… puis s'éveille dans une colonne de lumière."],
  ['★','Chaque quête a sa scène',"À chaque nouvelle quête, la caméra tourne autour de toi : quête accomplie barrée, nouvelle quête tamponnée. Les objets importants ont leur carte dorée."],
  ['🎬','Arrivées et grands moments',"Survol de chaque nouveau lieu, caméra qui s'élève en fin de chapitre, colonne de lumière quand un Lumon ou un œuf te rejoint, saut de joie, barrière de la mine, retable de Gandoux."],
  ['☔',"Pas de pluie à l'intérieur","En intérieur (bâtiments, grottes, labo), plus de pluie, de brume ni de bruit de drache."],
  ['⏭','Passer',"Toucher l'écran passe une scène muette ; les dialogues se lisent comme d'habitude."]]},
 {v:'2.6',d:'10 décembre 2026',t:'Portes, médailles et trésors cachés',l:[
  ['🚪','De vraies portes',"Fini les carrés bleus : portes en bois ou vitrées, avec cadre. Elles s'ouvrent quand tu entres (avec le bruit), se referment derrière toi. Entrées de grotte en arche."],
  ['🏅','Présentoir à médailles',"Carte de dresseur › Médailles : un coffret en velours rouge. Chaque nouvelle médaille tourne au centre puis vient se poser dans son alvéole."],
  ['📡','Cherche-objet',"Jeanne, chasseuse de trésors (Bruxellia), te le donne après ta 1re médaille. Bouton 📡 : ça bipe près des objets cachés, tas de terre et cachettes."],
  ['🥫',"Capsules de l'Expo 58","5 capsules temporelles enterrées dans 5 villes, des énigmes de la Taupe sur les routes, et quelques easter eggs (la Frite d'or…)."],
  ['✨','Multi-XP',"Objet à faire tenir : le Lumon gagne la moitié de l'expérience sans combattre. La Prof te l'envoie après la 3e médaille."],
  ['🎤','Décors de combat',"Battle sur la scène du concert de Snow à Charleroc, et un décor par arène (terrils, piscine, château hanté, éoliennes…), grotte, mer, ville, Ligue."],
  ['🪧','Enseignes lisibles',"Le nom de l'Arène de Charleroc n'est plus caché par les piliers."]]},
 {v:'2.5',d:'9 décembre 2026',t:'Légendes, grotte et mer du Nord',l:[
  ['🐉','Trois Lumons légendaires',"Lumeçon (dragon du Doudou), Botrangel (Signal de Botrange) et Wapperzee (le Lange Wapper). Chacun a son sanctuaire et son énigme."],
  ['🕳','Grotte de Han',"Au nord de la Route 7. Galerie noire, braseros du Doudou, Kétosaures qui creusent et le Docteur Ossa."],
  ['🦴','Fossile de Bernissart',"Reprends l'os aux Kétosaures : le paléontologue Dollo ranime Iguanodor (puis Bernissaure)."],
  ['🏔','Hautes Fagnes',"Caillebotis, Croix des Fiancés, garde forestier, skieur et le quiz du Signal de Botrange."],
  ['🌊','Mer du Nord en surf',"Margot te prête sa planche : avec un Lumon Eau, surfe entre les îles, le phare et l'épave."],
  ['🎰','Flippers partout',"Des bornes du flipper de Jalal dans les Maisons des Lumons de Liègenoir, Namuroc, Bastognac, Gandoux et la Côte du Nord."],
  ['❓','Questions pour un Lumon',"Le quiz quotidien de Lola à Bruxellia : 3 questions, des Lumisphères à gagner."],
  ['⇄','Échanges',"Un seul échange par dresseur IA, pour toujours. Nouvelle animation de câble Link à chaque échange."],
  ['💬','Discussions',"Nouvelle fenêtre de chat avec les Voyageurs : portrait, bulles, réponses rapides."],
  ['🔴','Lumisphères',"Le bouton blanc est enfin bien visible, et chaque modèle de Lumisphère a ses couleurs en 3D."],
  ['🔉','Volume des voix',"Nouveau réglage dans Options › Voix."],
  ['👥','Équipe',"Les 6 Lumons tiennent toujours sur un seul écran, sans flèches de pages."]]},
 {v:'2.4',d:'9 décembre 2026',t:'Menus sans défilement',l:[
  ['📑','Plus de défilement',"Options en onglets, boutiques par catégories, Lumidex en grille par pages."],
  ['★','Panneau de quêtes',"Touche la quête à l'écran pour voir tous les détails."],
  ['⚔','Changer de Lumon',"Badges d'efficacité contre l'adversaire et un Lumon conseillé."],
  ['↕','Équipe',"Maintiens puis glisse un Lumon pour changer l'ordre."],
  ['🪪','Fiche du Lumon',"Tout sur un écran, plus sobre."],
  ['🪑','Collisions',"On ne traverse plus les étagères, comptoirs et buissons."],
  ['🗣','Voix',"Voix d'homme ou de femme et un timbre par personnage."]]},
 {v:'2.3',d:'9 décembre 2026',t:'Interface',l:[['📍','Quête lisible',"Sur deux lignes, plus cachée par la mini-carte."],['💾','3 sauvegardes',"Trois emplacements en plus de la sauvegarde auto."],['👥','Menu Équipe',"Redessiné, objet tenu bien visible."]]},
 {v:'2.2',d:'8 décembre 2026',t:'40 Lumons belges',l:[['🥔','40 nouveaux Lumons',"Bintjou, Pralinou, Atomini, Gilloche, Saxolin…"],['🌾','Balade auto',"Combats automatiques dans les hautes herbes."],['🃏','Pochettes',"Trois cartes-objets au hasard au Night White."],['🧬','Labo ADN',"Arbre de famille et simulateur de fusion."]]},
 {v:'2.1',d:'8 décembre 2026',t:'Confort',l:[['🤖','Combat auto',"Et vitesse ×1, ×2, ×3."],['🎒','Objets tenus',"Le Lumon s'en sert tout seul en combat."],['🗣','Voix parlées',"Les personnages parlent avec la voix de l'appareil."]]}];
const DLK='lumons_devlog';
function devlogScreen(){return new Promise(res=>{let ov=$('dlOv');if(!ov){ov=document.createElement('div');ov.id='dlOv';ov.className='ov';document.body.appendChild(ov)}
 let vi=0,pg=0,PER=4,ws=0;const WT=8;   // 8 onglets de versions à la fois, ‹ › pour les plus anciennes (sinon la page défile)
 const draw=()=>{const e=DEVLOG[vi],np=Math.ceil(e.l.length/PER);pg=Math.min(pg,np-1);
  ov.innerHTML=`<div class="panel dl"><div class="dlh"><small>Journal de développement</small><b>Lumons v${e.v}</b><span>${e.t} · ${e.d}</span></div>
  <div class="pltabs">${ws>0?'<span data-w="-1">‹</span>':''}${DEVLOG.slice(ws,ws+WT).map((x,k)=>`<span data-v="${ws+k}" class="${ws+k===vi?'on':''}">v${x.v}</span>`).join('')}${ws+WT<DEVLOG.length?'<span data-w="1">›</span>':''}</div>
  <div class="dll">${e.l.slice(pg*PER,pg*PER+PER).map(([ic,t,d])=>`<div class="dlc"><span class="dli">${ic}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div>
  ${np>1?`<div class="pgr"><button data-p="-1">‹</button><span>${pg+1} / ${np}</span><button data-p="1">›</button></div>`:''}<button class="btn" id="dlX">C'est parti !</button></div>`;
  ov.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{vi=+b.dataset.v;pg=0;sfx(700,.04,'triangle',.05);draw()});
  ov.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ws=Math.max(0,Math.min(DEVLOG.length-1,ws+ +b.dataset.w*WT));vi=ws;pg=0;sfx(700,.04,'triangle',.05);draw()});
  ov.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pg=(pg+ +b.dataset.p+np)%np;sfx(700,.04,'triangle',.05);draw()});
  $('dlX').onclick=()=>{try{localStorage.setItem(DLK,LUMONS_VER)}catch(e){}hide('dlOv');res()};
  const pn=ov.querySelector('.panel');if(pn&&PER>2&&pn.scrollHeight>pn.clientHeight+2){PER--;draw()}};
 show('dlOv');draw()})}
(function(){const tb=document.querySelector('#title .box');if(tb&&!$('bLog')){const b=document.createElement('button');b.id='bLog';b.className='btn alt';b.textContent=`Nouveautés v${LUMONS_VER}`;b.style.display='none';b.onclick=e=>{e.stopPropagation();devlogScreen()};
  const g=$('bGal');(g&&g.parentNode===tb)?g.after(b):tb.appendChild(b)}
 let shown=false;const iv=setInterval(()=>{const t=$('title'),bn=$('bNew');if(!t||!bn)return;const ready=bn.style.display&&bn.style.display!=='none',onTitle=t.classList.contains('show');
  const bl=$('bLog');if(bl)bl.style.display=ready&&onTitle?'inline-block':'none';
  if(!onTitle){if($('dlOv')&&$('dlOv').classList.contains('show')&&shown)hide('dlOv');if(ready||S&&S.flags)clearInterval(iv);return}
  if(ready&&!shown){shown=true;let seen=null;try{seen=localStorage.getItem(DLK)}catch(e){}if(seen!==LUMONS_VER)devlogScreen()}},400)})();

(function(){const st=document.createElement('style');st.textContent=`
#pList.team .prow{padding:5px 10px 5px 6px!important;margin:4px 0;gap:10px!important}#pList.team .tm-por{width:46px;height:46px}#pList.team .tm-por .micon{width:40px;height:40px}#pList.team .tm{gap:3px}#pList.team .tm-n{font-size:15px}
#pList.team .tm-it{font-size:11px}#pList.team.tight .tm-it,#pList.swl.tight .tm-mid .tm-ty{display:none}#pList.team.tight .tm-por,#pList.swl.tight .tm-por{width:38px;height:38px}#pList.team.tight .tm-por .micon,#pList.swl.tight .tm-por .micon{width:34px;height:34px}
#pList.team.tight .prow,#pList.swl.tight .prow{padding:3px 8px 3px 4px!important;margin:3px 0}#pList.team.tight .tm-mid .tm-ty{font-size:10px;padding:0 6px}
#iachat .panel.ic{background:linear-gradient(180deg,#1d1730,#120e1c);border:2px solid var(--ac,#3ef0ff);box-shadow:0 0 22px color-mix(in srgb,var(--ac) 35%,transparent);color:#efe8ff;border-radius:20px;max-height:86vh;display:flex;flex-direction:column}
#iachat .ic h3{gap:8px}.ichd{display:flex;align-items:center;gap:10px;min-width:0;flex:1}.icav{flex:none;width:52px;height:52px;border-radius:50%;overflow:hidden;border:2px solid var(--ac);background:radial-gradient(circle,color-mix(in srgb,var(--ac) 35%,#1d1730),#120e1c);display:flex;align-items:flex-start;justify-content:center}
.icav img{width:100%;height:auto;margin-top:-2px}.icav b{font-size:24px;line-height:48px;color:var(--ac)}.ictx{display:flex;flex-direction:column;min-width:0}.ictx #iaT{font:700 18px Fredoka,sans-serif;color:#fff}.ictx #iaNote{color:#b9add6;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#iachat .ic #iaX{color:#b9add6}#iachat .ic #iaLog{flex:1;min-height:200px;max-height:none;overflow:hidden!important;justify-content:flex-end;background:#0e0b18;border-radius:14px;border:1px solid #2a2240;padding:8px}
#iachat .ic #iaLog p{font-size:14px;border-radius:16px;box-shadow:0 2px 8px rgba(0,0,0,.35)}#iachat .ic #iaLog .u{background:var(--ac);color:#120e1c;border-bottom-right-radius:4px;font-weight:600}
#iachat .ic #iaLog .a{background:#2a2240;color:#efe8ff;border-bottom-left-radius:4px;border:1px solid #3a2f55}#iachat .ic #iaLog .a[data-who]::before{content:attr(data-who);display:block;font-size:10px;color:var(--ac);font-weight:700;margin-bottom:2px}
#iachat .ic #iaLog .s{color:#8a7aaa;font-style:italic}#iachat .ic #iaChips button{background:#16121f;color:#efe8ff;border:1.5px solid #3a2f55;min-height:34px;padding:5px 12px;font-size:13px}
#iachat .ic #iaAct button{background:var(--ac);color:#120e1c;border:0;box-shadow:0 0 12px color-mix(in srgb,var(--ac) 50%,transparent)}#iachat .ic #iaIn{background:#16121f;color:#fff;border:1.5px solid #3a2f55;border-radius:999px}
#iachat .ic #iaForm button{width:44px;border-radius:50%;background:var(--ac);color:#120e1c;font-size:18px;padding:0}
#trOv{z-index:70;background:rgba(8,6,14,.88)}.trw{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(96vw,440px)}.trh{font:700 20px Fredoka,sans-serif;color:#ffd84a}
.trg{position:relative;display:flex;justify-content:space-between;align-items:flex-end;width:100%}.cab{position:absolute;left:18%;right:18%;top:18%;width:64%;height:40%;overflow:visible}.cab path{fill:none;stroke:#2a2a30;stroke-width:3;vector-effect:non-scaling-stroke}
.trb{display:none;position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:radial-gradient(circle,#fff,#ffd84a 45%,#ff8a1a);box-shadow:0 0 14px #ffd84a,0 0 28px #ff8a1a;z-index:2}
.gb{width:40%;background:linear-gradient(180deg,#d6d2cc,#bdb8b0);border-radius:12px 12px 34px 12px;padding:10px 10px 12px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.15),0 6px 16px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:6px}
.gbs{background:#5a5a66;border-radius:8px 8px 22px 8px;padding:8px}.lcd{background:#9bbc0f;border-radius:3px;height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 10px rgba(15,56,15,.5)}
.lci{width:62px;height:62px;display:flex;align-items:center;justify-content:center;filter:grayscale(1) sepia(1) hue-rotate(40deg) saturate(2.2) brightness(.7) contrast(1.4);transition:none}.lci .micon{width:60px;height:60px}.lci.out{visibility:hidden}.lci.flash{animation:gbf .5s steps(2) 3}
.lcn{font:700 11px monospace;color:#0f380f;text-transform:uppercase;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}@keyframes gbf{50%{opacity:.2}}
.gbn{font:700 12px Fredoka,sans-serif;color:#3a3a8a;text-align:center;letter-spacing:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gbk{position:relative;height:30px}.gbk .dp{position:absolute;left:6px;top:4px;width:22px;height:22px;background:linear-gradient(#2a2a30,#2a2a30) center/7px 22px no-repeat,linear-gradient(#2a2a30,#2a2a30) center/22px 7px no-repeat}
.gbk .ba,.gbk .bb{position:absolute;width:14px;height:14px;border-radius:50%;background:#a0204a;box-shadow:inset 0 -2px 0 rgba(0,0,0,.3)}.gbk .ba{right:6px;top:2px}.gbk .bb{right:24px;top:10px}
.trt{font:600 16px Fredoka,sans-serif;color:#efe8ff;text-align:center;min-height:22px}.trs{color:#6a5a8a;font-size:11px}
#dlOv{z-index:80}.panel.dl{width:min(94vw,460px);display:flex;flex-direction:column;gap:10px;text-align:left;background:linear-gradient(180deg,#1d1730,#120e1c);border:2px solid #ffd84a;box-shadow:0 0 24px rgba(255,216,74,.3)}
.dlh{display:flex;flex-direction:column;align-items:center;text-align:center}.dlh small{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#3ef0ff}.dlh b{font:700 24px Fredoka,sans-serif;color:#ffd84a}.dlh span{font-size:13px;color:#b9add6}
.dll{display:flex;flex-direction:column;gap:7px}.dlc{display:flex;gap:10px;align-items:flex-start;border:1px solid #3a2f55;border-radius:14px;padding:8px 10px;background:#17122a}.dli{font-size:22px;line-height:1;flex:none;width:30px;text-align:center}
.dlc b{display:block;font-size:14px;color:#efe8ff}.dlc small{display:block;font-size:12px;color:#b9add6;line-height:1.35}#dlX{align-self:center}`;document.head.appendChild(st)})();
