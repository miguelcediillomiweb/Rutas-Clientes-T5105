/* Mapa: funciones aisladas para no mezclar interfaz y lógica de rutas. */
window.RouteMap = (() => {
  let map, markers=[];
  function init(){
    map=L.map("map").setView(APP_CONFIG.MAP_DEFAULT_CENTER,APP_CONFIG.MAP_DEFAULT_ZOOM);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(map);
  }
  function clear(){markers.forEach(m=>map.removeLayer(m));markers=[];}
  function show(start,customers){
    clear();
    if(start){markers.push(L.marker([start.lat,start.lng]).addTo(map).bindPopup("Tu ubicación de inicio"));}
    customers.forEach((c,i)=>{
      const m=L.marker([Number(c.lat),Number(c.lng)]).addTo(map).bindPopup(`${i+1}. ${c.name||"Cliente"}`);
      markers.push(m);
    });
    const pts=markers.map(m=>m.getLatLng());
    if(pts.length)map.fitBounds(L.latLngBounds(pts).pad(.15));
  }
  return {init,show};
})();
