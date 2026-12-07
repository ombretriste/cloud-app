# CloudCTRL

Versión 0.5.1 · by OmT Finance

App web (PWA): la nube privada de TextCTRL y SheetCTRL. Mismo estilo que las demás apps de OmT Finance, en rosa.

## Estilo (desde la 0.3.0, como UnderCTRL 2.0, PayCTRL 2.0 y las demás)

- **Estilo Apple por defecto**: fondo liso negro o gris claro, archivos en una lista agrupada con separadores, botones y controles de iOS, barras de material translúcido y colores del sistema (rosa del sistema). Va en `html[data-ui="apple"]`, bloque al final de `styles.css`. El **estilo OmT** de siempre (fondos de color) queda como opción en ⋯ → Opciones de visualización (`display.ui`, también en `boot.js` antes de pintar).
- **Icono nuevo**: una nube blanca con una flecha de subida sobre un cuadrado con degradado rosa (`logoSVG`, `icons/icon.svg`; PNG con `qlmanage -t -s 512` + `sips`, el maskable con el dibujo al 80 %).
- **Entrada el doble de rápida**: el icono aparece, la nube se dibuja, sube la flecha y lo recorre un brillo (`.lg-*` en `.splash`); el cristal dura 0,7 s. `SHINE_DELAY_MS`/`SHINE_CYCLE_MS` en `app.js` deben coincidir con `.lg-shine`.
- Fondos OmT con colores más vivos y distintos entre sí.
- **Instrucciones de uso** en el menú ⋯ (5 apartados plegables, `HELP` en `app.js`).

## Funciones

- Lista de textos, hojas y archivos, con filtros, búsqueda y espacio usado.
- Subir cualquier archivo y descargarlo (hasta 36 MB cada uno, 200 MB por cuenta).
- Al pulsar un archivo se abre un emergente con su vista previa (textos, hojas, imágenes, PDF, audio, vídeo y texto plano) y sus opciones debajo.
- Papelera: lo borrado se puede recuperar durante 30 días.
- TextCTRL y SheetCTRL se conectan desde su menú ⋯ → Nube y mantienen sus documentos iguales en todos los dispositivos.
- SplitCTRL (0.4.0): en la vista previa de un PDF, **Dividir en SplitCTRL** lo abre allí (`?open=id`); SplitCTRL puede abrir PDF de la nube y subir aquí los recortes como archivos.

## Cómo funciona

- Cifrado de extremo a extremo: contenido y nombres se cifran (AES-GCM) en el dispositivo con una clave derivada de la contraseña, que no se puede recuperar.
- `cloud.js` es el cliente y es igual en cloudctrl, textctrl y sheetctrl: si cambia, se copia a las tres.
- `api/cloud.js` guarda los bloques cifrados en Upstash Redis (claves `cld:`). Acepta llamadas de los dominios de TextCTRL, SheetCTRL y SplitCTRL (lista `ORIGINS`).
- `engine.js` es una copia del de sheetctrl: calcula las fórmulas de la vista previa de las hojas.
- `vendor/pdf.js` (pdf.js 3.11.174, Apache 2.0, el mismo que DocCTRL y SplitCTRL) dibuja la vista previa de los PDF desde la 0.4.1, página a página (hasta 20, a 1200 px como mucho para no agotar la memoria del iPhone) y sin `eval`. Antes iban en un marco con el visor del navegador, que iOS no muestra y la CSP bloquea en Chrome.
- **Zoom en los PDF** (0.5.0, como BingAPP; en las imágenes desde la 0.5.1): pellizco con dos dedos, doble toque (100 % ↔ 250 %), botones − / + y ctrl/⌘ + rueda en el ordenador, de 100 % a 500 %. Al parar, las páginas a la vista se vuelven a dibujar nítidas (hasta 3000 px); las demás se quedan a la resolución normal para no agotar la memoria del iPhone.
- Si dos dispositivos cambian el mismo documento a la vez, se conservan las dos versiones.

## Puesta en marcha

1. Crear el proyecto en Vercel y conectar Upstash Redis (Storage).
2. Comprobar que `/api/cloud` responde `configured: true`.
3. La dirección de la app está en `ORIGIN`, al principio de `cloud.js`: si cambia, se copia el archivo a textctrl y sheetctrl.

## Seguridad

- **Política de seguridad (CSP) y cabeceras** en `vercel.json`, como en las demás apps de OmT: solo se ejecuta código de la propia app (nada en línea: lo que iba en `index.html` está en `boot.js`), solo se conecta a su propio servidor, no se puede incrustar en otra web (`frame-ancestors 'none'`), `nosniff`, `no-referrer` y sin permiso de cámara, micrófono ni ubicación. La vista previa de los documentos va en un marco sin permisos (`sandbox`): lo que contenga no puede ejecutar nada.
