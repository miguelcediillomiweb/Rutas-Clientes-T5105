# Backend Google Apps Script

1. Abre la hoja de cálculo T5105 y entra a **Extensiones → Apps Script**.
2. Copia el contenido de `Code.gs` de esta carpeta.
3. En **Configuración del proyecto → Propiedades del script**, crea:
   - Clave: `T5105_SHEET_ID`
   - Valor: el ID de la hoja de cálculo autorizada.
4. Comprueba que el nombre de pestaña configurado en `Code.gs` sea el correcto (por ahora: `Hoja1`).
5. Implementación → Nueva implementación → Aplicación web. Define el acceso según tu cuenta y tus necesidades de privacidad.
6. Copia la URL terminada en `/exec` a `API_URL` en `assets/js/config.js`.

## Importante
La API inicial permite consultar clientes por día. No habilites escrituras públicas todavía: antes hay que proteger altas, cambios de coordenadas y registros de recorridos para que nadie externo pueda alterar tu base.
