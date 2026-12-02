import type { Metadata } from "next"
import { getPropiedad, getImagenesPropiedad, getConfiguracion } from "@/lib/supabase"
import { formatearPrecio } from "@/lib/formatear-precio"
import Link from "next/link"
import { ArrowDown, CalendarDays, ChevronLeft, ChevronRight, MapPin, MessageCircle } from "lucide-react"
import CarruselImagenes from "@/components/CarruselImagenes"
import styles from "./detalle.module.css"
import BrandHouse from "@/components/BrandHouse"
import DisponibilidadTemporada from "@/components/DisponibilidadTemporada"
import { esTemporada } from "@/lib/temporada"
import { contactoPropiedad } from "@/lib/contacto-propiedad"

interface PageProps {
  params: Promise<{ id: string }>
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
  if (!ubicacion) return "Necochea, Buenos Aires"
  const limpia = ubicacion.replace(/[📍📌🗺️]/gu, "").trim()
  return limpia || "Necochea, Buenos Aires"
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const p = await getPropiedad(id)
  if (!p) return { title: "Propiedad no encontrada", robots: { index: false, follow: true } }
  const operacion = p.operacion || "Venta"
  const titulo = formatearTitulo(p.titulo, p.tipo, operacion)
  const title = `${titulo} | ${p.tipo} en ${operacion.toLowerCase()} en Necochea`
  const base = p.descripcion?.replace(/\s+/g, " ").trim()
  const description = base
    ? base.slice(0, 155)
    : `${p.tipo} en ${operacion.toLowerCase()} en ${limpiarUbicacion(p.ubicacion)}, Necochea. Consultá por esta propiedad con Liliana Cirigliano.`
  return {
    title,
    description,
    alternates: { canonical: `/propiedades/${id}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: p.imagen_url ? [{ url: p.imagen_url }] : undefined,
    },
  }
}

export default async function DetallePropiedad({ params }: PageProps) {
  const { id } = await params
  const [propiedad, imagenes, config] = await Promise.all([
    getPropiedad(id),
    getImagenesPropiedad(id),
    getConfiguracion(),
  ])

  if (!propiedad) {
    return (
      <main className={styles.notFound}>
        <div>
          <span>Propiedad no encontrada</span>
          <h1>No pudimos encontrar esta publicación.</h1>
          <Link href="/propiedades" className={styles.notFoundBtn}>
            Volver al catálogo
          </Link>
        </div>
      </main>
    )
  }

  const operacion = propiedad.operacion || "Venta"
  const tituloMostrado = formatearTitulo(propiedad.titulo, propiedad.tipo, operacion)
  const ubicacionLimpia = limpiarUbicacion(propiedad.ubicacion)
  const tieneSuperficie = typeof propiedad.superficie === "number" && propiedad.superficie >= 10
  const listaImagenes: string[] = imagenes?.map((i) => i.url) || []
  const todasLasImagenes = listaImagenes.length
    ? listaImagenes
    : propiedad.imagen_url
      ? [propiedad.imagen_url]
      : []
  const whatsappUrl = contactoPropiedad(config?.whatsapp, tituloMostrado, ubicacionLimpia)

  return (
    <main className={styles.page}>
      <header className={`${styles.container} ${styles.hero}`}>
        <nav className={styles.breadcrumb} aria-label="Ruta de navegación">
          <Link href="/propiedades">Propiedades</Link>
          <ChevronRight size={13} strokeWidth={2} aria-hidden="true" />
          <Link href={`/propiedades?tipo=${encodeURIComponent(propiedad.tipo)}`}>
            {propiedad.tipo}
          </Link>
        </nav>

        <div className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>
              {propiedad.tipo} · {operacion}
            </p>
            <h1>{tituloMostrado}</h1>
            <p className={styles.location}>
              <MapPin size={15} strokeWidth={1.7} aria-hidden="true" />
              <span>{ubicacionLimpia}</span>
            </p>
          </div>
          {todasLasImagenes.length > 0 && (
            <span className={styles.photoCount}>
              {todasLasImagenes.length}{" "}
              {todasLasImagenes.length === 1 ? "fotografía" : "fotografías"}
            </span>
          )}
        </div>
      </header>

      <div className={`${styles.container} ${styles.showcase}`}>
        <div className={styles.primary}>
          <section className={styles.gallery} aria-label="Fotografías de la propiedad">
            <CarruselImagenes imagenes={todasLasImagenes} titulo={tituloMostrado} />
          </section>

          <section className={styles.descriptionSection} aria-labelledby="descripcion-title">
            <h2 id="descripcion-title" className={styles.sectionTitle}>
              <strong>Sobre la propiedad.</strong> <span>Detalles.</span>
            </h2>
            {propiedad.descripcion ? (
              <p className={styles.description}>{propiedad.descripcion}</p>
            ) : (
              <p className={styles.description}>
                Consultanos para conocer más detalles de esta propiedad o coordinar una visita.
              </p>
            )}
          </section>

          {esTemporada(propiedad.operacion) && (
            <DisponibilidadTemporada
              propiedadId={id}
              titulo={tituloMostrado}
              ubicacion={ubicacionLimpia}
              whatsapp={config?.whatsapp}
            />
          )}
        </div>

        <aside className={styles.summary} aria-label="Precio y consulta">
          <div className={styles.summaryCard}>
            <div className={styles.summaryPrice}>
              <span>{operacion}</span>
              <strong>
                {propiedad.precio ? formatearPrecio(propiedad.precio, propiedad.moneda) : "Consultar"}
              </strong>
            </div>

            <dl className={styles.features}>
              <div>
                <dt>Propiedad</dt>
                <dd>{propiedad.tipo}</dd>
              </div>
              {tieneSuperficie && (
                <div>
                  <dt>Superficie</dt>
                  <dd>{propiedad.superficie.toLocaleString("es-AR")} m²</dd>
                </div>
              )}
              <div>
                <dt>Ubicación</dt>
                <dd>{ubicacionLimpia}</dd>
              </div>
            </dl>

            <div className={styles.contact}>
              <h2>Consultá por esta propiedad</h2>
              <p>Hablá con Liliana para conocer los detalles o coordinar una visita.</p>

              {esTemporada(propiedad.operacion) && (
                <a href="#disponibilidad" className={styles.availabilityLink}>
                  <CalendarDays size={16} strokeWidth={1.8} aria-hidden="true" />
                  Ver disponibilidad
                  <ArrowDown size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}

              <a
                className={styles.consultButton}
                href={whatsappUrl}
                target={config?.whatsapp ? "_blank" : undefined}
                rel={config?.whatsapp ? "noopener noreferrer" : undefined}
              >
                <MessageCircle size={17} strokeWidth={1.8} aria-hidden="true" />
                {config?.whatsapp ? "Consultar por WhatsApp" : "Contactar a Liliana"}
              </a>
              <small>Atención personal · Liliana Cirigliano</small>
            </div>
          </div>

          <Link href="/propiedades" className={styles.back}>
            <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" />
            Seguir viendo propiedades
          </Link>
        </aside>
      </div>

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
