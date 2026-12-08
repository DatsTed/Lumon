"""Test du Réseau d'Ardenval (systemes/reseau.js) avec un faux Claude (sample), un faux salon en direct (room, deux onglets reliés
par un BroadcastChannel), une fausse base (db) et un faux user : les Voyageurs (placement, discussion, outils duel/échange/cadeau/
souvenir, repli sans Claude), Luciole dans ta chambre, deux joueurs qui se voient, discutent, se défient et échangent un Lumon,
la sauvegarde en ligne. Usage : python tools/test_reseau.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8', errors='replace')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

FAUX_CLAUDE = r"""(()=>{if(location.pathname.indexOf('/flipper/')>=0)return;
 const me='p'+Math.random().toString(36).slice(2,8);const ch=new BroadcastChannel('faux-salon');let pres={};const peers={};const L=[];
 const peer=(id,p)=>Object.freeze({peer:id,by:null,isMe:id===me,sameTab:id===me,kind:'viewer',guest:false,presence:Object.freeze(Object.assign({},p)),updatedAt:Date.now()});
 const snap=()=>Object.freeze(Object.values(peers));const fire=(j,l,u)=>{const ps=snap();L.forEach(f=>f({peers:ps,joined:j,left:l,updated:u}))};
 peers[me]=peer(me,{});
 ch.onmessage=e=>{const d=e.data;if(d.t==='p'){const neu=!peers[d.peer];peers[d.peer]=peer(d.peer,d.p);fire(neu?[peers[d.peer]]:[],[],neu?[]:[peers[d.peer]])}
  if(d.t==='hello')ch.postMessage({t:'p',peer:me,p:pres})};
 const room={presence(patch){for(const k in patch){if(patch[k]===null)delete pres[k];else pres[k]=patch[k]}peers[me]=peer(me,pres);ch.postMessage({t:'p',peer:me,p:pres});fire([],[],[peers[me]]);return Promise.resolve()},
  onPeers(fn){L.push(fn);setTimeout(()=>fire(snap(),[],[]),0);return()=>{}},peers:snap,connected:()=>true,onConnection(){return()=>{}},emit:()=>Promise.resolve(),on:()=>()=>{}};
 ch.postMessage({t:'hello'});
 const sample=async(input,o)=>{window.__appels=(window.__appels||0)+1;window.__prompt=typeof input==='string'?input:JSON.stringify(input);const t=window.__reponse||'Salut, toi !';
  if(window.__outil){const tl=(o.tools||[]).find(x=>x.name===window.__outil.name);if(tl){try{window.__outilRes=await tl.execute(window.__outil.input)}catch(e){window.__outilRes='ERREUR '+e.message}}window.__outil=null}
  o&&o.onText&&o.onText({text:t,delta:t});return{text:t,truncated:false}};
 window.__store={};const doc=(c,id)=>({get:async()=>{const v=window.__store[c+'/'+id];return{exists:!!v,data:()=>v}},set:async v=>{window.__store[c+'/'+id]=v}});
 const db={collection:c=>({doc:id=>doc(c,id)})};const user={id:async()=>'u-'+me,isOwner:async()=>true};
 window.claude={use:async n=>({sample,room,db,user})[n]||null};window.__moi=me})();"""


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        ctx.add_init_script(FAUX_CLAUDE)
        A = partie(ctx, url)
        A.js('()=>{S.name="Alice";for(const sp of ["hautfourno","krakamoule","pigeolet"])S.party.push(mkMon(sp,60));S.party.forEach(m=>{m.lv=Math.max(m.lv,60);calc(m);m.hp=m.mhp;m.moves.sort((x,y)=>(MV[y.id].p||0)-(MV[x.id].p||0))})}')
        verif('Claude, salon, base et joueur détectés', A.attendre('NET.sample&&NET.room&&NET.db&&NET.uid', 30))
        A.js('()=>{Object.assign(F(),{chapterDone:1,charl:1,badge1:1,brux:1,jfSeen:1,anv:1,lie:1,namu:1});refreshNPCs()}')
        pl = A.js('()=>Object.keys(VOY).map(k=>{const c=VOY[k].c;return [k,c.map.id,!c.hidden,!c.map.solid[c.z*c.map.W+c.x]]})')
        verif('les 3 Voyageurs sont en ville, sur une case libre', all(p[2] and p[3] and p[1] in ('charl', 'brux', 'jf', 'anv', 'lie', 'namu', 'salon') for p in pl), pl)
        verif('ils changent de ville avec les jours', A.js('()=>{const a=Object.keys(VOY).map(k=>voyVille(k,3)).join(),b=[4,5,6,7,8].map(d=>Object.keys(VOY).map(k=>voyVille(k,d)).join());return b.some(x=>x!==a)}'))
        verif('bouton Réseau affiché', A.attendre('getComputedStyle(document.getElementById("netBtn")).display!=="none"', 10))
        # --- Margaux : discussion avec Claude, outil duel
        def ouvrir(k):
            A.js('(k)=>{window.__auto=true;runScript(async()=>{await goMap(SALON,6,8,"up");await voyTalk(k)})}', k)
            return A.attendre('document.getElementById("iachat")&&document.getElementById("iachat").classList.contains("show")', 60)
        def ecrire(t):
            A.js('(t)=>{const i=document.getElementById("iaIn");i.value=t;document.getElementById("iaForm").requestSubmit()}', t)
            A.p.clock.run_for(800)
        verif('Margaux : rencontre puis discussion', ouvrir('margaux'))
        A.js('()=>{window.__reponse="Un duel ? Allez, fieu, en garde !";window.__outil={name:"proposer_duel",input:{}}}')
        ecrire('Salut Margaux, ça te dit un combat ?')
        verif('Claude répond (texte affiché, pas en HTML)', A.js('()=>[...document.querySelectorAll("#iaLog .a")].some(p=>p.textContent.includes("en garde"))'))
        verif('la consigne envoyée à Claude : personnage, règles, contexte', A.js('()=>/Margaux/.test(__prompt)&&/Tout public/.test(__prompt)&&/Alice/.test(__prompt)&&/Joueur : Salut Margaux/.test(__prompt)'))
        verif('outil proposer_duel -> bouton « Accepter le duel »', A.js('()=>[...document.querySelectorAll("#iaAct button")].some(b=>b.textContent.includes("duel"))'))
        A.js('()=>{[...document.querySelectorAll("#iaAct button")].find(b=>b.textContent.includes("duel")).click()}')
        verif('duel contre Margaux joué, elle s’en souvient', A.attendre('S.reseau.v.margaux.duels[0]+S.reseau.v.margaux.duels[1]===1&&' + A.libre(), 600) and A.js('()=>S.reseau.v.margaux.notes.some(n=>n.includes("duel"))'), A.js('()=>JSON.stringify(S.reseau.v.margaux.duels)'))
        # --- Idriss : échange
        verif('Idriss : discussion', ouvrir('idriss'))
        A.js('()=>{window.__reponse="Mon Canardin contre un des tiens ?";window.__outil={name:"proposer_echange",input:{espece:"Canardin"}}}')
        ecrire('On échange ?')
        verif('outil proposer_echange -> bouton', A.js('()=>[...document.querySelectorAll("#iaAct button")].some(b=>b.textContent.includes("Canardin"))'))
        n_avant = A.js('()=>S.party.length+boxOf().length')
        A.js('()=>{[...document.querySelectorAll("#iaAct button")].find(b=>b.textContent.includes("Canardin")).click()}')
        ok = A.attendre(A.libre() + '&&S.reseau.v.idriss.troc===dayNum()', 120)
        verif('échange avec Idriss : Canardin reçu, Idriss garde ton Lumon', ok and A.js('()=>S.party.concat(boxOf()).some(m=>m.sp==="canardin")&&!S.reseau.v.idriss.team.includes("canardin")') and A.js('()=>S.party.length+boxOf().length') == n_avant)
        # --- Elsa : cadeau et souvenir, puis Claude indisponible
        verif('Elsa : discussion', ouvrir('elsa'))
        m0 = A.js('()=>S.bag.megalumi||0')
        A.js('()=>{window.__reponse="Tiens, un petit cadeau.";window.__outil={name:"offrir_cadeau",input:{objet:"megalumi"}}}'); ecrire('Bonjour Elsa !')
        verif('outil offrir_cadeau : objet reçu, une fois par jour', A.js('()=>S.bag.megalumi') == m0 + 1 and A.js('()=>S.reseau.v.elsa.cadeau===dayNum()'))
        A.js('()=>{window.__outil={name:"offrir_cadeau",input:{objet:"megalumi"}}}'); ecrire('Encore un ?')
        verif('2e cadeau du jour refusé', A.js('()=>S.bag.megalumi') == m0 + 1 and A.js('()=>/ERREUR/.test(__outilRes)'))
        A.js('()=>{window.__outil={name:"noter_souvenir",input:{texte:"Il adore les gaufres."}}}'); ecrire("J'adore les gaufres.")
        verif('outil noter_souvenir', A.js('()=>S.reseau.v.elsa.notes.includes("Il adore les gaufres.")'))
        A.js('()=>{window.__outil={name:"offrir_cadeau",input:{objet:"masterlumi"}}}'); ecrire('Une Master ?')
        verif('objet hors liste refusé', A.js('()=>!S.bag.masterlumi'))
        A.js('()=>{NET.sample=null;window.__appels=0}'); ecrire('Tu es là ?')
        verif('sans Claude : réplique du jeu, aucun appel', A.js('()=>__appels===0&&document.querySelectorAll("#iaLog .a").length>0'))
        A.js('()=>{document.getElementById("iaX").click()}'); A.attendre(A.libre(), 30)
        A.js('()=>{NET.sample=window.__fsample||null}')
        # --- Luciole dans ta chambre
        A.js('()=>{F().lucCouple=1;window.__auto=true;runScript(async()=>{await goMap(TOWN,5,21,"up");await TOWN.doors["5,20"]()})}')
        verif('ta chambre : Luciole est là (en couple)', A.attendre('cur===CHAMBRE&&' + A.libre(), 60) and A.js('()=>!NPC.lucCh.hidden'))
        A.js('()=>{window.claude.use("sample").then(s=>{NET.sample=s});}'); A.p.clock.run_for(200)
        A.js('()=>{runScript(lucioleChambre)}'); A.attendre('document.getElementById("iachat").classList.contains("show")', 30)
        A.js('()=>{window.__reponse="Viens là, toi."}'); ecrire('Coucou toi')
        verif('Luciole : réponse de Claude, consigne tendre et pudique', A.js('()=>/pudique/.test(__prompt)&&/Luciole/.test(__prompt)&&S.reseau.luc.hist.length>=2'))
        A.js('()=>{document.getElementById("iaX").click()}'); A.attendre(A.libre(), 30)
        # --- deux joueurs en direct
        Bp = partie(ctx, url)
        Bp.js('()=>{S.name="Bob";S.party.push(mkMon("moulinet",30),mkMon("gaufrelin",20));Object.assign(F(),{brux:1})}')
        A.js('()=>{runScript(async()=>{await goMap(SALON,4,8,"up")})}'); Bp.js('()=>{runScript(async()=>{await goMap(SALON,8,8,"up")})}')
        for _ in range(30):
            A.p.clock.run_for(300); Bp.p.clock.run_for(300)
            if A.js('()=>Object.values(NET.ghosts).some(g=>g.c.map===SALON&&!g.c.hidden)'): break
        verif('Alice voit Bob dans le Salon (avatar en direct)', A.js('()=>Object.values(NET.ghosts).some(g=>g.c.map===SALON&&!g.c.hidden&&g.c.x===8&&g.c.z===8)'))
        Bp.js('()=>{player.x=player.px=7;player.place()}')
        for _ in range(10):
            A.p.clock.run_for(300); Bp.p.clock.run_for(300)
        verif('Bob bouge : Alice le voit bouger', A.js('()=>Object.values(NET.ghosts).some(g=>g.c.x===7&&g.c.z===8)'))
        Bp.js('()=>{const a=NET.peers.find(p=>!p.isMe);netPres({c:{t:Date.now(),s:"Salut Alice !",to:a.peer}})}')
        for _ in range(6):
            A.p.clock.run_for(300); Bp.p.clock.run_for(300)
        verif('message privé reçu', A.js('()=>NET.log.some(l=>l[0]==="Bob"&&l[1]==="Salut Alice !")'))
        A.js('()=>{const g=Object.values(NET.ghosts)[0];window.__choix=[1];runScript(()=>netPeerMenu(g.pe))}')
        ok = A.attendre(A.libre() + '&&(()=>{const p=NET.room.peers().find(q=>q.sameTab);return p&&p.presence.r&&p.presence.r.k==="duel"})()', 900)
        verif('duel contre l’équipe de Bob (jouée par le jeu)', ok, '' if ok else A.js('()=>JSON.stringify({b:!!B,busy,p:NET.lastPres.slice(0,200),gh:Object.values(NET.ghosts).map(g=>[g.c.map.id,(g.pe.presence.t||[]).length])})'))
        # échange Alice -> Bob
        a_sp = A.js('()=>S.party.filter(m=>NET_TROC(m.sp)).map(m=>m.sp)[0]')
        A.js('()=>{const g=Object.values(NET.ghosts)[0];window.__choix=[2];runScript(()=>netPeerMenu(g.pe))}')
        A.attendre(A.libre() + '&&NET.trade', 120)
        for _ in range(10):
            A.p.clock.run_for(300); Bp.p.clock.run_for(300)
        verif('Bob reçoit l’offre d’Alice', Bp.js('()=>!!NET.inbox'))
        b_sp = Bp.js('()=>S.party.filter(m=>NET_TROC(m.sp)).map(m=>m.sp)[0]')
        Bp.js('()=>{const g=Object.values(NET.ghosts)[0];window.__choix=[0];runScript(()=>netPeerMenu(g.pe))}')
        Bp.attendre(Bp.libre() + '&&NET.attente', 120)
        for _ in range(20):
            A.p.clock.run_for(300); Bp.p.clock.run_for(300)
            if not Bp.js('()=>!!NET.attente') and not A.js('()=>!!NET.trade'): break
        verif('échange fait des deux côtés', A.js('(s)=>S.party.concat(boxOf()).some(m=>m.sp===s)', b_sp) and Bp.js('(s)=>S.party.concat(boxOf()).some(m=>m.sp===s)', a_sp) and not A.js('()=>!!NET.trade') and not Bp.js('()=>!!NET.attente'), '%s <-> %s' % (a_sp, b_sp))
        # sauvegarde en ligne
        A.js('()=>{NET.saveT=0;saveGame()}'); A.p.clock.run_for(500)
        verif('sauvegarde en ligne écrite (data/users/<id>/sauvegarde)', A.js('()=>{const k=Object.keys(__store).find(k=>/^data\/users\/u-.+\/sauvegarde$/.test(k));return !!k&&JSON.parse(__store[k].json).S.name==="Alice"}'))
        errs = A.console + A.js('()=>__errs') + Bp.console + Bp.js('()=>__errs')
        verif('aucune erreur console', not errs, '; '.join(e[:200] for e in errs[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
