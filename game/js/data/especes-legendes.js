/* ---- v2.5 : fossile de Bernissart et Lumons légendaires ----
   Iguanodor / Bernissaure : l'Os de Bernissart (trouvé par les Kétosaures dans la Grotte de Han) ranimé par le
   paléontologue Dollo. Trois légendaires, chacun dans son sanctuaire, derrière une énigme :
   Lumeçon (dragon du Doudou de Mons, au fond de la Grotte de Han), Botrangel (esprit du Signal de Botrange, Hautes Fagnes),
   Wapperzee (le géant Lange Wapper, sur l'épave du banc de sable, en mer du Nord).
   Chargé après especes-belges.js (BEG, registerSpecies, ETY, MOVEFX). */
Object.assign(MV,{
 poucepique:{n:'Pouce-pique',t:'Roche',p:80,a:95,pp:15},
 doudou:{n:'Combat du Doudou',t:'Feu',p:100,a:90,pp:8},
 bisefagnes:{n:'Bise des Fagnes',t:'Glace',p:95,a:90,pp:8},
 maregeante:{n:'Marée du Géant',t:'Eau',p:100,a:90,pp:8},
 ombregeant:{n:'Ombre du Géant',t:'Spectre',p:85,a:100,pp:10}});
Object.assign(MOVEFX,{
 poucepique:async(a,d)=>{sfx(180,.3,'square',.1);await lunge(a,d.base);await Promise.all([fountainFx(D_(d),'rock',10,.32,500,1.2),camShake(220,.12)])},
 doudou:async(a,d)=>{for(const f of[262,330,392])sfx(f,.16,'sawtooth',.06);flashScr('#ff6a1a',380,.35,'screen');await streamFx(A_(a),D_(d),'braise',16,.4,620,.25);
  await Promise.all([fountainFx(D_(d),'star',10,.3,520,1.3),shock(d.base,'#ee8130',2.2),camShake(300,.16)])},
 bisefagnes:async(a,d)=>{sfx(1200,.5,'triangle',.05);flashScr('#bfefff',420,.35,'screen');await streamFx(A_(a),D_(d),'wind',14,.35,560,.2);await Promise.all([fountainFx(D_(d),'drop',14,.3,600,1.6),shock(d.base,'#7fe0e8',2.1)])},
 maregeante:async(a,d)=>{sfx(110,1,'sawtooth',.05);flashScr('#1a3a6a',600,.45,'multiply');await fountainFx(D_(d),'drop',26,.35,800,2.4);await Promise.all([shock(d.base,'#6390f0',2.3),camShake(320,.18)])},
 ombregeant:async(a,d)=>{sfx(160,.6,'sine',.08);flashScr('#2a1a4a',500,.45,'multiply');await orbitFx(D_(d),'ghost',5,.5,700,.9,.5,1.4);await shock(d.base,'#8a6ad0',2)}});
