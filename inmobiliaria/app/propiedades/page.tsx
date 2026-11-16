import { getPropiedadesPorOperacionPaginado, getConteoPorTipo } from "@/lib/supabase"
import { formatearPrecio } from "@/lib/formatear-precio"
import Reveal from "@/components/Reveal"
import type { Metadata } from "next"
import Link from "next/link"
import styles from "./propiedades.module.css"
import BrandHouse from "@/components/BrandHouse"
import {
  Building2,
  Compass,
  Home as House,
  KeyRound,
  LandPlot,
  SlidersHorizontal,
  Store,
  Sun,
  Tag,
  Trees,
  X,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Propiedades en Necochea | Venta y alquiler - Liliana Cirigliano",
  description: "Casas, departamentos, terrenos y lotes en venta y alquiler en Necochea, incluido alquiler por temporada. Mirá las propiedades disponibles.",
  alternates: { canonical: "/propiedades" },
}

const TIPOS = ["Casa", "Departamento", "Terreno", "Lote", "Local comercial"]

const TIPO_CONFIG: Record<string, { label: string; icon: typeof House }> = {
  "Casa": { label: "Casas", icon: House },
  "Departamento": { label: "Departamentos", icon: Building2 },
  "Terreno": { label: "Terrenos", icon: LandPlot },
  "Lote": { label: "Lotes", icon: Trees },
  "Local comercial": { label: "Comerciales", icon: Store },
}

const SECCIONES: {
  clave: "Venta" | "Alquiler" | "Alquiler temporada"
  paramPagina: "pv" | "pa" | "pt"
  titulo: string
  subtitulo: string
  icon: typeof Tag
}[] = [
  { clave: "Venta", paramPagina: "pv", titulo: "En venta", subtitulo: "Propiedades disponibles para comprar", icon: Tag },
  { clave: "Alquiler", paramPagina: "pa", titulo: "En alquiler", subtitulo: "Alquiler tradicional", icon: KeyRound },
  { clave: "Alquiler temporada", paramPagina: "pt", titulo: "Alquiler por temporada", subtitulo: "Para tus vacaciones en Necochea", icon: Sun },
]

function esNueva(fecha?: string) {
  return !!fecha && (Date.now() - new Date(fecha).getTime()) / 86400000 <= 14
}

function paginaValida(valor?: string) {
  const n = Number(valor)
  return Number.isInteger(n) && n > 0 ? n : 1
}

