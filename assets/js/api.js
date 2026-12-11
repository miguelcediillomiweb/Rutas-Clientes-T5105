/* Cliente JSONP de solo lectura para Apps Script. */
window.RouteAPI = (() => {
  function jsonp(params) {
    return new Promise((resolve, reject) => {
      const callback = "routeCallback_" + Date.now() + "_" + Math.random().toString(36).slice(2);
      const script = document.createElement("script");
      const url = new URL(APP_CONFIG.API_URL);
      Object.entries(params).forEach(([k,v]) => url.searchParams.set(k, v));
      url.searchParams.set("callback", callback);
      const timer = setTimeout(() => finish(new Error("Tiempo de espera agotado al consultar Google Sheets.")), 20000);
      function finish(error, data) {
        clearTimeout(timer);
        try { delete window[callback]; } catch (_) { window[callback] = undefined; }
        script.remove();
        error ? reject(error) : resolve(data);
      }
      window[callback] = data => finish(null, data);
      script.onerror = () => finish(new Error("No se pudo conectar con Apps Script. Revisa que la implementación esté activa."));
      script.src = url.toString();
      document.head.appendChild(script);
    });
  }
  return {
    health: () => jsonp({action:"health"}),
    customers: day => jsonp({action:"customers", day})
  };
})();
