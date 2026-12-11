"""Test de la v2.4 : barre de quête sous la mini-carte + panneau de quêtes, efficacité au changement de Lumon,
équipe réordonnable en glissant, fiche sur un seul écran, menus sans défilement (onglets, catégories, pages),
collisions des meubles, voix des personnages.
Usage : python tools/test_v24.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

RECT = '(id)=>{const e=document.getElementById(id);const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom,getComputedStyle(e).display]}'
NOSCROLL = '()=>{const L=document.getElementById("pList");L.querySelectorAll(".prow").forEach(r=>r.style.animation="none");const ok=L.scrollHeight<=L.clientHeight+2;L.querySelectorAll(".prow").forEach(r=>r.style.animation="");return ok}'


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')  # v3.1 : sac déjà reçu (la livraison est testée par test_v31)
        g.js('()=>{window.__auto=false;S.party.length=0;for(const[sp,lv]of[["laikamobile",24],["chicorin",22],["frituron",30],["pralinou",18],["atomax",33],["drachon",15]])S.party.push(mkMon(sp,lv));refreshFollower();F().badge1=1;F().r2scene=1;F().younesMet=1}')

        # --- 1. quête sous la mini-carte, toucher = panneau de quêtes
        g.js('()=>{objText=()=>"Défie l\'arène de Charleroc (type Roche) : Dolba t\'attend au fond de la salle, derrière les rochers";setObj();document.getElementById("minimap").style.display="block"}')
        g.p.clock.run_for(5000)
        o, mm, nb = g.js(RECT, 'obj'), g.js(RECT, 'minimap'), [0,0,0,0,'none' if g.js('()=>!document.getElementById("netBtn")') else 'bloc']
        verif('quête sous la mini-carte (plus rien ne la cache)', o[1] >= mm[3] + 2 and o[2] > 380, '%s / %s' % (o, mm))
        verif('bouton Réseau en bas à droite, loin de la quête', nb[4] == 'none' or (nb[1] > 500 and nb[2] > 370), str(nb))
        g.js('()=>document.getElementById("obj").click()'); g.p.clock.run_for(400)
        verif('toucher la quête ouvre le panneau de quêtes', g.js('()=>document.getElementById("qOv").classList.contains("show")&&/Dolba t.attend au fond/.test(document.querySelector("#qOv .qtxt").textContent)'))
        verif('panneau : quêtes secondaires détaillées', g.js('()=>document.querySelectorAll("#qOv .qc").length>=2&&/enveloppe/i.test(document.getElementById("qOv").textContent)'))
        g.js('()=>document.getElementById("qX").click()'); g.attendre(g.libre(), 30)
        g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(500)
        g.js('()=>[...document.querySelectorAll("#pList .prow")].find(r=>/Quêtes/.test(r.textContent)).click()'); g.p.clock.run_for(400)
        verif('Menu > Quêtes ouvre le même panneau', g.js('()=>document.getElementById("qOv").classList.contains("show")'))
        g.js('()=>document.getElementById("qX").click()'); g.p.clock.run_for(400)

        # --- 2. équipe : glisser pour réordonner, puis la fiche du bon Lumon
        g.js('()=>document.querySelector("#pList .prow").click()'); g.p.clock.run_for(500)
        verif('équipe : 6 Lumons sans défilement', g.js(NOSCROLL) and g.js('()=>!document.getElementById("plPager")'))
        r0 = g.js('()=>{const r=document.querySelectorAll("#pList .prow")[0].getBoundingClientRect(),r2=document.querySelectorAll("#pList .prow")[1].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r2.top-r.top]}')
        x, y, step = r0
        g.p.mouse.move(x, y); g.p.mouse.down(); g.p.clock.run_for(400)
        for k in range(1, 9): g.p.mouse.move(x, y + step * 2 * k / 8); g.p.clock.run_for(20)
        g.p.mouse.up(); g.p.clock.run_for(600)
        verif('glisser Laïkamobile de la place 1 à la place 3', g.js('()=>S.party.map(m=>m.sp).join()') == 'chicorin,frituron,laikamobile,pralinou,atomax,drachon', g.js('()=>S.party.map(m=>m.sp).join()'))
        verif('… la liste reste ouverte (pas de fiche ouverte par erreur)', g.js('()=>document.getElementById("pTitle").textContent==="Ton équipe"'))
        verif('… et « En tête » suit le nouveau premier', g.js('()=>/En tête/.test(document.querySelectorAll("#pList .prow")[0].textContent)&&/Chicorin/.test(document.querySelectorAll("#pList .prow")[0].textContent)'))
        g.js('()=>document.querySelectorAll("#pList .prow")[2].click()'); g.p.clock.run_for(500)
        verif('toucher la 3e carte ouvre la fiche de Laïkamobile', g.js('()=>/Laïkamobile/.test(document.querySelector(".fxt").textContent)'))
        verif('fiche : tout sur un écran (aucun défilement)', g.js(NOSCROLL), str(g.js('()=>{const L=document.getElementById("pList");return[L.scrollHeight,L.clientHeight]}')))
        verif('fiche : boutons visibles sans descendre', g.js('()=>["fxHeld","stMov","stLead","pBack"].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0})'))
        g.js('()=>document.getElementById("stLead").click()'); g.p.clock.run_for(500)
        verif('fiche : « En tête » fonctionne toujours', g.js('()=>S.party[0].sp==="laikamobile"'))
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)

        # --- 3. options en onglets, Lumidex en grille paginée, sans défilement
        g.js('()=>[...document.querySelectorAll("#pList .prow")].find(r=>/Options/.test(r.textContent)).click()'); g.p.clock.run_for(500)
        verif('options : onglets Son / Voix / Combat / Texte / Avancé', g.js('()=>[...document.querySelectorAll("#plTabs span")].map(s=>s.textContent).join()') == 'Son,Voix,Combat,Texte,Avancé')
        g.js('()=>document.querySelectorAll("#plTabs span")[2].click()')
        verif('options : onglet Combat sans défilement', g.js(NOSCROLL) and g.js('()=>[...document.querySelectorAll("#pList .prow")].filter(r=>r.style.display!=="none").every(r=>!/Musique/.test(r.textContent))'))
        g.js('()=>[...document.querySelectorAll("#pList .prow")].find(r=>r.style.display!=="none"&&/Vitesse des combats/.test(r.textContent)).click()'); g.p.clock.run_for(500)
        verif('options : l\'onglet est retenu et le bon réglage change', g.js('()=>OPT.bspd===2&&document.querySelector("#plTabs span.on").textContent==="Combat"'))
        g.js('()=>{OPT.bspd=1;document.getElementById("pBack").click()}'); g.p.clock.run_for(400)
        g.js('()=>{for(const sp of DEX.slice(0,60))S.dex.seen[sp]=1;[...document.querySelectorAll("#pList .prow")].find(r=>/Lumidex/.test(r.textContent)).click()}'); g.p.clock.run_for(700)
        verif('Lumidex : grille paginée, sans défilement', g.js(NOSCROLL) and g.js('()=>document.getElementById("pList").classList.contains("dexgrid")&&!!document.getElementById("plPager")'), str(g.js('()=>{const L=document.getElementById("pList");const v=[...L.children].filter(r=>r.style.display!=="none");return[v.length,v.map(r=>r.offsetTop+":"+r.offsetHeight+":"+(r.offsetParent&&r.offsetParent.id)).slice(0,24).join(" "),L.scrollHeight,L.clientHeight,getComputedStyle(L).padding,document.getElementById("plPager").textContent]}')))
        g.js('()=>document.querySelectorAll("#plPager button")[1].click()')
        verif('Lumidex : page suivante', g.js('()=>{const v=[...document.querySelectorAll("#pList .prow")].filter(r=>r.style.display!=="none");return /N°0(1|2)/.test(v[0].textContent)&&!/N°001/.test(v[0].textContent)}'))
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
        g.attendre(g.libre(), 30)

        # --- 4. boutique par catégories : le bon objet est acheté
        g.js('()=>{S.money=5000;window.__auto=true;window.__shop=1;runScript(shopMenu)}')
        g.attendre('document.getElementById("pick").classList.contains("show")', 30)
        g.js('()=>{window.__auto=false}')
        verif('boutique : onglets par catégorie', g.js('()=>[...document.querySelectorAll("#plTabs span")].map(s=>s.textContent).join()').startswith('Lumisphères,Soins'))
        g.js('()=>document.querySelectorAll("#plTabs span")[1].click()')
        g.js('()=>{window.__s0=S.bag.sirop||0;[...document.querySelectorAll("#pList .prow")].find(r=>r.style.display!=="none"&&/Sirop de Liège/.test(r.textContent)).click()}'); g.p.clock.run_for(500)
        verif('boutique : acheter dans « Soins » donne le bon objet', g.js('()=>(S.bag.sirop||0)===window.__s0+1'))
        verif('boutique : l\'onglet Soins reste ouvert', g.js('()=>document.querySelector("#plTabs span.on").textContent==="Soins"'))
        g.js('()=>{window.__auto=true;document.getElementById("pBack").click()}'); g.attendre(g.libre(), 60)

        # --- 5. changement de Lumon en combat : efficacité contre le Lumon adverse
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null});window.__auto=false;runScript(async()=>{await battle({wild:mkMon("terrilou",6)})})}')
        ok = g.attendre('(()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));return B&&document.getElementById("a3")&&document.getElementById("bMenu").offsetParent!==null})()', 60)
        if not ok: print('ÉTAT', g.js('()=>({B:!!B,busy,dlg:document.getElementById("dlg").style.display,txt:document.getElementById("dlg").textContent.slice(0,120),pick:document.getElementById("pick").className,errs:__errs})'))
        g.js('()=>document.getElementById("a3").click()'); g.p.clock.run_for(500)
        t = g.js('()=>[...document.querySelectorAll("#pList .prow")].map(r=>r.textContent.replace(/\\s+/g," "))')
        verif('changer : « Contre Terrilou Roche Sol »', g.js('()=>/Contre Terrilou/.test(document.getElementById("plFoe").textContent)'))
        verif('changer : Chicorin (Plante) efficace ×4 et conseillé', any('Chicorin' in r and 'Efficace ×4' in r and 'Conseillé' in r for r in t), str(t))
        verif('changer : Atomax (Électrik) sans effet', any('Atomax' in r and 'Sans effet' in r for r in t))
        verif('changer : les 6 Lumons sur un écran', g.js(NOSCROLL) and g.js('()=>!document.getElementById("plPager")'), str(g.js('()=>{const L=document.getElementById("pList");L.classList.add("noanim");const pg=document.getElementById("plPager");if(pg)pg.remove();L.querySelectorAll(".prow").forEach(r=>r.style.display="");const P=L.parentElement;return[P.offsetHeight,getComputedStyle(P).height,getComputedStyle(P).maxHeight,P.getAttribute("style"),getComputedStyle(P.parentElement).display,getComputedStyle(P.parentElement).alignItems,[...P.parentElement.children].map(e=>e.tagName+"."+e.className+":"+e.offsetHeight).join("|"),L.scrollHeight,L.clientHeight,[...L.children].map(r=>r.offsetHeight).join(),document.querySelector("#pick .panel").offsetHeight,innerHeight]}')))
        g.js('()=>{document.getElementById("pBack").click();B.foes[0].hp=0;window.__auto=true}')
        g.attendre('!B&&' + g.libre(), 120)

        # --- 6. collisions : on ne traverse plus les étagères
        verif('étagères de la Boutique Lumi solides', g.js('()=>!walkable(SHOP,5,1)&&!walkable(SHOP,7,1)'))
        verif('collisions : plus de 50 cases de meubles et décors', g.js('()=>Object.values(COLL_EXTRA).reduce((a,l)=>a+l.length,0)>50'))
        verif('rayon du joueur élargi (on ne rentre plus dans les buissons)', g.js('()=>{let p=null;for(let z=2;z<TOWN.H-2&&!p;z++)for(let x=2;x<TOWN.W-2;x++)if(walkable(TOWN,x,z)&&!walkable(TOWN,x,z-1)){p=[x,z];break}const c=cur;cur=TOWN;const r=penAt(p[0],p[1]-.2)>0&&penAt(p[0],p[1]-.1)===0;cur=c;return r}'))

        # --- 7. voix : hommes / femmes, une voix et un timbre par personnage
        g.js('''()=>{const mk=(name,lang)=>({name,lang,voiceURI:name,default:false,localService:true});window.__V=[mk("Thomas","fr-FR"),mk("Amélie","fr-CA"),mk("Google français","fr-FR"),mk("Microsoft Paul - French (France)","fr-FR")];
          Object.defineProperty(speechSynthesis,"getVoices",{value:()=>window.__V,configurable:true})}''')
        v = g.js('()=>["Dolba","Captain","Snow","Luciole","Margaux","Ginette"].map(n=>{const c=castVoice(n);return[n,c.vo&&c.vo.name,+c.pitch.toFixed(2),c.fem]})')
        verif('voix : les hommes ont une voix d\'homme', all(x[1] in ('Thomas', 'Microsoft Paul - French (France)') for x in v[:3]), str(v))
        verif('voix : les femmes ont une voix de femme', all(x[1] == 'Amélie' for x in v[3:]), str(v))
        verif('voix : timbres différents (hauteur propre à chacun)', len(set(x[2] for x in v)) >= 5 and max(x[2] for x in v[:3]) < min(x[2] for x in v[3:]), str(v))
        g.js('()=>{window.__V=[{name:"Google français",lang:"fr-FR"}]}')
        v2 = g.js('()=>[castVoice("Dolba").pitch,castVoice("Luciole").pitch]')
        verif('voix : une seule voix sur l\'appareil → hommes plus graves', v2[0] < .85 and v2[1] > .9, str(v2))

        err = g.js('()=>__errs')
        verif('aucune erreur JavaScript', not err and not g.console, str(err[:3] + g.console[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
