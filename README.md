# Rutas Clientes T5105

Aplicación móvil para planificar y registrar recorridos de preventa.

## Estructura
- `index.html`: pantalla principal.
- `assets/css/app.css`: estilos.
- `assets/js/config.js`: configuración pública del frontend.
- `assets/js/app.js`: selección de día, GPS y flujo principal.
- `assets/js/map.js`: mapa y marcadores.
- `assets/js/routes.js`: cálculo inicial de recorrido por proximidad.
- `backend/apps-script/Code.gs`: API de Google Apps Script.
- `backend/apps-script/README.md`: instalación y configuración del backend.

## Datos y privacidad
Los datos reales de clientes (nombres, domicilios y coordenadas) permanecen en Google Sheets. **No subir el archivo T5105 ni exportaciones con datos personales a este repositorio público.**

## Estado
Base inicial del proyecto. La conexión con la hoja y la publicación del backend requieren configurar Apps Script con el ID de la hoja autorizada.
