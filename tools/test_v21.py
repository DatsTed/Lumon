"""Test de la v2.1 : combat auto et vitesse, sac de combat par poches, objets tenus, expérience à la capture,
menu en tuiles, options par sections, Labo ADN (arbre et simulateur de fusion), voix parlées.
Usage : python tools/test_v21.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

ESPION = r"""()=>{window.__said=[];const s=say;say=function(n,t,o){window.__said.push(String(t));return s(n,t,o)}}"""
SOIN = '()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.held=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)});window.__res=null;window.__said=[]}'


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url)
        g.js(ESPION)
        verif('version 2.1 ou plus', tuple(int(x) for x in g.js('()=>LUMONS_VER').split('.')) >= (2, 1))

        # --- 1. combat auto ×3 : personne ne touche à rien, le combat se joue tout seul
        g.js(SOIN)
        g.js('''()=>{window.__auto=false;OPT.bauto=1;OPT.bspd=3;window.__vit=0;
          runScript(async()=>{const p=battle({trainer:{name:'Gamin',key:'keto',smart:.3,prize:10,mons:[mkMon('scorion',6),mkMon('pigeolet',6)]}});
            setTimeout(()=>{window.__vit=VIT()},1500);window.__res=await p})}''')
        ok = g.attendre('window.__said.some(t=>/Tu as battu/.test(t))', 120)
        g.js('()=>{window.__auto=true}')  # l'évolution après le combat attend le joueur, c'est voulu
        g.attendre('window.__res&&' + g.libre(), 120)
        verif('combat auto : gagné sans aucun clic', ok and g.js('()=>window.__res') == 'win', str(g.js('()=>[window.__res,__errs.slice(0,2)]'))+str(g.js(T.DIAG)))
        verif('combat auto : vitesse ×3 pendant le combat', g.js('()=>window.__vit') == 3, str(g.js('()=>window.__vit')))
        verif('vitesse ×1 hors combat', g.js('()=>VIT()') == 1)
        verif('boutons AUTO et ×3 dans le combat', g.js('()=>!!document.getElementById("abAuto")&&document.getElementById("abSpd").textContent==="×3"'))

        # --- combat auto face à un Lumon jamais capturé : il attend les ordres
        g.js(SOIN)
        g.js('''()=>{delete S.dex.caught.pigeolet;window.__auto=false;runScript(async()=>{window.__res=await battle({wild:mkMon('pigeolet',3)})})}''')
        ok = g.attendre('!!document.getElementById("a1")', 120)
        verif('nouveau Lumon : le combat auto rend la main', ok and g.js('()=>B.noAuto===1&&/attend tes ordres/.test(document.getElementById("bMenu").textContent)'))
        g.js('()=>{OPT.bauto=0;OPT.bspd=1;window.__auto=true}')
        g.attendre('window.__res&&' + g.libre(), 300)

        # --- 2 + 4. sac par poches, capture et expérience
        g.js(SOIN)
        g.js('''()=>{S.bag.lumisphere=5;S.bag.sirop=3;S.bag.biere=1;window.__xp0=S.party[0].xp;window.__auto=false;delete S.dex.caught.chicorin;OPT.bauto=1;
          SP.chicorin.cr=255;const w=mkMon('chicorin',3);w.hp=1;runScript(async()=>{window.__res=await battle({wild:w})})}''')
        g.attendre('!!document.getElementById("a2")', 120)
        g.js('()=>document.getElementById("a2").click()')
        g.attendre('document.getElementById("pick").classList.contains("show")', 30)
        tabs = g.js('()=>[...document.querySelectorAll("#pTitle [data-t]")].map(e=>e.dataset.t)')
        verif('sac de combat : poches Lumisphères / Soins / Boosts', tabs == ['balls', 'soins', 'boost'], str(tabs))
        g.js('()=>document.querySelector("#pTitle [data-t=balls]").click()')
        g.attendre('document.getElementById("pick").classList.contains("show")&&/Lumisph/.test(document.getElementById("pList").textContent)', 30)
        verif('poche Lumisphères : seulement des balles', g.js('()=>[...document.querySelectorAll("#pList .prow")].every(e=>/Lumisph/.test(e.textContent))'))
        g.js('()=>{__seed(5);document.querySelector("#pList .prow").click();window.__auto=true;OPT.bauto=0}')
        ok = g.attendre('window.__res&&' + g.libre(), 300)
        verif('capture réussie', g.js('()=>window.__res') == 'caught', str(g.js('()=>window.__res')))
        verif('capture : de l\'expérience pour l\'équipe', g.js('()=>S.party[0].xp>window.__xp0&&window.__said.some(t=>/capture rapporte/.test(t))'),
              str(g.js('()=>[window.__xp0,S.party[0].xp]')))

        # --- 3. objets tenus
        verif('donner un objet : menu', g.js('()=>heldOk("sirop")&&heldOk("speculoos")&&heldOk("biere")&&!heldOk("lumisphere")&&!heldOk("eclat_feu")'))
        g.js(SOIN)
        g.js('''()=>{const m=S.party[0];m.held='sirop';m.hp=Math.max(1,Math.floor(m.mhp*.2));window.__hp0=m.hp;
          runScript(async()=>{window.__res=await battle({wild:mkMon('pigeolet',2)})})}''')
        g.attendre('window.__res&&' + g.libre(), 300)
        verif('objet tenu : Sirop bu tout seul sous la moitié des PV', g.js('()=>S.party[0].held==null&&window.__said.some(t=>/gardait sur lui/.test(t))'),
              str(g.js('()=>[window.__hp0,S.party[0].hp,S.party[0].held]')))
        g.js(SOIN)
        g.js('''()=>{const m=S.party[0];m.held='speculoos';m.hp=1;const f=mkMon('hautfourno',70);
          runScript(async()=>{window.__res=await battle({wild:f})})}''')
        g.attendre('window.__res&&' + g.libre(), 400)
        verif('objet tenu : Spéculoos relève le Lumon K.O. une fois', g.js('()=>window.__said.some(t=>/se relève/.test(t))&&S.party[0].held==null'),
              str(g.js('()=>window.__said.filter(t=>/K\\.O|relève/.test(t)).slice(0,4)')))
        g.js(SOIN)
        g.js('''()=>{S.party[0].held='biere';runScript(async()=>{window.__res=await battle({wild:mkMon('pigeolet',2)})})}''')
        g.attendre('window.__res&&' + g.libre(), 300)
        verif('objet tenu : boost pris à l\'entrée en combat', g.js('()=>S.party[0].held==null&&window.__said.some(t=>/de sa poche/.test(t))'))
        verif('objet tenu affiché dans l\'équipe', g.js('()=>{S.party[0].held="sirop";const h=partyRow(S.party[0]);S.party[0].held=null;return /Tient/.test(h)&&h.includes(ITEMS.sirop.n)}'))
        # fiche du Lumon : bouton « Donner un objet »
        g.js('()=>{window.__auto=false;S.bag.chips=2;window.__r=null;statScreen(S.party[0],false).then(r=>window.__r=r)}')
        g.attendre('!!document.getElementById("fxHeld")', 20)
        g.js('()=>document.getElementById("fxHeld").click()')
        g.attendre('document.getElementById("pick").classList.contains("show")&&/Objet tenu par/.test(document.getElementById("pTitle").textContent)', 20)
        g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")].find(e=>/Chips/.test(e.textContent));r.click();window.__auto=true}')
        g.attendre('window.__r&&' + g.libre(), 60)
        verif('fiche : donner des Chips à tenir', g.js('()=>S.party[0].held==="chips"&&S.bag.chips===1'), str(g.js('()=>[S.party[0].held,S.bag.chips,window.__r]')))

        # --- 5. menu en tuiles et options par sections
        g.js('()=>{window.__auto=false;runScript(openMenu)}')
        g.attendre('document.getElementById("pList").classList.contains("tiles")', 20)
        n = g.js('()=>document.querySelectorAll("#pList.tiles .prow").length')
        verif('menu en tuiles (avec Labo ADN)', n >= 11 and g.js('()=>/Labo ADN/.test(document.getElementById("pList").textContent)'), str(n))
        g.js('()=>document.getElementById("pBack").click()')
        g.attendre(g.libre(), 20)
        g.js('()=>{runScript(optionsMenu)}')
        g.attendre('document.getElementById("pick").classList.contains("show")', 20)
        hd = g.js('()=>[...document.querySelectorAll("#pList .hdr")].map(e=>e.textContent)')
        verif('options rangées par sections', hd == ['Son', 'Voix', 'Combat', 'Texte', 'Avancé'], str(hd))
        g.js('()=>{OPT.bspd=1;[...document.querySelectorAll("#pList .prow")].find(e=>/Vitesse des combats/.test(e.textContent)).click()}')
        g.attendre('document.getElementById("pick").classList.contains("show")&&OPT.bspd===2', 20)
        verif('options : vitesse des combats ×2', g.js('()=>OPT.bspd') == 2)
        g.js('()=>{[...document.querySelectorAll("#pList .prow")].find(e=>/Voix des personnages/.test(e.textContent)).click()}')
        g.js('()=>{window.__auto=true}')
        g.attendre(g.libre(), 40)
        g.js('()=>{OPT.bspd=1;OPT.bauto=0}')

        # --- 6. Labo ADN
        tr = g.js('()=>adnTreeHTML("witloof")')
        verif('arbre : ligne d\'évolution Chicorin → Witloof → Endivaure', all(x in tr for x in ('Chicorin', 'Witloof', 'Endivaure')) or 'nd unk' in tr)
        verif('arbre : ADN détaillé', 'Silhouette' in tr and 'Couleurs' in tr)
        fu = g.js('()=>{const m=fuse(mkMon("chicorin",20),mkMon("charbonnet",20));return {sp:m.sp,html:adnTreeHTML(m.sp),par:SP[m.sp].fusion}}')
        verif('arbre d\'une fusion : ses deux parents', 'fusion' in fu['html'] and fu['par'] == ['chicorin', 'charbonnet'])
        sim = g.js('()=>{const p=predictFusion("chicorin","charbonnet");return {t:p.t,names:p.names,html:adnFusionHTML("chicorin","charbonnet"),left:Object.keys(SP).filter(k=>/zzprev/.test(k))}}')
        verif('simulateur : types Plante + Feu', sim['t'] == ['Plante', 'Feu'], str(sim['t']))
        verif('simulateur : noms, stats, gènes', 'Nom probable' in sim['html'] and 'fourchette' in sim['html'] and '50/50' in sim['html'])
        verif('simulateur : aucun Lumon fantôme laissé', sim['left'] == [])

        # --- 7. voix parlées
        g.js('''()=>{window.__dits=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak:u=>window.__dits.push([u.text,+u.pitch.toFixed(2)]),cancel(){},getVoices:()=>[]}});
          window.SpeechSynthesisUtterance=function(t){this.text=t};OPT.vx=2;window.__auto=true;
          runScript(async()=>{await say('Luciole',"Coucou {P} !");await say('Jef',"Salut.");await say('',"Narration.")})}''')
        g.attendre(g.libre() + '&&window.__dits.length>=2', 40)
        d = g.js('()=>window.__dits')
        verif('voix parlées : les personnages parlent, pas la narration', len(d) == 2 and 'Testeur' in d[0][0], str(d))
        verif('voix parlées : une voix plus aiguë pour Luciole que pour Jef', d[0][1] > d[1][1], str(d))
        g.js('()=>{OPT.vx=1}')

        err = g.js('()=>__errs')
        verif('aucune erreur JavaScript', not err and not g.console, str(err[:3] + g.console[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
