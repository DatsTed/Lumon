/* Généré par tools/collisions.py (ne pas modifier à la main) : cases marchables occupées par un meuble ou un décor
   (étagères, comptoirs, buissons, rochers…). Rendues solides au chargement pour qu'on ne traverse plus les meubles. */
const COLL_EXTRA={
 anv:[[6,5],[7,5],[6,6],[10,5],[12,5],[15,5],[17,5],[19,5],[22,5]],
 charl:[[7,2],[7,3],[22,3],[4,21],[1,22],[5,22],[1,24],[5,24],[25,22],[28,22]],
 cita:[[5,4],[4,4],[6,4]],
 club:[[5,2],[6,2],[7,2],[2,4],[2,5],[2,6],[11,4],[11,5],[11,6]],
 cokerie:[[1,7],[3,7],[9,7],[11,7]],
 cote:[[30,6],[31,6]],
 gand:[[25,2],[25,3]],
 lie:[[7,2]],
 route5:[[10,13],[11,13],[12,13],[9,14],[10,14],[11,14],[12,14],[13,14]],
 route9:[[1,1],[2,1],[3,1],[1,2],[14,1],[15,1],[13,2],[14,2],[15,2],[17,14],[18,14],[19,14],[21,14],[22,14],[23,14],[25,1],[26,1],[27,1],[25,2],[26,2],[27,2],[29,14],[30,14],[31,14],[34,14]],
 shop:[[5,1],[7,1]]
};
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);for(const id in COLL_EXTRA){const m=MAPS[id];if(m&&m.solid)for(const[x,z]of COLL_EXTRA[id])setSolid(m,x,z)}return r}}