const LEG_SP={
 iguanodor:{n:'Iguanodor',t:['Roche','Plante'],b:[66,78,82,44],xp:150,cr:45,evo:[40,'bernissaure'],L:[[1,'bousculade'],[1,'jetpierre'],[1,'feuille'],[20,'eboulis'],[30,'poucepique'],[36,'houblon']],
  G:BEG('quadrupede','rock',.8,'#6a8a5a','#8a7a5a','#d8c8a0','fierce','spikes','none','claws','tail','four','stripes'),
  d:"Ranimé à partir d'un os trouvé dans la Grotte de Han. Il broute des fougères qui n'existent plus depuis cent millions d'années, alors il se contente de chicons.",cry:'Igua-nooo !'},
 bernissaure:{n:'Bernissaure',t:['Roche','Plante'],b:[96,112,108,62],xp:230,cr:20,L:[[1,'poucepique'],[1,'eboulis'],[1,'houblon'],[44,'tranche']],
  G:BEG('bipede','rock',1.05,'#5a7a4a','#7a6a4a','#e0d0a8','fierce','spikes','horns','claws','tail','two','stripes'),
  d:"Il se tient debout comme les iguanodons qu'on croyait voir au XIXe siècle. Son pouce est une vraie pique : les savants l'avaient d'abord pris pour une corne sur le nez.",cry:'Berni-SAAAURE !'},
 lumecon:{n:'Lumeçon',t:['Feu','Ténèbres'],b:[105,128,98,104],xp:300,cr:4,unique:1,L:[[1,'braise'],[1,'morsure'],[1,'grisou'],[1,'doudou'],[60,'nuitbxl']],
  G:BEG('serpent','tall',1.2,'#2f7a3a','#d8232a','#f6c80f','fierce','spikes','horns','wings','ember','four','glow'),
  d:"Le dragon du Doudou de Mons. Chaque année, dans la légende, saint Georges le combat sur la Grand-Place pendant que la foule tente d'arracher les crins de sa queue, porte-bonheur. Lui dort au fond des grottes le reste de l'année.",cry:'Lumé-ÇOOOON !'},
 botrangel:{n:'Botrangel',t:['Glace','Vol'],b:[100,104,112,118],xp:300,cr:4,unique:1,L:[[1,'givre'],[1,'rafale'],[1,'blizzard'],[1,'bisefagnes'],[60,'pique']],
  G:BEG('volant','tall',1.1,'#e8f4ff','#7fe0e8','#c9b6ff','sleepy','crown','long','wings','tail','none','glow'),
  d:"L'esprit du Signal de Botrange, le point le plus haut de Belgique : 694 mètres. Les soirs de brouillard sur les Hautes Fagnes, il guide les marcheurs égarés vers les caillebotis.",cry:'Botran-geeel…'},
 wapperzee:{n:'Wapperzee',t:['Eau','Spectre'],b:[118,112,104,96],xp:300,cr:4,unique:1,L:[[1,'jet'],[1,'feufollet'],[1,'maree'],[1,'maregeante'],[60,'ombregeant']],
  G:BEG('bipede','tall',1.2,'#3a6a9a','#1a2a4a','#9ad8ff','fierce','helmet','pointy','arms','tail','two','glow'),
  d:"Le Lange Wapper, le géant farceur des quais d'Anversaille : plus on le regarde, plus il grandit. Il s'est installé sur une épave en pleine mer du Nord, loin des regards. Enfin, presque.",cry:'Wap-perzéééé !'}};
for(const id in LEG_SP){const d=Object.assign({},LEG_SP[id]),cry=d.cry;delete d.cry;registerSpecies(id,d);CRY[id]=cry;if(!DEX.includes(id))DEX.push(id)}
Object.assign(ETY,{
 iguanodor:"D'<b>iguanodon</b> et d'<b>or</b>. En 1878, à <b>Bernissart</b> (Hainaut), des mineurs ont trouvé à 322 mètres sous terre une trentaine de squelettes d'iguanodons. On peut les voir à Bruxelles, au Muséum des sciences naturelles.",
 bernissaure:"De <b>Bernissart</b>, le village minier où les iguanodons ont été découverts, et de <b>-saure</b>, « lézard » en grec, comme dans dinosaure.",
 lumecon:"Du <b>Lumeçon</b>, le combat de saint Georges contre le dragon qui se joue chaque année au Doudou de Mons, inscrit au patrimoine de l'humanité. Et ça commence comme <b>Lumon</b>.",
 botrangel:"Du <b>Signal de Botrange</b>, le point culminant de la Belgique (694 m), dans les Hautes Fagnes, et d'<b>ange</b>.",
 wapperzee:"Du <b>Lange Wapper</b>, le géant des légendes d'Anvers, et de <b>zee</b>, « mer » en néerlandais."});
// objets clés
Object.assign(ITEMS,{
 osbernissart:{n:'Os de Bernissart',d:"Un os fossile de cent millions d'années, arraché aux Kétosaures dans la Grotte de Han. Le paléontologue Dollo saura peut-être quoi en faire.",price:0,quest:1},
 planche:{n:'Planche de surf',d:"La planche de Margot. Avec un Lumon de type Eau dans ton équipe, tu peux aller en mer du Nord depuis la digue de la Côte du Nord.",price:0,quest:1},
 lanterne:{n:'Lanterne de mineur',d:"Elle éclaire les galeries de la Grotte de Han. Les Kétosaures l'ont laissée tomber en fuyant.",price:0,quest:1}});
{const s=(bg,fg,txt)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="${bg}" stroke="#1d1626" stroke-width="2"/><text x="16" y="22" font-size="16" text-anchor="middle" fill="${fg}" font-family="sans-serif">${txt}</text></svg>`;
 Object.assign(ICON,{osbernissart:s('#3a2f22','#f4e4b8','🦴'),planche:s('#0a3a5a','#3ef0ff','🏄'),lanterne:s('#2a2010','#ffd84a','🏮')})}
