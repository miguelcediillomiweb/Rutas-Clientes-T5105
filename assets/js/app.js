/* Controlador de pantalla. La carga de clientes se conecta al backend en la siguiente etapa. */
(() => {
  let selectedDay="", currentPosition=null;
  const $=id=>document.getElementById(id);
  const sampleCustomers=[]; // Se reemplazará por datos leídos desde Google Sheets.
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
  document.querySelectorAll("#dayPicker button").forEach(btn=>btn.addEventListener("click",()=>{
    selectedDay=btn.dataset.day;
    document.querySelectorAll("#dayPicker button").forEach(b=>b.classList.toggle("active",b===btn));
    $("planButton").disabled=false;say("Día seleccionado. Pulsa planificar para usar tu GPS.");
  }));
  $("planButton").addEventListener("click",async()=>{
    $("planButton").disabled=true;$("gpsStatus").textContent="Buscando GPS…";say("Obteniendo tu ubicación actual…");
    try{
      currentPosition=await getGPS();$("gpsStatus").textContent="GPS localizado";
      if(!APP_CONFIG.API_URL){say("GPS listo. Falta conectar Google Sheets para cargar los clientes del día.");RouteMap.show(currentPosition,[]);return;}
      // La conexión segura con Apps Script se incorpora al configurar su URL.
      say("GPS listo. Preparando los clientes del día seleccionado.");
    }catch(e){$("gpsStatus").textContent="GPS no disponible";say("No se pudo obtener el GPS: "+e.message);}
    finally{$("planButton").disabled=false;}
  });
  window.addEventListener("load",()=>RouteMap.init());
})();
