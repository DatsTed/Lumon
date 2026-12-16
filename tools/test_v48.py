"""v4.8 : les dragons — type Dragon, cinq lignées (bébé, adolescent, adulte), œufs de Mira la dragonnière (Ranch),
un œuf par médaille, tous après le Lumeçon, éclosion, vol à dos de dragon depuis la Carte d'Ardenval (animation complète, tout est rangé après).
Usage : python tools/test_v48.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=200):
    g.js('()=>{window.__auto=true;window.__fin=0;runScript(async()=>{%s;window.__fin=1})}' % code)
    ok = g.attendre('window.__fin===1&&(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,(S.eggs||[]).map(e=>e.sp).join(","),JSON.stringify(F().drgPris||[]),S.party.map(p=>p.sp).join(",")]'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        r = g.js('()=>[DRG_LIGNES.flat().filter(s=>SP[s]).length,DRG_LIGNES.every(l=>l.slice(0,3).every(s=>DEX.includes(s)&&SP[s].t[0]==="Dragon")),SP.braisillon.evo[0],SP.fournidrake.evo[0],!!TC.Dragon]')
        verif('Type Dragon, 5 lignées de 3 (bébé, ado, adulte) dans le Lumidex', r == [15, True, 22, 40, True], str(r))
        r = g.js('()=>[effOf("Dragon",["Dragon","Feu"]),effOf("Glace",["Dragon","Plante"]),effOf("Feu",["Dragon","Glace"]),effOf("Électrik",["Dragon","Électrik"])]')
        verif('Table des types : Dragon fort contre Dragon, faible à la Glace, résiste au Feu', r == [2, 4, 1, 0.25], str(r))
        g.js('()=>{Object.assign(F(),{ranch:1,charl:1,brux:1,namu:1});S.party.length=0;S.party.push(mkMon("laikador",40));S.eggs=[];refreshFollower()}')
        etape(g, 'await goMap(MAPS.ranch,23,10,"right");await talkMira()', 'F().miraVu===1', 'Mira se présente, pas d\'œuf sans carnet')
        verif('… aucun œuf', g.js('()=>(S.eggs||[]).length===0'), '')
        etape(g, 'S.bag.carnet=1;window.__choix=[0];await talkMira()', 'S.eggs.length===1', 'Avec le carnet : premier œuf au choix (brûlant)')
        r = g.js('()=>[S.eggs[0].sp,S.eggs[0].total,!!S.ach.dragon1]')
        verif('… c\'est un œuf de Braisillon (1 500 pas), succès', r == ['braisillon', 1500, True], str(r))
        etape(g, 'window.__choix=[0];await talkMira()', 'true', 'Sans nouvelle médaille : pas de deuxième œuf')
        verif('… toujours un seul œuf', g.js('()=>S.eggs.length===1'), '')
        etape(g, 'F().badge1=1;window.__choix=[0];await talkMira()', 'S.eggs.length===2', 'Nouvelle médaille : un deuxième œuf (givré)')
        sp = g.js('()=>S.eggs[1]&&S.eggs[1].sp'); verif('… Givrillon', sp == 'givrillon', str(sp))
        etape(g, 'F().lumeconVu=1;window.__choix=[2];await talkMira()', 'S.eggs.length===3', 'Après le Lumeçon : les autres œufs, sans attendre une médaille')
        etape(g, 'window.__choix=[0];await talkMira()', 'true', 'Trois œufs portés : Mira refuse le suivant')
        verif('… pas de quatrième œuf', g.js('()=>S.eggs.length===3&&F().drgPris.length===3'), '')
        etape(g, 'await hatch(S.eggs[0])', 'S.party.some(p=>p.sp==="braisillon")', 'Éclosion : un bébé Braisillon', 120)
        r = g.js('()=>[MAPS.ranch.npcs.some(n=>n.x===24&&n.z===10&&!n.hidden),!!MAPS.ranch.signs["25,10"]]')
        verif('Mira et le nid au Ranch', r == [True, True], str(r))
        # vol
        verif('Un bébé ne peut pas porter le joueur', g.js('()=>drgMonture()===null'), '')
        etape(g, 'S.party.push(mkMon("fournidrake",25));window.__choix=[0];window.__dz=await dragonMenu({k:"na",n:"Namuroc",maps:["namu"]})', 'cur.id==="namu"', 'Adolescent : vol à dos de dragon jusqu\'à Namuroc', 120)
        r = g.js('''()=>{const O=document.getElementById("volOv");return [window.__dz,camMode,!CINE,!O||!O.classList.contains("on"),player.g.visible!==false,player.yawOv==null,
          !player.b.P||player.b.P.legs[0].rotation.x===0,player.g.position.y<.5,!!S.ach.dragonvol,document.getElementById("fade").style.opacity]}''')
        verif('Après le vol : caméra, écran du ciel, jambes, fondu, tout est rangé', r == ['done', 'follow', True, True, True, True, True, True, True, '0'], str(r))
        r = g.js('()=>[player.x,player.z].join(",")+"/"+WMTP.na.slice(1).join(",")')
        verif('… posé au bon endroit', r.split('/')[0] == r.split('/')[1], r)
        verif('Ville jamais visitée : pas de vol', g.js('()=>{F().cote=0;return drgVisite("co")===false}'), '')
        etape(g, 'window.__choix=[0];await goMap(CENTRE,5,6,"up");window.__dz=await dragonMenu({k:"ch",n:"Charleroc",maps:["charl"]})', 'cur.id==="charl"', 'Depuis un intérieur (Centre Lumon) : vol aussi', 120)
        etape(g, 'window.__choix=[1];window.__dz=await dragonMenu({k:"ch",n:"Charleroc",maps:["charl"]})', 'window.__dz==="plan"', '« Voir le plan » rend la carte')
        g.js('()=>{hide("wmap")}')
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Les dragons d\'Ardenval', "dragons d'Ardenval" in j and '3/5' in j, j[-220:])
        g.js('()=>{window.__auto=false}')
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err, ' ; '.join(e[:140] for e in err[:3]))
        print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
