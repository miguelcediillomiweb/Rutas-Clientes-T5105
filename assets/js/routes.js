/* Orden inicial por vecino más cercano desde el GPS. No usa el orden del Excel. */
window.RoutePlanner = {
  distanceKm(a,b){
    const rad=x=>x*Math.PI/180, R=6371;
    const dLat=rad(b.lat-a.lat),dLon=rad(b.lng-a.lng);
    const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
    return 2*R*Math.asin(Math.sqrt(h));
  },
  nearestNeighbor(start,customers){
    const pending=[...customers],ordered=[];let current=start,total=0;
    while(pending.length){
      let best=0,bestD=Infinity;
      pending.forEach((c,i)=>{const d=this.distanceKm(current,{lat:Number(c.lat),lng:Number(c.lng)});if(d<bestD){bestD=d;best=i;}});
      const next=pending.splice(best,1)[0];total+=bestD;ordered.push({...next,legKm:bestD});current={lat:Number(next.lat),lng:Number(next.lng)};
    }
    return {ordered,totalKm:total};
  }
};
