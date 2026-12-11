export interface Agente {
  odooUserId: number;
  nombre: string;
  fotoUrl: string | null;
  email?: string | null;
  telefono?: string | null;
}

// Mapeo manual id de usuario de Odoo -> agente. OJO: esto no se sincroniza
// solo con Odoo — si cambia el responsable de un id, o se carga mal acá, se
// desalinea en silencio (pasó con el 7 y el 13, ver historial). Antes de
// asumir que un nombre está mal, confirmar el id real en Odoo (x_studio_responsable).
export const AGENTES: Agente[] = [
   {
     odooUserId: 7,
     nombre: "Martin Gomez",
     fotoUrl: null,
   },
    {
     odooUserId: 20,
     nombre: "Ivana Veliz",
     fotoUrl: "/assets/images/agentes/ivana.jpeg",
     telefono: "+5493874064839",
   },
    {
     odooUserId: 13,
     nombre: "Carla Ceballos",
     fotoUrl: "/assets/images/agentes/carla.webp",
   },
    {
     odooUserId: 8,
     nombre: "Virginia Luque",
     fotoUrl: "/assets/images/agentes/virginia.jpeg",
     telefono: "+5493875162082",
   },
];

// Responsables en Odoo que no son un agente identificado de AGENTES (p. ej.
// "Administración", que concentra la mayoría de las propiedades) muestran
// este contacto genérico de la inmobiliaria en vez de no mostrar nada.
export const AGENTE_GENERICO: Agente = {
  odooUserId: -1,
  nombre: "Reynoso Bienes Raíces",
  fotoUrl: "/assets/images/logo-reynoso.png",
};

export function getAgentePorOdooId(odooUserId: number | null): Agente {
  return AGENTES.find((agente) => agente.odooUserId === odooUserId) ?? AGENTE_GENERICO;
}

// Número general de la inmobiliaria. Todo contacto de propiedades usa este
// número (no el de cada agente individual) — mismo número que el Footer/WhatsApp del sitio.
export const TELEFONO_CONTACTO_GENERAL = "+54 9 3873 07-8333";