export default async function Propiedades({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; pv?: string; pa?: string; pt?: string }>
}) {
  const { tipo, pv, pa, pt } = await searchParams
  const paginas = { pv: paginaValida(pv), pa: paginaValida(pa), pt: paginaValida(pt) }

  const [resultados, conteoPorTipo] = await Promise.all([
    Promise.all(SECCIONES.map((s) => getPropiedadesPorOperacionPaginado(s.clave, paginas[s.paramPagina], tipo))),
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

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="propiedades-title">
        <div className={`${styles.container} ${styles.heroLayout}`}>
          <div>
            <p className={styles.eyebrow}>Necochea y alrededores</p>
            <h1 id="propiedades-title">Propiedades</h1>
          </div>
          <div className={styles.heroSummary}>
            <p>Venta, alquiler y temporada.</p>
            <span>{totalFiltrado} {totalFiltrado === 1 ? "propiedad disponible" : "propiedades disponibles"}</span>
          </div>
        </div>
      </section>

      <section className={styles.catalogue}>
        <div className={styles.container}>
          {/* ==========================================================
              CONSOLA DE FILTROS EDITORIAL Y MODERNA
              ========================================================== */}
          <div className={styles.filterConsole}>
            <div className={styles.filterConsoleHeader}>
              <div className={styles.filterHeading}>
                <div className={styles.filterBadge}>
                  <SlidersHorizontal size={13} strokeWidth={2} />
                  <span>Colección</span>
                </div>
                <h2 className={styles.filterTitle}>Explorar propiedades</h2>
                <p className={styles.filterSubtitle}>
                  {tipo
                    ? `${totalFiltrado} ${totalFiltrado === 1 ? "propiedad encontrada" : "propiedades encontradas"} en ${tipo}`
                    : `${totalGeneral} propiedades disponibles en Necochea`}
                </p>
              </div>

              {tipo && (
                <div className={styles.activeFilterPill}>
                  <span className={styles.activeDot} aria-hidden="true" />
                  <span className={styles.activeText}>
                    Filtrando por: <strong>{tipo}</strong>
                  </span>
                  <Link href="/propiedades" className={styles.clearFilterBtn} aria-label="Quitar filtro y ver todas">
                    <X size={13} strokeWidth={2.2} />
                    <span>Limpiar</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Chips de Categorías con Iconografía */}
            <div className={styles.chipsContainer}>
              <nav className={styles.categoryTrack} aria-label="Filtrar por tipo de propiedad">
                <Link
                  href="/propiedades"
                  aria-current={!tipo ? "true" : undefined}
                  className={`${styles.categoryChip} ${!tipo ? styles.chipActive : ""}`}
                >
                  <span className={styles.chipIcon}>
                    <Compass size={16} strokeWidth={1.6} />
                  </span>
                  <span className={styles.chipLabel}>Todas</span>
                  <span className={styles.chipCount}>{totalGeneral}</span>
                </Link>

                {tiposDisponibles.map((t) => {
                  const conf = TIPO_CONFIG[t] || { label: t, icon: House }
                  const IconComp = conf.icon
                  const isSelected = tipo === t
                  return (
                    <Link
                      key={t}
                      href={`/propiedades?tipo=${encodeURIComponent(t)}`}
                      aria-current={isSelected ? "true" : undefined}
                      className={`${styles.categoryChip} ${isSelected ? styles.chipActive : ""}`}
                    >
                      <span className={styles.chipIcon}>
                        <IconComp size={16} strokeWidth={1.6} />
                      </span>
                      <span className={styles.chipLabel}>{conf.label}</span>
                      <span className={styles.chipCount}>{conteoPorTipo[t]}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>

            {/* Acceso Rápido a Modalidad (Venta / Alquiler / Temporada) */}
            {secciones.filter((s) => s.count > 0).length > 1 && (
              <div className={styles.operationsBar}>
                <span className={styles.operationsLabel}>Modalidad:</span>
                <div className={styles.operationsTrack}>
                  {secciones.map((s) => {
                    if (s.count === 0) return null
                    const OpIcon = s.icon
                    return (
                      <a
                        key={s.clave}
                        href={`#${s.clave.replace(/\s+/g, "-").toLowerCase()}`}
                        className={styles.operationTab}
                      >
                        <OpIcon size={14} strokeWidth={1.6} />
                        <span>{s.titulo}</span>
                        <span className={styles.operationCount}>{s.count}</span>
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {!secciones.some((s) => s.count > 0) ? (
            <div className={styles.emptyState}>
              <span aria-hidden="true">⌂</span>
              <h2>No encontramos propiedades con esos filtros.</h2>
              <p>Probá explorando todos los tipos disponibles.</p>
              {tipo && <Link href="/propiedades">Limpiar filtros</Link>}
            </div>
          ) : (
            <div className={styles.sections}>
              {secciones.map(
                (s) =>
                  s.count > 0 && (
                    <section
                      key={s.clave}
                      id={s.clave.replace(/\s+/g, "-").toLowerCase()}
                      className={styles.propertySection}
                    >
                      <header className={styles.sectionHeader}>
                        <div>
                          <div>
                            <h2>{s.titulo}</h2>
                            <span>{s.subtitulo}</span>
                          </div>
                        </div>
                        <span>
                          {s.count} {s.count === 1 ? "propiedad" : "propiedades"}
                        </span>
                      </header>

                      <div className={styles.grid}>
                        {s.items.map((p, index) => (
                          <Reveal key={p.id} delay={(index % 3) * 90}>
                            <Link href={`/propiedades/${p.id}`} className={styles.card}>
                              <div className={styles.imageWrap}>
                                {p.imagen_url ? (
                                  <img src={p.imagen_url} alt={p.titulo} loading="lazy" decoding="async" />
                                ) : (
                                  <div className={styles.noImage}>Sin imagen disponible</div>
                                )}
                                <div className={styles.badges}>
                                  {esNueva(p.created_at) && <span className={styles.newBadge}>Recién publicada</span>}
                                </div>
                              </div>
                              <div className={styles.cardBody}>
                                <div className={styles.cardTopline}>
                                  <span className={styles.propertyType}>
                                    {p.tipo} · {s.clave}
                                  </span>
                                  <p className={styles.price}>{formatearPrecio(p.precio, p.moneda)}</p>
                                </div>
                                <h3>{p.titulo}</h3>
                                <p className={styles.location}>
                                  <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                                    <circle cx="12" cy="10" r="2.5" />
                                  </svg>
                                  <span>{p.ubicacion}</span>
                                </p>
                                <div className={styles.cardFooter}>
                                  <span>
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
                                    </svg>
                                    {p.superficie} m²
                                  </span>
                                  <span className={styles.cta}>Ver ficha</span>
                                </div>
                              </div>
                            </Link>
                          </Reveal>
                        ))}
                      </div>

                      {s.totalPaginas > 1 && (
                        <nav className={styles.pagination} aria-label={`Paginación de ${s.titulo}`}>
                          <Link
                            aria-disabled={s.paginaActual <= 1}
                            tabIndex={s.paginaActual <= 1 ? -1 : undefined}
                            href={hrefPagina(s.paramPagina, Math.max(1, s.paginaActual - 1))}
                            className={s.paginaActual <= 1 ? styles.disabled : ""}
                          >
                            ← <span>Anterior</span>
                          </Link>
                          <div>
                            {Array.from({ length: s.totalPaginas }, (_, i) => i + 1).map((n) => (
                              <Link
                                key={n}
                                href={hrefPagina(s.paramPagina, n)}
                                aria-current={n === s.paginaActual ? "page" : undefined}
                              >
                                {n}
                              </Link>
                            ))}
                          </div>
                          <Link
                            aria-disabled={s.paginaActual >= s.totalPaginas}
                            tabIndex={s.paginaActual >= s.totalPaginas ? -1 : undefined}
                            href={hrefPagina(s.paramPagina, Math.min(s.totalPaginas, s.paginaActual + 1))}
                            className={s.paginaActual >= s.totalPaginas ? styles.disabled : ""}
                          >
                            <span>Siguiente</span> →
                          </Link>
                        </nav>
                      )}
                    </section>
                  )
              )}
            </div>
          )}
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <Link href="/" className={styles.footerBrand}>
            <BrandHouse className="h-8 w-10 shrink-0 text-[#e79754]" />
            <span>
              <small>Inmobiliaria</small>Liliana Cirigliano
            </span>
          </Link>
          <nav aria-label="Navegación al pie">
            <Link href="/">Inicio</Link>
            <Link href="/nosotros">Nosotros</Link>
            <Link href="/contacto">Contacto</Link>
            <Link href="/privacidad">Política de Privacidad</Link>
          </nav>
        </div>
        <div className={`${styles.container} ${styles.footerBottom}`}>
          <p>© {new Date().getFullYear()} Inmobiliaria Liliana Cirigliano.</p>
          <span>Necochea, Buenos Aires</span>
        </div>
      </footer>
    </main>
  )
}
