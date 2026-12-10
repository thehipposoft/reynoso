'use client'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Proyecto, EtapasDeLaObra } from '@/types'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  proyecto: Proyecto
}

type Etapa = {
  key: keyof EtapasDeLaObra
  numero: string
  titulo: string
  subtitulo: string
  icono: React.ReactNode
}

const iconProps = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: '#046658',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

const ETAPAS: Etapa[] = [
  {
    key: 'preliminares',
    numero: '01',
    titulo: 'Preliminares',
    subtitulo: 'Limpieza, replanteo y obrador',
    icono: (
      <svg {...iconProps}>
        <path d="M6 21V4m0 0h11l-2 3.5L17 11H6" />
      </svg>
    ),
  },
  {
    key: 'movimiento_y_aperturas',
    numero: '02',
    titulo: 'Movimiento de suelo y apertura de calles',
    subtitulo: 'Nivelación del terreno y trazado de calles',
    icono: (
      <svg {...iconProps}>
        <path d="M3 18 9 8l3.5 5.5L15 10l6 8H3Z" />
        <circle cx="17" cy="6" r="2" />
      </svg>
    ),
  },
  {
    key: 'red_de_agua',
    numero: '03',
    titulo: 'Red de agua',
    subtitulo: 'Tendido de cañerías y conexiones',
    icono: (
      <svg {...iconProps}>
        <path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11Z" />
      </svg>
    ),
  },
  {
    key: 'red_cloacal',
    numero: '04',
    titulo: 'Red cloacal',
    subtitulo: 'Colectoras, bocas de registro y conexiones',
    icono: (
      <svg {...iconProps}>
        <path d="M4 4v8a4 4 0 0 0 4 4h4m0 0 8 0m0 0-3-3m3 3-3 3" />
      </svg>
    ),
  },
  {
    key: 'red_electrica',
    numero: '05',
    titulo: 'Red eléctrica',
    subtitulo: 'Tendido de media y baja tensión',
    icono: (
      <svg {...iconProps}>
        <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
      </svg>
    ),
  },
  {
    key: 'alumbrado_publico',
    numero: '06',
    titulo: 'Alumbrado público',
    subtitulo: 'Columnas y luminarias',
    icono: (
      <svg {...iconProps}>
        <path d="M12 21V9m0 0 7 3-7 3-7-3 7-3Z" />
      </svg>
    ),
  },
  {
    key: 'calles',
    numero: '07',
    titulo: 'Calles',
    subtitulo: 'Enripiado, cordón cuneta y pavimento o adoquinado',
    icono: (
      <svg {...iconProps}>
        <path d="M9 3 4 21M15 3l5 18M12 7v2m0 4v2m0 4v2" />
      </svg>
    ),
  },
]

function parsePct(value?: string): number {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0
}

function estadoDeEtapa(pct: number): { label: string; className: string } {
  if (pct >= 100) return { label: 'Finalizado', className: 'bg-primary-green text-white' }
  if (pct <= 0) return { label: 'Pendiente', className: 'bg-black/5 text-title-color/50' }
  return { label: 'En ejecución', className: 'bg-green-light/20 text-verde-oscuro' }
}

// ACF guarda la fecha como "DD/MM/YYYY" — la achicamos a "D/M/YY" para el diseño.
function formatFecha(value: string): string {
  const [d, m, y] = value.split('/')
  if (!d || !m || !y) return value
  return `${Number(d)}/${Number(m)}/${y.slice(-2)}`
}

const DIMENSION_ANILLO = 220
const RADIO = 90
const CIRCUNFERENCIA = 2 * Math.PI * RADIO

