import { getPropiedadesPorOperacionPaginado, getConteoPorTipo } from "@/lib/supabase"
import { formatearPrecio } from "@/lib/formatear-precio"
import { AppleReveal } from "@/components/HomeMotion"
import type { Metadata } from "next"
import Link from "next/link"
import styles from "./propiedades.module.css"
import BrandHouse from "@/components/BrandHouse"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

export const metadata: Metadata = {
  title: "Propiedades en Necochea | Venta y alquiler - Liliana Cirigliano",
  description:
    "Casas, departamentos, terrenos y lotes en venta y alquiler en Necochea, incluido alquiler por temporada. Mirá las propiedades disponibles.",
  alternates: { canonical: "/propiedades" },
}

const TIPOS = ["Casa", "Departamento", "Terreno", "Lote", "Local comercial"]

const TIPO_LABEL: Record<string, string> = {
  Casa: "Casas",
  Departamento: "Departamentos",
  Terreno: "Terrenos",
  Lote: "Lotes",
  "Local comercial": "Comerciales",
}

const SECCIONES: {
  clave: "Venta" | "Alquiler" | "Alquiler temporada"
  paramPagina: "pv" | "pa" | "pt"
  titulo: string
  subtitulo: string
}[] = [
  {
    clave: "Venta",
    paramPagina: "pv",
    titulo: "En venta.",
    subtitulo: "Propiedades disponibles para comprar.",
  },
  {
    clave: "Alquiler",
    paramPagina: "pa",
    titulo: "En alquiler.",
    subtitulo: "Alquiler tradicional en Necochea.",
  },
  {
    clave: "Alquiler temporada",
    paramPagina: "pt",
    titulo: "Temporada.",
    subtitulo: "Para tus vacaciones cerca del mar.",
  },
]

function esNueva(fecha?: string) {
  return !!fecha && (Date.now() - new Date(fecha).getTime()) / 86400000 <= 14
}

function paginaValida(valor?: string) {
  const n = Number(valor)
  return Number.isInteger(n) && n > 0 ? n : 1
}

