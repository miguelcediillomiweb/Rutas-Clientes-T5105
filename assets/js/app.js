/* Controlador de jornada: plan sugerido, GPS en vivo y bitácora local persistente. */
(() => {
  let selectedDay="", currentPosition=null, orderedCustomers=[], activeWatch=null;
  let session=null, trackingPath=[];
  const $=id=>document.getElementById(id);
  const STORAGE_KEY="t5105_route_sessions_v1";
  function say(t){$("message").textContent=t;}
  function readSessions(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");}catch(_){return [];}}
  function saveSession(){
    if(!session)return;
    const all=readSessions();
    const index=all.findIndex(x=>x.id===session.id);
    if(index>=0)all[index]=session;else all.push(session);
    localStorage.setItem(STORAGE_KEY,JSON.stringify(all));
    $("saveStatus").textContent="Guardado en este dispositivo · "+new Date().toLocaleTimeString("es-MX");
  }
  function getGPS(){
    return new Promise((resolve,reject)=>{
      if(!navigator.geolocation)return reject(new Error("Este navegador no ofrece GPS."));
      navigator.geolocation.getCurrentPosition(
        p=>resolve({lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy,at:new Date().toISOString()}),
        e=>reject(new Error(e.message||"No se pudo obtener la ubicación.")),
        {enableHighAccuracy:true,timeout:20000,maximumAge:0}
      );
    });
  }
  function renderRoute(start,customers){
    const result=RoutePlanner.nearestNeighbor(start,customers);
    orderedCustomers=result.ordered;
    RouteMap.show(start,orderedCustomers);
    $("customerCount").textContent=orderedCustomers.length+" clientes";
    $("routeDistance").textContent="Aproximado en línea recta: "+result.totalKm.toFixed(1)+" km";
    const list=$("routeList");list.innerHTML="";
    orderedCustomers.forEach((c,i)=>{
      const li=document.createElement("li");li.dataset.customerId=String(c.id);
      const label=document.createElement("span");label.className="route-client";
      label.textContent=(i+1)+". "+(c.name||"Cliente")+" · "+c.id;
      const button=document.createElement("button");button.className="visit-button";
      button.type="button";button.textContent="Marcar visita";
      button.addEventListener("click",()=>markVisited(c,li,button));
      li.append(label,button);list.appendChild(li);
    });
    if(!orderedCustomers.length)list.innerHTML="<li>No hay clientes programados para este día.</li>";
    $("startRouteButton").disabled=!orderedCustomers.length;
    say("Ruta sugerida lista. Se ordenó desde tu ubicación GPS; no se fijó un destino final.");
  }
  function markVisited(customer,li,button){
    if(!session || session.status!=="en curso"){say("Primero inicia la jornada.");return;}
    const existing=session.visits.find(v=>v.customerId===String(customer.id));
    if(existing){say("Esta visita ya está registrada.");return;}
    const visit={customerId:String(customer.id),customerName:customer.name||"",visitedAt:new Date().toISOString(),
      position:currentPosition?{lat:currentPosition.lat,lng:currentPosition.lng}:null};
    session.visits.push(visit);saveSession();
    li.classList.add("visited");button.textContent="Visitado ✓";button.disabled=true;
    $("trackingStatus").textContent="Visitas registradas: "+session.visits.length+" de "+orderedCustomers.length;
  }
  function addPosition(position){
    currentPosition={lat:position.coords.latitude,lng:position.coords.longitude,accuracy:position.coords.accuracy,at:new Date().toISOString()};
    const last=trackingPath[trackingPath.length-1];
    // Registrar un punto si pasaron 30 s o se avanzaron aproximadamente 25 m.
    let shouldAdd=!last;
    if(last){
      const R=6371000,rad=x=>x*Math.PI/180;
      const dLat=rad(currentPosition.lat-last.lat),dLng=rad(currentPosition.lng-last.lng);
      const a=Math.sin(dLat/2)**2+Math.cos(rad(last.lat))*Math.cos(rad(currentPosition.lat))*Math.sin(dLng/2)**2;
      const meters=2*R*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
      shouldAdd=meters>=25||(Date.now()-new Date(last.at).getTime())>=30000;
    }
    if(shouldAdd){
      trackingPath.push(currentPosition);
      session.track=trackingPath;session.lastPosition=currentPosition;saveSession();
      RouteMap.drawTrack(trackingPath);
    }
    $("gpsStatus").textContent="GPS en seguimiento";
  }
  function startTracking(){
    if(!navigator.geolocation){say("Este navegador no ofrece GPS.");return;}
    activeWatch=navigator.geolocation.watchPosition(addPosition,e=>{
      $("gpsStatus").textContent="GPS interrumpido";
      $("trackingStatus").textContent="No se pudo actualizar GPS: "+(e.message||"revisa permisos y señal");
    },{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
  }
  function stopTracking(){if(activeWatch!==null){navigator.geolocation.clearWatch(activeWatch);activeWatch=null;}}
  document.querySelectorAll("#dayPicker button").forEach(btn=>btn.addEventListener("click",()=>{
    if(session&&session.status==="en curso"){say("Finaliza la jornada actual antes de cambiar de día.");return;}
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
      if(!response||response.ok!==true)throw new Error(response?.error||"La API no devolvió una respuesta válida.");
      $("gpsStatus").textContent="GPS localizado";
      renderRoute(currentPosition,response.customers||[]);
    }catch(e){$("gpsStatus").textContent="No disponible";$("customerCount").textContent="—";say("No se pudo planificar: "+e.message);}
    finally{$("planButton").disabled=false;}
  });
  $("startRouteButton").addEventListener("click",async()=>{
    if(!orderedCustomers.length||!currentPosition)return;
    if(session&&session.status==="en curso"){say("Ya hay una jornada en curso.");return;}
    try{
      const fresh=await getGPS();currentPosition=fresh;trackingPath=[fresh];
      session={id:Date.now()+"_"+selectedDay,day:selectedDay,startedAt:new Date().toISOString(),finishedAt:null,
        status:"en curso",start:fresh,track:trackingPath,visits:[],plannedOrder:orderedCustomers.map(c=>String(c.id))};
      saveSession();RouteMap.show(fresh,orderedCustomers);RouteMap.drawTrack(trackingPath);startTracking();
      $("startRouteButton").hidden=true;$("finishRouteButton").hidden=false;
      $("trackingStatus").textContent="Jornada activa · GPS registrando recorrido. Mantén esta página abierta.";
      say("Jornada iniciada. Puedes marcar cada cliente al terminar la visita.");
    }catch(e){say("No se pudo iniciar la jornada: "+e.message);}
  });
  $("finishRouteButton").addEventListener("click",()=>{
    if(!session||session.status!=="en curso")return;
    session.status="finalizada";session.finishedAt=new Date().toISOString();session.track=trackingPath;
    saveSession();stopTracking();
    $("finishRouteButton").hidden=true;$("startRouteButton").hidden=false;$("startRouteButton").disabled=true;
    $("trackingStatus").textContent="Jornada finalizada · "+session.visits.length+" visitas registradas · "+trackingPath.length+" puntos GPS.";
    say("Recorrido guardado en este dispositivo. La sincronización con Google Sheets aún requiere configurar acceso seguro.");
  });
  window.addEventListener("pagehide",()=>{if(session&&session.status==="en curso"){session.track=trackingPath;saveSession();}});
  window.addEventListener("load",()=>RouteMap.init());
})();
