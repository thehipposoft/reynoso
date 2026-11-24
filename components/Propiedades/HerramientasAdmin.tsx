"use client";

import { useEffect, useState } from "react";

interface Props {
  imagenes: string[];
  slug: string;
  textoPublicacion: string;
}

// Herramientas internas para el equipo, visibles solo con `?admin=1` en la URL.
// No es seguridad real (las fotos y el texto ya son públicos en la página),
// solo esconde la UI a los visitantes. No se guarda nada en el navegador.
// Se lee en el cliente para no volver dinámica (sin cache) la página.

const EXTENSIONES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const descargarBlob = (blob: Blob, nombre: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const descargarZip = async (archivos: File[], slug: string) => {
  // Import dinámico: fflate solo se baja cuando alguien del equipo usa el botón.
  const { zipSync } = await import("fflate");
  const contenido: Record<string, Uint8Array> = {};
  for (const archivo of archivos) {
    contenido[archivo.name] = new Uint8Array(await archivo.arrayBuffer());
  }
  // level 0: las fotos ya vienen comprimidas, recomprimir solo gasta tiempo.
  const zip = zipSync(contenido, { level: 0 });
  descargarBlob(new Blob([zip as Uint8Array<ArrayBuffer>], { type: "application/zip" }), `${slug}-fotos.zip`);
};

// Celular/tablet: pantalla táctil + soporte para compartir archivos. Se chequea
// el puntero y no solo canShare porque Safari de Mac y Chrome de Windows
// también comparten archivos, y en la computadora preferimos el .zip.
const usarMenuCompartir = (archivos: File[]) =>
  window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: archivos }));

const BOTON_CLASES =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-verde-oscuro px-5 py-2 text-sm font-bold shadow-md transition-all duration-300 disabled:cursor-wait disabled:opacity-70";

const DescargarFotos = ({ imagenes, slug }: Pick<Props, "imagenes" | "slug">) => {
  const [estado, setEstado] = useState<"idle" | "cargando" | "error">("idle");
  const [progreso, setProgreso] = useState(0);

  const obtenerArchivos = async (): Promise<File[]> => {
    setProgreso(0);
    const archivos: File[] = [];
    // Secuencial: cada foto pasa por la marca de agua en el server.
    for (const [i, src] of imagenes.entries()) {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`Foto ${i + 1}: HTTP ${res.status}`);
      const blob = await res.blob();
      const ext = EXTENSIONES[blob.type] ?? "jpg";
      const nombre = `${slug}-${String(i + 1).padStart(2, "0")}.${ext}`;
      archivos.push(new File([blob], nombre, { type: blob.type || "image/jpeg" }));
      setProgreso(i + 1);
    }
    return archivos;
  };

  const onClick = async () => {
    if (estado === "cargando") return;
    setEstado("cargando");
    try {
      const archivos = await obtenerArchivos();

      if (usarMenuCompartir(archivos)) {
        // Celular: menú de compartir nativo → Facebook, Instagram, WhatsApp
        // o "Guardar imágenes" en la galería.
        try {
          await navigator.share({ files: archivos });
        } catch (err) {
          // Cancelar el menú no es un error.
          if ((err as Error).name !== "AbortError") throw err;
        }
      } else {
        // Computadora: un solo .zip con todas las fotos.
        await descargarZip(archivos, slug);
      }
      setEstado("idle");
    } catch (err) {
      console.error("Error descargando fotos:", err);
      setEstado("error");
    }
  };

  const texto =
    estado === "cargando"
      ? `Preparando ${progreso}/${imagenes.length}…`
      : estado === "error"
        ? "Error, reintentar"
        : `Descargar fotos (${imagenes.length})`;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={estado === "cargando"}
      className={`${BOTON_CLASES} bg-verde-oscuro text-white hover:bg-surface-container-lowest hover:text-on-surface`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden>
        <path d="M12 3v12m0 0-5-5m5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {texto}
    </button>
  );
};

const CopiarTexto = ({ texto }: { texto: string }) => {
  const [estado, setEstado] = useState<"idle" | "copiado" | "error">("idle");

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado("copiado");
    } catch (err) {
      console.error("Error copiando texto:", err);
      setEstado("error");
    }
    setTimeout(() => setEstado("idle"), 2500);
  };

  const etiqueta =
    estado === "copiado" ? "¡Texto copiado!" : estado === "error" ? "No se pudo copiar" : "Copiar texto para publicar";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${BOTON_CLASES} bg-surface-container-lowest text-on-surface hover:bg-verde-oscuro hover:text-white`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden>
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {etiqueta}
    </button>
  );
};

export const HerramientasAdmin = ({ imagenes, slug, textoPublicacion }: Props) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(new URLSearchParams(window.location.search).get("admin") === "1");
  }, []);

  if (!visible) return null;

  return (
    <div className="mb-10 flex flex-wrap gap-3">
      {imagenes.length > 0 && <DescargarFotos imagenes={imagenes} slug={slug} />}
      <CopiarTexto texto={textoPublicacion} />
    </div>
  );
};
