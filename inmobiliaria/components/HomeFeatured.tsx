"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Scan } from "lucide-react"
import { formatearPrecio } from "@/lib/formatear-precio"
import s from "@/app/home.module.css"

type Property = {
  id: string
  titulo: string
  tipo: string
  operacion?: string
  precio: number
  moneda?: string
  ubicacion?: string
  superficie?: number
  imagen_url?: string
}

function formatearTitulo(titulo: string, tipo: string, operacion?: string) {
  const limpio = titulo.trim()
  if (!limpio) return `${tipo} en ${operacion?.toLowerCase() || "venta"}`
  // Si el título cargado es genérico de una sola palabra como "casa" o "lote"
  if (limpio.toLowerCase() === "casa" || limpio.toLowerCase() === "lote" || limpio.toLowerCase() === "lotee") {
    return `${tipo} en ${operacion || "Venta"}`
  }
  return limpio.charAt(0).toUpperCase() + limpio.slice(1)
}

export default function HomeFeatured({ propiedades, destacadas }: { propiedades: Property[]; destacadas: boolean }) {
  const [start, setStart] = useState(0)
  return (
    <>
      <div className={s.sectionHeading}>
        <div>
          <p className={s.eyebrow}>{destacadas ? "Propiedades destacadas" : "Nuestro catálogo"}</p>
          <h2 id="featured-title">
            Oportunidades<br />
            <span>para vos</span>
          </h2>
        </div>
        <p className={s.featuredDescription}>
          Propiedades seleccionadas en Necochea y alrededores. Viví, invertí o encontrá tu lugar en la costa.
        </p>
        {propiedades.length > 3 && (
          <div className={s.sliderControls}>
            <button
              type="button"
              aria-label="Ver propiedades anteriores"
              aria-controls="home-properties"
              disabled={start === 0}
              onClick={() => setStart(Math.max(0, start - 3))}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              aria-label="Ver más propiedades"
              aria-controls="home-properties"
              disabled={start + 3 >= propiedades.length}
              onClick={() => setStart(start + 3)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        )}
      </div>

      {propiedades.length ? (
        <div id="home-properties" className={s.properties} aria-live="polite">
          {propiedades.slice(start, start + 3).map((p) => {
            const tituloMostrado = formatearTitulo(p.titulo, p.tipo, p.operacion)
            return (
              <article key={p.id} className={s.property}>
                <div className={s.propertyImage}>
                  {p.imagen_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imagen_url} alt={tituloMostrado} loading="lazy" decoding="async" />
                  ) : (
                    <div className={s.propertyNoImage}>Sin imagen</div>
                  )}
                </div>

                <div className={s.propertyTop}>
                  <span className={s.operation}>{p.operacion || "Venta"}</span>
                  <span className={s.propertyTypeBadge}>{p.tipo}</span>
                </div>

                <Link href={`/propiedades/${p.id}`} className={s.propertyBody}>
                  <div className={s.propertyPriceRow}>
                    <span className={s.propertyPrice}>
                      {p.precio ? formatearPrecio(p.precio, p.moneda) : "Consultar precio"}
                    </span>
                    {(p.superficie ?? 0) > 0 && (
                      <span className={s.propertySurface}>
                        <Scan size={13} />
                        {p.superficie?.toLocaleString("es-AR")} m²
                      </span>
                    )}
                  </div>

                  <h3>{tituloMostrado}</h3>

                  <p className={s.propertyLocation}>
                    <MapPin size={13} />
                    <span>{p.ubicacion || "Necochea, Buenos Aires"}</span>
                  </p>

                  <div className={s.propertyBottom}>
                    <span className={s.propertyLink}>Ver ficha completa</span>
                    <span className={s.propertyCtaCircle} aria-hidden="true">
                      <ArrowUpRight size={15} strokeWidth={1.8} />
                    </span>
                  </div>
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <p className={s.empty}>
          Estamos actualizando las propiedades disponibles. <a href="#consulta">Contanos qué estás buscando.</a>
        </p>
      )}
    </>
  )
}
