"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { formatearPrecio } from "@/lib/formatear-precio"
import s from "@/app/home.module.css"

export type HomeProperty = {
  id: string
  titulo: string
  tipo: string
  operacion?: string
  precio: number
  moneda?: string
  ubicacion?: string
  superficie?: number
  imagen_url?: string
  created_at?: string
}

type TabKey = "destacadas" | "Venta" | "Alquiler" | "Alquiler temporada"

const POR_PAGINA = 6

function formatearTitulo(titulo: string, tipo: string, operacion?: string) {
  const limpio = titulo.trim()
  if (!limpio) return `${tipo} en ${operacion?.toLowerCase() || "venta"}`
  if (
    limpio.toLowerCase() === "casa" ||
    limpio.toLowerCase() === "lote" ||
    limpio.toLowerCase() === "lotee"
  ) {
    return `${tipo} en ${operacion || "Venta"}`
  }
  return limpio.charAt(0).toUpperCase() + limpio.slice(1)
}

function limpiarUbicacion(ubicacion?: string) {
  if (!ubicacion) return "Necochea"
  const limpia = ubicacion.replace(/[📍📌🗺️]/gu, "").trim()
  return limpia || "Necochea"
}

export default function HomeFeatured({
  destacadas,
  porOperacion,
  totalPropiedades,
  hayDestacadas,
}: {
  destacadas: HomeProperty[]
  porOperacion: {
    Venta: HomeProperty[]
    Alquiler: HomeProperty[]
    "Alquiler temporada": HomeProperty[]
  }
  totalPropiedades: number
  hayDestacadas: boolean
}) {
  const tabs = useMemo(() => {
    const list: { key: TabKey; label: string; href: string; items: HomeProperty[] }[] = []

    if (destacadas.length > 0) {
      list.push({
        key: "destacadas",
        label: hayDestacadas ? "Destacadas" : "Selección",
        href: "/propiedades",
        items: destacadas,
      })
    }
    if (porOperacion.Venta.length > 0) {
      list.push({
        key: "Venta",
        label: "Venta",
        href: "/propiedades#venta",
        items: porOperacion.Venta,
      })
    }
    if (porOperacion.Alquiler.length > 0) {
      list.push({
        key: "Alquiler",
        label: "Alquiler",
        href: "/propiedades#alquiler",
        items: porOperacion.Alquiler,
      })
    }
    if (porOperacion["Alquiler temporada"].length > 0) {
      list.push({
        key: "Alquiler temporada",
        label: "Temporada",
        href: "/propiedades#alquiler-temporada",
        items: porOperacion["Alquiler temporada"],
      })
    }
    return list
  }, [destacadas, porOperacion, hayDestacadas])

  const [activeTab, setActiveTab] = useState<TabKey>(tabs[0]?.key || "destacadas")
  const [page, setPage] = useState(0)

  const currentTab = tabs.find((t) => t.key === activeTab) || tabs[0]
  const items = currentTab?.items || []
  const totalPages = Math.max(1, Math.ceil(items.length / POR_PAGINA))
  const safePage = Math.min(page, totalPages - 1)
  const visibles = items.slice(safePage * POR_PAGINA, safePage * POR_PAGINA + POR_PAGINA)

  const handleTabChange = (nextKey: TabKey) => {
    setActiveTab(nextKey)
    setPage(0)
  }

  return (
    <>
      <div className={s.sectionHead}>
        <h2 id="featured-title" className={s.twoToneHeading}>
          <strong>Propiedades.</strong>{" "}
          <span>Elegí tu próximo lugar en Necochea.</span>
        </h2>

        <Link href={currentTab?.href || "/propiedades"} className={s.appleLink}>
          Ver todas ({totalPropiedades}) <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {tabs.length > 1 && (
        <div className={s.controlsBar}>
          <div className={s.segmented} role="tablist" aria-label="Filtrar por modalidad">
            {tabs.map((tab) => {
              const selected = tab.key === currentTab?.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabChange(tab.key)}
                  className={`${s.segmentBtn} ${selected ? s.segmentBtnActive : ""}`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className={s.arrowGroup}>
              <button
                type="button"
                aria-label="Anteriores"
                aria-controls="home-properties"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft size={18} strokeWidth={2} />
              </button>
              <button
                type="button"
                aria-label="Siguientes"
                aria-controls="home-properties"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                <ChevronRight size={18} strokeWidth={2} />
              </button>
            </div>
          )}
        </div>
      )}

      {visibles.length ? (
        <div
          id="home-properties"
          key={`${currentTab?.key}-${safePage}`}
          className={s.properties}
          aria-live="polite"
        >
          {visibles.map((p, idx) => {
            const tituloMostrado = formatearTitulo(p.titulo, p.tipo, p.operacion)
            const tieneSuperficie = typeof p.superficie === "number" && p.superficie >= 10

            return (
              <article
                key={p.id}
                className={s.property}
                style={{ animationDelay: `${idx * 45}ms` }}
              >
                <Link href={`/propiedades/${p.id}`} className={s.propertyLink}>
                  <div className={s.propertyMedia}>
                    {p.imagen_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.imagen_url} alt={tituloMostrado} loading="eager" />
                    ) : (
                      <div className={s.propertyEmptyMedia}>Sin imagen</div>
                    )}
                  </div>

                  <div className={s.propertyInfo}>
                    <p className={s.propertyEyebrow}>
                      {p.operacion || "Venta"} · {p.tipo}
                      {tieneSuperficie ? ` · ${p.superficie?.toLocaleString("es-AR")} m²` : ""}
                    </p>
                    <h3>{tituloMostrado}</h3>
                    <div className={s.propertyFoot}>
                      <span className={s.propertyPrice}>
                        {p.precio ? formatearPrecio(p.precio, p.moneda) : "Consultar"}
                      </span>
                      <span className={s.propertyLoc}>{limpiarUbicacion(p.ubicacion)}</span>
                    </div>
                  </div>
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <p className={s.empty}>
          Estamos actualizando las propiedades disponibles.{" "}
          <a href="#consulta">Contanos qué estás buscando.</a>
        </p>
      )}
    </>
  )
}
