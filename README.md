# EGA Service · prototipo

Sitio estático. La carpeta publicada es `docs/`; el contenido se edita en `fuente/` y se regenera con:

    node fuente/build.js

- `fuente/datos.js`: empresa, servicios, soluciones, casos, noticias, clientes y marcas
- `fuente/build.js`: plantillas de página, SEO y datos estructurados
- `fuente/styles.css`, `fuente/main.js` y `fuente/fx.js`: diseño, interacciones y animación
- `fuente/iconos/`: iconos Lucide (licencia ISC), incrustados en el HTML
- `fuente/assets/js/`: GSAP y ScrollTrigger alojados en el sitio (licencia estándar gratuita de GSAP)
- `fuente/assets/img/s/`: versiones livianas de las fotos para móvil

GitHub Pages: Settings → Pages → rama `main`, carpeta `/docs`.

Las páginas llevan `noindex` mientras sean prototipo. El panel y los formularios guardan en el navegador (demo).

## Atlas Copco: alcance y fotografías
- Productos y servicios: SOLO los del acuerdo de distribución (recibido 14-12-2026). Se editan en `fuente/atlas.js`.
- Fotos de la galería oficial (https://www.photos-videos.atlascopco.com), con crédito «Fotografía: Atlas Copco».
  - Locales: `fuente/assets/atlas/<slug>.webp` y `fuente/assets/img/ac-*.webp`.
  - Enlazadas al servidor de Atlas: `REMOTA` en `fuente/atlas.js` (requieren internet). Para el sitio final conviene guardarlas como archivo local y quitar la entrada.
- Archivos antiguos en `assets/atlas` o `img/ac-*` que ya no se usan no se copian a `docs/`; se pueden borrar.
- Pendiente: sello oficial de distribuidor (pedirlo a Atlas Copco).

## Para el tema WordPress
- Los servicios ahora viven en `/soluciones/`. En la publicación, redirigir (301) las direcciones antiguas de egaservice.cl.
- Al publicar, quitar `noindex` y quitar el botón «Estilo» (solo sirve para el prototipo).
