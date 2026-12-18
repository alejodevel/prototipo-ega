# EGA Service · prototipo

Sitio estático. La carpeta publicada es `docs/`; el contenido se edita en `fuente/` y se regenera con:

    node fuente/build.js

- `fuente/datos.js`: empresa, líneas de negocio, pilares, alianzas, servicios, especialidades, casos, noticias, clientes y marcas
- `fuente/build.js`: plantillas de página, SEO y datos estructurados
- `fuente/styles.css`, `fuente/main.js` y `fuente/fx.js`: diseño, interacciones y animación
- `fuente/iconos/`: iconos Lucide (licencia ISC), incrustados en el HTML
- `fuente/assets/js/`: GSAP y ScrollTrigger alojados en el sitio (licencia estándar gratuita de GSAP)
- `fuente/assets/img/s/`: versiones livianas de las fotos para móvil

GitHub Pages: Settings → Pages → rama `main`, carpeta `/docs`.

Las páginas llevan `noindex` mientras sean prototipo. El panel y los formularios guardan en el navegador (demo).

## Atlas Copco: alcance y fotografías
- Productos y servicios: solo los autorizados para EGA. Se editan en `fuente/atlas.js`.
- Logo oficial de distribuidor autorizado en español: `fuente/assets/marca-atlas/`. No modificarlo ni recortar su margen.
- El sitio no enlaza a atlascopco.com: la información y la cotización quedan en EGA.
- Fotos de la galería oficial (https://www.photos-videos.atlascopco.com), con crédito «Fotografía: Atlas Copco».
  - Locales: `fuente/assets/atlas/<slug>.webp` y `fuente/assets/img/ac-*.webp`.
  - Enlazadas al servidor de Atlas: `REMOTA` en `fuente/atlas.js` (requieren internet). Para el sitio final conviene guardarlas como archivo local y quitar la entrada.
- Archivos antiguos en `assets/atlas` o `img/ac-*` que ya no se usan no se copian a `docs/`; se pueden borrar.

## Para el tema WordPress
- Estructura: `/soluciones/` (cuatro líneas de negocio), `/compresores/` (Soluciones Atlas Copco; la dirección no puede llevar el nombre de la marca), `/experiencia/`, `/nosotros/`, `/noticias/` y `/contacto/`. En la publicación, redirigir (301) las direcciones antiguas de egaservice.cl.
- Al publicar, quitar `noindex` y quitar el botón «Estilo» (solo sirve para el prototipo).