function formatearTitulo(titulo: string, tipo: string, operacion?: string) {
  const limpio = (titulo || "").trim()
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

export default async function Propiedades({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; pv?: string; pa?: string; pt?: string }>
}) {
  const { tipo, pv, pa, pt } = await searchParams
  const paginas = { pv: paginaValida(pv), pa: paginaValida(pa), pt: paginaValida(pt) }

  const [resultados, conteoPorTipo] = await Promise.all([
    Promise.all(
      SECCIONES.map((s) =>
        getPropiedadesPorOperacionPaginado(s.clave, paginas[s.paramPagina], tipo)
      )
    ),
    getConteoPorTipo(),
  ])

  const totalGeneral = Object.values(conteoPorTipo).reduce((a, b) => a + b, 0)
  const tiposDisponibles = TIPOS.filter((t) => conteoPorTipo[t] > 0)
  const secciones = SECCIONES.map((s, i) => ({
    ...s,
    items: resultados[i].data,
    count: resultados[i].count,
    totalPaginas: Math.ceil(resultados[i].count / 6),
    paginaActual: paginas[s.paramPagina],
  }))
  const seccionesVisibles = secciones.filter((s) => s.count > 0)
  const totalFiltrado = secciones.reduce((n, s) => n + s.count, 0)

  function hrefPagina(param: "pv" | "pa" | "pt", nueva: number) {
    const query = new URLSearchParams()
    if (tipo) query.set("tipo", tipo)
    ;(["pv", "pa", "pt"] as const).forEach((p) => {
      const n = p === param ? nueva : paginas[p]
      if (n > 1) query.set(p, String(n))
    })
    return `/propiedades${query.size ? `?${query}` : ""}`
  }

  const tituloActivo = tipo ? TIPO_LABEL[tipo] || tipo : "Propiedades"

  return (
    <main className={styles.page}>
      {/* ==========================================================
          ENCABEZADO LIMPIO Y FILTROS ESTILO APPLE
          ========================================================== */}
      <section className={styles.hero} aria-labelledby="propiedades-title">
        <div className={styles.container}>
          <div className={styles.heroTop}>
            <div>
              <p className={styles.eyebrow}>Necochea y alrededores</p>
              <h1 id="propiedades-title" className={styles.twoToneHeading}>
                <strong>{tituloActivo}.</strong>{" "}
                <span>
                  {tipo
                    ? `${totalFiltrado} ${totalFiltrado === 1 ? "opción disponible" : "opciones disponibles"}.`
                    : "Venta, alquiler y temporada."}
                </span>
              </h1>
            </div>

            <p className={styles.heroCount}>
              {totalFiltrado} {totalFiltrado === 1 ? "propiedad" : "propiedades"}
            </p>
          </div>

          <div className={styles.filterRow}>
            <nav className={styles.segmented} aria-label="Filtrar por tipo de propiedad">
              <Link
                href="/propiedades"
                aria-current={!tipo ? "true" : undefined}
                className={`${styles.segmentBtn} ${!tipo ? styles.segmentBtnActive : ""}`}
              >
                Todas
                <span className={styles.segmentCount}>{totalGeneral}</span>
              </Link>

              {tiposDisponibles.map((t) => {
                const isSelected = tipo === t
                return (
                  <Link
                    key={t}
                    href={`/propiedades?tipo=${encodeURIComponent(t)}`}
                    aria-current={isSelected ? "true" : undefined}
                    className={`${styles.segmentBtn} ${isSelected ? styles.segmentBtnActive : ""}`}
                  >
                    {TIPO_LABEL[t] || t}
                    <span className={styles.segmentCount}>{conteoPorTipo[t]}</span>
                  </Link>
                )
              })}
            </nav>

            <div className={styles.filterRight}>
              {tipo && (
                <Link href="/propiedades" className={styles.clearLink}>
                  <X size={14} strokeWidth={2.2} aria-hidden="true" />
                  <span>Limpiar filtro</span>
                </Link>
              )}

              {seccionesVisibles.length > 1 && (
                <div className={styles.jumpLinks} aria-label="Ir a modalidad">
                  {seccionesVisibles.map((sec) => (
                    <a
                      key={sec.clave}
                      href={`#${sec.clave.replace(/\s+/g, "-").toLowerCase()}`}
                      className={styles.jumpLink}
                    >
                      <span>{sec.titulo.replace(/\.$/, "")}</span>
                      <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================
          CATÁLOGO POR MODALIDAD CON ALTERNANCIA LIMPIA DE SUPERFICIES
          ========================================================== */}
      {seccionesVisibles.length === 0 ? (
        <section className={styles.sectionSoft}>
          <div className={styles.container}>
            <div className={styles.emptyState}>
              <h2>No encontramos propiedades con esos filtros.</h2>
              <p>Probá explorando todos los tipos disponibles en Necochea.</p>
              {tipo && (
                <Link href="/propiedades" className={styles.pillPrimary}>
                  Ver todas las propiedades
                </Link>
              )}
            </div>
          </div>
        </section>
      ) : (
        seccionesVisibles.map((sec, secIdx) => (
          <section
            key={sec.clave}
            id={sec.clave.replace(/\s+/g, "-").toLowerCase()}
            className={`${styles.propertySection} ${
              secIdx % 2 === 0 ? styles.sectionSoft : styles.sectionLight
            }`}
          >
            <div className={styles.container}>
              <header className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>
                  <strong>{sec.titulo}</strong> <span>{sec.subtitulo}</span>
                </h2>
                <span className={styles.sectionCount}>
                  {sec.count} {sec.count === 1 ? "propiedad" : "propiedades"}
                </span>
              </header>

              <div className={styles.grid}>
                {sec.items.map((p, index) => {
                  const tituloMostrado = formatearTitulo(p.titulo, p.tipo, sec.clave)
                  const tieneSuperficie = typeof p.superficie === "number" && p.superficie >= 10

                  return (
                    <AppleReveal key={p.id} delay={(index % 3) * 55}>
                      <article className={styles.property}>
                        <Link href={`/propiedades/${p.id}`} className={styles.propertyLink}>
                          <div className={styles.propertyMedia}>
                            {p.imagen_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.imagen_url}
                                alt={tituloMostrado}
                                loading={secIdx === 0 && index < 3 ? "eager" : "lazy"}
                                decoding="async"
                              />
                            ) : (
                              <div className={styles.propertyEmptyMedia}>Sin imagen</div>
                            )}
                            {esNueva(p.created_at) && (
                              <span className={styles.newPill}>Nueva</span>
                            )}
                          </div>

                          <div className={styles.propertyInfo}>
                            <p className={styles.propertyEyebrow}>
                              {p.tipo} · {sec.clave}
                              {tieneSuperficie
                                ? ` · ${p.superficie.toLocaleString("es-AR")} m²`
                                : ""}
                            </p>
                            <h3>{tituloMostrado}</h3>
                            <div className={styles.propertyFoot}>
                              <span className={styles.propertyPrice}>
                                {p.precio ? formatearPrecio(p.precio, p.moneda) : "Consultar"}
                              </span>
                              <span className={styles.propertyLoc}>
                                {limpiarUbicacion(p.ubicacion)}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </article>
                    </AppleReveal>
                  )
                })}
              </div>

              {sec.totalPaginas > 1 && (
                <nav
                  className={styles.pagination}
                  aria-label={`Paginación de ${sec.titulo.replace(/\.$/, "")}`}
                >
                  <Link
                    aria-disabled={sec.paginaActual <= 1}
                    tabIndex={sec.paginaActual <= 1 ? -1 : undefined}
                    href={hrefPagina(sec.paramPagina, Math.max(1, sec.paginaActual - 1))}
                    className={`${styles.pageNavBtn} ${
                      sec.paginaActual <= 1 ? styles.disabled : ""
                    }`}
                  >
                    <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
                    <span>Anterior</span>
                  </Link>

                  <div className={styles.pageNumbers}>
                    {Array.from({ length: sec.totalPaginas }, (_, i) => i + 1).map((n) => (
                      <Link
                        key={n}
                        href={hrefPagina(sec.paramPagina, n)}
                        aria-current={n === sec.paginaActual ? "page" : undefined}
                        className={styles.pageNum}
                      >
                        {n}
                      </Link>
                    ))}
                  </div>

                  <Link
                    aria-disabled={sec.paginaActual >= sec.totalPaginas}
                    tabIndex={sec.paginaActual >= sec.totalPaginas ? -1 : undefined}
                    href={hrefPagina(
                      sec.paramPagina,
                      Math.min(sec.totalPaginas, sec.paginaActual + 1)
                    )}
                    className={`${styles.pageNavBtn} ${
                      sec.paginaActual >= sec.totalPaginas ? styles.disabled : ""
                    }`}
                  >
                    <span>Siguiente</span>
                    <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
                  </Link>
                </nav>
              )}
            </div>
          </section>
        ))
      )}

      {/* ==========================================================
          FOOTER UNIFICADO (MISMO ESTILO QUE EL HOME)
          ========================================================== */}
      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerTop}`}>
          <Link href="/" className={styles.footerBrand}>
            <BrandHouse className="h-8 w-10 shrink-0 text-[#e07a39]" />
            <span>Liliana Cirigliano</span>
          </Link>
          <nav aria-label="Navegación al pie">
            <Link href="/">Inicio</Link>
            <Link href="/propiedades">Propiedades</Link>
            <Link href="/nosotros">Nosotros</Link>
            <Link href="/contacto">Contacto</Link>
            <Link href="/privacidad">Privacidad</Link>
          </nav>
        </div>
        <div className={`${styles.container} ${styles.footerBottom}`}>
          <p>
            © {new Date().getFullYear()} Inmobiliaria Liliana Cirigliano · Necochea, Buenos Aires.
          </p>
          <p>Gestiones inmobiliarias</p>
        </div>
      </footer>
    </main>
  )
}
