/* Mapa: clientes y ubicación GPS con símbolos visualmente distintos. */
window.RouteMap = (() => {
  let map, markers=[];
  function init(){
    map=L.map("map").setView(APP_CONFIG.MAP_DEFAULT_CENTER,APP_CONFIG.MAP_DEFAULT_ZOOM);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(map);
    // Leaflet necesita recalcular el tamaño cuando el diseño móvil termina de acomodarse.
    setTimeout(()=>map.invalidateSize(),250);
  }
  function clear(){
    markers.forEach(m=>map.removeLayer(m));
    markers=[];
  }
  function show(start,customers){
    clear();
    if(start){
      const you=L.circleMarker([start.lat,start.lng],{
        radius:10,color:"#ffffff",weight:4,fillColor:"#0878f9",fillOpacity:1
      }).addTo(map).bindPopup("<strong>Tu ubicación actual</strong><br>Punto de inicio de la ruta");
      you.bindTooltip("Tú estás aquí",{direction:"top",offset:[0,-8]});
      markers.push(you);
    }
    customers.forEach((c,i)=>{
      const m=L.marker([Number(c.lat),Number(c.lng)]).addTo(map)
        .bindPopup(`${i+1}. ${c.name||"Cliente"}`);
      markers.push(m);
    });
    const pts=markers.map(m=>m.getLatLng());
    if(pts.length)map.fitBounds(L.latLngBounds(pts).pad(.18));
    setTimeout(()=>map.invalidateSize(),100);
  }
  let trackLine=null;\n  function drawTrack(points){\n    if(trackLine){map.removeLayer(trackLine);trackLine=null;}\n    if(points&&points.length>1){trackLine=L.polyline(points.map(p=>[p.lat,p.lng]),{color:"#0878f9",weight:5,opacity:.85}).addTo(map);}\n  }\n  return {init,show,drawTrack};
})();
