'use client'

type Props = {
  mapaUrl: string
}

export default function CompartirMapaButton({ mapaUrl }: Props) {
  const compartir = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Ubicación', url: mapaUrl })
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(mapaUrl)
        alert('Enlace del mapa copiado al portapapeles')
      }
    } catch {
      // Usuario canceló el share, no hacer nada
    }
  }

  return (
    <button
      type="button"
      onClick={compartir}
      className="cursor-pointer w-fit uppercase group relative bg-dark-blue tracking-[3px] text-xs text-white font-thin rounded-4xl overflow-hidden border
      py-5 px-8 before:w-full before:h-full hover:before:translate-y-0 before:duration-500 before:ease-out before:absolute before:bg-[#f5f5f53a] before:left-0 before:top-0 before:rounded-4xl before:translate-y-full"
    >
      <p className="relative z-10">compartir mapa</p>
    </button>
  )
}