export default function AvanceDeObra({ proyecto }: Props) {
  const scope = useRef<HTMLDivElement>(null)
  const etapas = proyecto.etapas_de_la_obra
  const avanceGeneral = parsePct(proyecto.avance_general ?? undefined)
  // Color fijo (no por-proyecto): algunos desarrollos tienen color_primario/secundario
  // en tonos grises neutros, que en el anillo quedarían invisibles contra el fondo.
  const colorAcento = '#046658'

  useGSAP(
    () => {
      if (!etapas) return

      gsap.set('.barra-etapa', { scaleX: 0 })
      gsap.set('.anillo-general', { strokeDashoffset: CIRCUNFERENCIA })

      gsap.to('.barra-etapa', {
        scaleX: (_i, target) => Number((target as HTMLElement).dataset.pct) / 100,
        duration: 1.9,
        ease: 'power2.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: scope.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      })

      gsap.to('.anillo-general', {
        strokeDashoffset: CIRCUNFERENCIA * (1 - avanceGeneral / 100),
        duration: 2.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: scope.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      })
    },
    { scope, dependencies: [etapas, avanceGeneral] }
  )

  // Sin "avance_general" cargado todavía (la mayoría de los desarrollos),
  // no mostramos la sección en vez de renderizar barras todas en 0%.
  if (!etapas || !proyecto.avance_general) return null

  const finalizados = ETAPAS.filter((e) => parsePct(etapas[e.key]) >= 100).length
  const pendientes = ETAPAS.filter((e) => parsePct(etapas[e.key]) <= 0).length
  const enEjecucion = ETAPAS.length - finalizados - pendientes

  return (
    <div
      ref={scope}
      className="max-w-[1450px] mx-auto w-[90vw] lg:w-[1250px] my-16 flex flex-col lg:flex-row gap-10 lg:gap-16"
    >
      <div className="bg-[#F5F5F4] rounded-[32px] px-8 py-10 flex flex-col items-center text-center lg:w-[320px] shrink-0">
        <p className="uppercase tracking-[3px] text-xs font-semibold text-title-color/60 font-jakarta">
          {proyecto.nombre}
          {proyecto.titulo ? `, ${proyecto.titulo}` : ''}
        </p>

        <div className="mt-4 leading-none">
          <h4 className="text-4xl font-bold font-jakarta">Avance</h4>
          <h3 style={{ color: colorAcento }}>de obra</h3>
        </div>

        <div className="relative mt-6" style={{ height: DIMENSION_ANILLO, width: DIMENSION_ANILLO }}>
          <svg width={DIMENSION_ANILLO} height={DIMENSION_ANILLO} viewBox={`0 0 ${DIMENSION_ANILLO} ${DIMENSION_ANILLO}`} className="-rotate-90">
            <circle cx={DIMENSION_ANILLO / 2} cy={DIMENSION_ANILLO / 2} r={RADIO} fill="none" stroke="#E4E4E1" strokeWidth="14" />
            <circle
              className="anillo-general"
              cx={DIMENSION_ANILLO / 2}
              cy={DIMENSION_ANILLO / 2}
              r={RADIO}
              fill="none"
              stroke={colorAcento}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={CIRCUNFERENCIA}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold font-jakarta">{avanceGeneral}%</span>
            <span className="text-[10px] tracking-[2px] uppercase text-title-color/60 mt-1">Avance general</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <span className="rounded-full bg-white px-4 py-2 text-xs font-medium shadow-sm">{finalizados} finalizados</span>
          <span className="rounded-full bg-white px-4 py-2 text-xs font-medium shadow-sm">{enEjecucion} en ejecución</span>
          <span className="rounded-full bg-white px-4 py-2 text-xs font-medium shadow-sm">{pendientes} pendientes</span>
        </div>

        {proyecto.ultima_actualizacion && (
          <div className="mt-8">
            <p className="text-sm text-title-color/70">Última actualización</p>
            <p className="text-2xl font-semibold font-jakarta">{formatFecha(proyecto.ultima_actualizacion)}</p>
          </div>
        )}
      </div>

      <div className="flex-1">
        <div className="flex items-center justify-between gap-4 border-b border-black/10 pb-4 mb-2">
          <h5 className="uppercase tracking-[3px] text-sm font-bold font-jakarta">Etapas de la obra</h5>
          <span className="hidden sm:block text-xs text-title-color/50">Porcentaje de avance por ítem</span>
        </div>

        <div className="flex flex-col divide-y divide-black/5">
          {ETAPAS.map((etapa) => {
            const pct = parsePct(etapas[etapa.key])
            const estado = estadoDeEtapa(pct)
            return (
              <div key={etapa.key} className="py-5 flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-[#F5F5F4] flex items-center justify-center shrink-0">
                  {etapa.icono}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <p className="font-bold font-jakarta">
                      <span className="text-primary-green mr-1">{etapa.numero}</span>
                      {etapa.titulo}
                    </p>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${estado.className}`}>
                        {estado.label}
                      </span>
                      <span className="font-bold font-jakarta w-10 text-right">{pct}%</span>
                    </div>
                  </div>
                  <p className="text-sm text-title-color/50">{etapa.subtitulo}</p>
                  <div className="mt-2 h-2 w-full rounded-full bg-black/5 overflow-hidden">
                    <div
                      className="barra-etapa h-full w-full rounded-full bg-primary-green origin-left"
                      data-pct={pct}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
