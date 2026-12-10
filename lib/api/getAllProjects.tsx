// ACF devuelve cada imagen con todos sus tamaños y metadatos (~1 KB por imagen).
// Este resultado se serializa en el HTML/RSC de cada página, así que se reduce a lo que se renderiza.

// El CDN de WordPress sirve los uploads con cache-control de 7 días. Si alguien reemplaza
// un archivo conservando el mismo nombre (p. ej. terminan de cargar una imagen que habían
// subido a medias), el optimizador de imágenes de Next puede quedarse con la versión vieja
// cacheada esos 7 días. Sumar el filesize como query param cambia la URL (y el cache key) cada
// vez que el archivo realmente cambia, sin depender de que WP lo versione.
const withVersion = (url?: string, filesize?: number): string => (url && filesize ? `${url}?v=${filesize}` : url ?? '');
const toImage = (image: any) => ({ url: withVersion(image?.url, image?.filesize), alt: image?.alt ?? '' });
const toGallery = (galeria: any) => (Array.isArray(galeria) ? galeria.map(toImage) : []);
const toServicios = (servicios: any) =>
  Array.isArray(servicios)
    ? servicios.map((item: any) => ({
        nombre_servicio: item?.nombre_servicio,
        icono_servicio: { url: item?.icono_servicio?.url },
      }))
    : [];

// Google Maps pone las coordenadas del pin en el propio link cuando apunta a
// un lugar específico, como "!3d<lat>!4d<lng>". "mapa_url" casi siempre es un
// link corto (maps.app.goo.gl) que no las tiene en el texto — hay que seguir
// la redirección para llegar a la URL final que sí las trae.
const COORDS_REGEX = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/;

async function resolveMapaEmbedUrl(mapaUrl?: string): Promise<string | null> {
  if (!mapaUrl) return null;

  try {
    let urlConCoordenadas = mapaUrl;
    if (!COORDS_REGEX.test(mapaUrl)) {
      const res = await fetch(mapaUrl, { redirect: 'follow', next: { revalidate: 60 * 60 * 24 } });
      urlConCoordenadas = res.url;
    }

    const match = urlConCoordenadas.match(COORDS_REGEX);
    if (!match) return null;

    const [, lat, lng] = match;
    return `https://www.google.com/maps?q=${lat},${lng}&z=12&output=embed`;
  } catch (error) {
    console.error('resolveMapaEmbedUrl failed for', mapaUrl, error);
    return null;
  }
}

export default async function getAllProjects() {
  try {
    const res = await fetch(
      'https://propiedades.reynosobienesraices.com.ar/wp-json/wp/v2/desarrollos/?acf_format=standard&_fields=id,slug,acf',
      {
        next: { revalidate: 60 * 5 }, // cachea 5 minutos en el servidor
      }
    );

    if (!res.ok) {
      console.error(`getAllProjects failed with status ${res.status}`);
      return [];
    }

    const data = await res.json();
    if (!Array.isArray(data)) return [];

    const proyectos = await Promise.all(data.map(async (proyecto: any) => ({
      id: proyecto.id,
      slug: proyecto.slug,
      imagen_banner: withVersion(proyecto.acf?.primera_seccion?.imagen_banner?.url, proyecto.acf?.primera_seccion?.imagen_banner?.filesize),
      // Si cargaron el desarrollo a medias y "nombre" quedó vacío, usamos "titulo"
      // (p. ej. Campo Nuevo 3 Etapa 2) — evita links/cards vacíos en todo el sitio.
      nombre: proyecto.acf?.primera_seccion?.nombre || proyecto.acf?.primera_seccion?.titulo,
      titulo: proyecto.acf?.primera_seccion?.titulo,
      logo: proyecto.acf?.primera_seccion?.logo,
      color_primario: proyecto.acf?.primera_seccion?.color_primario,
      color_secundario: proyecto.acf?.primera_seccion?.color_secundario,
      texto_blanco: proyecto.acf?.primera_seccion?.texto_blanco,
      servicios: toServicios(proyecto.acf?.primera_seccion?.servicios),
      galeria: toGallery(proyecto.acf?.segunda_seccion?.galeria),
      imagen_deco: withVersion(proyecto.acf?.segunda_seccion?.imagen_deco?.url, proyecto.acf?.segunda_seccion?.imagen_deco?.filesize),
      brochure: proyecto.acf?.segunda_seccion?.brochure,
      subtitulo_bicolor_primera: proyecto.acf?.segunda_seccion?.subtitulo_bicolor_primera,
      subtitulo_bicolor_segunda: proyecto.acf?.segunda_seccion?.subtitulo_bicolor_segunda,
      mapa_url: proyecto.acf?.tercera_seccion?.mapa_url,
      mapa_embed_url: await resolveMapaEmbedUrl(proyecto.acf?.tercera_seccion?.mapa_url),
      imagen_decorativa_dos: withVersion(proyecto.acf?.tercera_seccion?.imagen_decorativa_dos?.url, proyecto.acf?.tercera_seccion?.imagen_decorativa_dos?.filesize),
      ubicacion: proyecto.acf?.tercera_seccion?.ubicacion,
      estado: proyecto.acf?.estado,
      fecha_de_entrega: proyecto.acf?.fecha_de_entrega,
      clasificacion: proyecto.acf?.clasificacion,
      // Grupo "Avance de obra": todavía no está cargado en la mayoría de los
      // desarrollos (llega como '' / null / 0 en todos sus campos) — el
      // componente decide si hay data real para mostrar.
      avance_general: proyecto.acf?.avance_general || null,
      ultima_actualizacion: proyecto.acf?.ultima_actualizacion || null,
      etapas_de_la_obra: proyecto.acf?.etapas_de_la_obra ?? null,
      desarrollo_alianza: proyecto.acf?.desarrollo_alianza && {
        ...proyecto.acf.desarrollo_alianza,
        portada: toImage(proyecto.acf.desarrollo_alianza.portada),
        galeria: toGallery(proyecto.acf.desarrollo_alianza.galeria),
      },
    })));

    return proyectos.reverse();
  } catch (error) {
    console.error('getAllProjects unexpected error', error);
    return [];
  }
}
