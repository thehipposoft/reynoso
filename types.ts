export type ServiciosType = {
    nombre_servicio: string,
    icono_servicio: {
        url:string
    },
}

export type GaleriaImagen = {
    url: string,
    alt: string,
}

export type EtapasDeLaObra = {
    preliminares: string,
    movimiento_y_aperturas: string,
    red_de_agua: string,
    red_cloacal: string,
    red_electrica: string,
    alumbrado_publico: string,
    calles: string,
}

type Alianza = {
    nombre: string,
    portada: any,
    tipo_de_proyecto: string,
    fecha_de_entrega: string,
    servicios: ServiciosType[],
    ubicacion: string,
    ubicacion_mapa: string,
    galeria: GaleriaImagen[]
}

export type Proyecto = {
    id: number,
    clasificacion: string,
    slug: string,
    imagen_banner: string,
    nombre: string,
    titulo: string,
    logo: string,
    color_primario: string,
    color_secundario: string,
    texto_blanco: string[],
    servicios: ServiciosType[],
    galeria: GaleriaImagen[],
    imagen_deco: string,
    brochure: string,
    subtitulo_bicolor_primera: string,
    subtitulo_bicolor_segunda: string,
    mapa_url: string,
    mapa_embed_url: string | null,
    imagen_decorativa_dos: string,
    ubicacion: string,
    estado: string,
    fecha_de_entrega?: string,
    desarrollo_alianza: Alianza,
    avance_general: string | null,
    ultima_actualizacion: string | null,
    etapas_de_la_obra: EtapasDeLaObra | null,
}

export type Proyectos = {
    proyectos: Proyecto[]
}

export type Empleado = {
    id: number,
    nombre: string,
    puesto: string,
    foto: string,
    telefono: string | null,
    slug: string,
}

export type Empleados = {
    empleados: Empleado[]
}