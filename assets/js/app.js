/* Controlador de pantalla: GPS, clientes del día y orden sugerido. */
(() => {
  let selectedDay="", currentPosition=null;
  const $=id=>document.getElementById(id);
  function say(t){$("message").textContent=t;}
  function getGPS(){
    return new Promise((resolve,reject)=>{
      if(!navigator.geolocation)return reject(new Error("Este navegador no ofrece GPS."));
      navigator.geolocation.getCurrentPosition(
        p=>resolve({lat:p.coords.latitude,lng:p.coords.longitude}),
        e=>reject(new Error(e.message||"No se pudo obtener la ubicación.")),
        {enableHighAccuracy:true,timeout:20000,maximumAge:0}
      );
    });
  }
  function renderRoute(start, customers){
    const result=RoutePlanner.nearestNeighbor(start,customers);
    RouteMap.show(start,result.ordered);
    $("customerCount").textContent=result.ordered.length+" clientes";
    $("routeDistance").textContent="Aproximado en línea recta: "+result.totalKm.toFixed(1)+" km";
    const list=$("routeList");list.innerHTML="";
    result.ordered.forEach((c,i)=>{
      const li=document.createElement("li");
      li.textContent=(i+1)+". "+(c.name||"Cliente")+" · "+c.id;
      list.appendChild(li);
    });
    if(!result.ordered.length)list.innerHTML="<li>No hay clientes programados para este día.</li>";
    say("Ruta sugerida lista. Se ordenó desde tu ubicación GPS; no se fijó un destino final.");
  }
  document.querySelectorAll("#dayPicker button").forEach(btn=>btn.addEventListener("click",()=>{
    selectedDay=btn.dataset.day;
    document.querySelectorAll("#dayPicker button").forEach(b=>b.classList.toggle("active",b===btn));
    $("planButton").disabled=false;say("Día seleccionado. Pulsa planificar para cargar sus clientes y usar tu GPS.");
  }));
  $("planButton").addEventListener("click",async()=>{
    if(!selectedDay)return;
    $("planButton").disabled=true;$("gpsStatus").textContent="Buscando GPS…";
    $("customerCount").textContent="Cargando…";say("Obteniendo ubicación GPS y clientes del día…");
    try{
      const results=await Promise.all([getGPS(),RouteAPI.customers(selectedDay)]);
      currentPosition=results[0];const response=results[1];
      if(!response || response.ok!==true)throw new Error(response?.error||"La API no devolvió una respuesta válida.");
      $("gpsStatus").textContent="GPS localizado";
      renderRoute(currentPosition,response.customers||[]);
    }catch(e){
      $("gpsStatus").textContent="No disponible";$("customerCount").textContent="—";
      say("No se pudo planificar: "+e.message);
    }finally{$("planButton").disabled=false;}
  });
  window.addEventListener("load",()=>RouteMap.init());
})();
