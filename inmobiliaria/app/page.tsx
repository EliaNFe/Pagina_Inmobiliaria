import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import {
  getConfiguracion,
  getConteoPorOperacion,
  getConteoPorTipo,
  getPropiedades,
  getPropiedadesDestacadas,
  getPropiedadesPorOperacion,
} from "@/lib/supabase"
import HomeFeatured, { type HomeProperty } from "@/components/HomeFeatured"
import HomeHeroSearch from "@/components/HomeHeroSearch"
import { AppleReveal, AppleScrollFrame } from "@/components/HomeMotion"
import ConsultaWhatsappForm from "@/components/ConsultaWhatsappForm"
import BrandHouse from "@/components/BrandHouse"
import HomeReviews from "@/components/HomeReviews"
import { URL_ESCRIBIR_RESENA, URL_VER_RESENAS } from "@/lib/resenas"
import { getResenasHome } from "@/lib/google-resenas"
import { SITE_URL, SITE_NAME } from "@/lib/site"
import s from "./home.module.css"

export const metadata: Metadata = {
  title: "Inmobiliaria en Necochea | Casas, departamentos y terrenos - Liliana Cirigliano",
  description:
    "Inmobiliaria en Necochea: propiedades en venta y alquileres de casas, departamentos, terrenos y lotes. Atención personal de Liliana Cirigliano, martillera y corredora pública.",
  alternates: { canonical: "/" },
}

const categorias = [
  {
    tipo: "Casa",
    eyebrow: "Residenciales",
    label: "Casas",
    imagen: "/filtro-casas-real.jpg",
  },
  {
    tipo: "Departamento",
    eyebrow: "Frente al mar y centro",
    label: "Departamentos",
    imagen: "/filtro-departamentos-real.jpg",
  },
  {
    tipo: "Terreno",
    eyebrow: "Tu próximo proyecto",
    label: "Terrenos",
    imagen: "/filtro-terrenos-real.jpg",
  },
  {
    tipo: "Lote",
    eyebrow: "Entorno natural",
    label: "Lotes",
    imagen: "/filtro-lotes-real.jpg",
  },
]

function toHomeProperty(row: Record<string, unknown>): HomeProperty {
  return {
    id: String(row.id ?? ""),
    titulo: String(row.titulo ?? ""),
    tipo: String(row.tipo ?? "Propiedad"),
    operacion: row.operacion ? String(row.operacion) : undefined,
    precio: Number(row.precio ?? 0),
    moneda: row.moneda ? String(row.moneda) : undefined,
    ubicacion: row.ubicacion ? String(row.ubicacion) : undefined,
    superficie: typeof row.superficie === "number" ? row.superficie : undefined,
    imagen_url: row.imagen_url ? String(row.imagen_url) : undefined,
    created_at: row.created_at ? String(row.created_at) : undefined,
  }
}

export default async function Home() {
  const [destacadasRaw, gruposOperacion, config, resenas, conteoPorTipo, conteoPorOperacion] =
    await Promise.all([
      getPropiedadesDestacadas(),
      getPropiedadesPorOperacion(),
      getConfiguracion(),
      getResenasHome(),
      getConteoPorTipo(),
      getConteoPorOperacion(),
    ])

  const hayDestacadas = Boolean(destacadasRaw?.length)
  const fallbackRaw = hayDestacadas ? [] : (await getPropiedades()).data || []
  const destacadas = (hayDestacadas ? destacadasRaw || [] : fallbackRaw).map((r) =>
    toHomeProperty(r as Record<string, unknown>)
  )

  const porOperacion = {
    Venta: ((gruposOperacion["Venta"] as Record<string, unknown>[] | undefined) || [])
      .slice(0, 12)
      .map(toHomeProperty),
    Alquiler: ((gruposOperacion["Alquiler"] as Record<string, unknown>[] | undefined) || [])
      .slice(0, 12)
      .map(toHomeProperty),
    "Alquiler temporada": (
      (gruposOperacion["Alquiler temporada"] as Record<string, unknown>[] | undefined) || []
    )
      .slice(0, 12)
      .map(toHomeProperty),
  }

  const totalPropiedades = Object.values(conteoPorTipo).reduce((a, b) => a + b, 0)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/fachada-inmobiliaria.jpg`,
    areaServed: "Necochea, Buenos Aires, Argentina",
    address: {
      "@type": "PostalAddress",
      ...(config.direccion ? { streetAddress: config.direccion } : {}),
      addressLocality: "Necochea",
      addressRegion: "Buenos Aires",
      addressCountry: "AR",
    },
    ...(config.telefono ? { telephone: config.telefono } : {}),
    ...(config.email ? { email: config.email } : {}),
  }

  return (
    <main className={s.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* ==========================================================
          1. HERO — MONUMENTAL, CENTRADO Y RESPIRABLE
          ========================================================== */}
      <section className={s.hero} aria-labelledby="home-title">
        <div className={s.heroMedia}>
          <Image
            src="/hero-necochea-gaviotas.png"
            alt="Atardecer dorado sobre la costa y el mar de Necochea con gaviotas"
            fill
            sizes="100vw"
            preload
            className={s.heroImg}
          />
        </div>
        <div className={s.heroScrim} aria-hidden="true" />

        <div className={`${s.container} ${s.heroInner}`}>
          <div className={s.heroHeader}>
            <p className={s.heroKicker}>Necochea, Buenos Aires</p>
            <h1 id="home-title">Inmobiliaria en Necochea.</h1>
            <p className={s.heroLead}>
              Casas, departamentos y terrenos en la costa. Atención personal en cada operación.
            </p>
            <div className={s.heroActions}>
              <Link href="/propiedades" className={s.pillPrimary}>
                Explorar propiedades
              </Link>
              <a href="#consulta" className={s.heroTextLink}>
                Hablar con Liliana <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className={s.heroSearchWrap}>
            <HomeHeroSearch
              conteoPorTipo={conteoPorTipo}
              conteoPorOperacion={conteoPorOperacion}
            />
          </div>
        </div>
      </section>

      {/* ==========================================================
          2. PROPIEDADES — PROTAGONISTAS SOBRE FONDO BLANCO PURO
          ========================================================== */}
      <section className={s.sectionLight} aria-labelledby="featured-title">
        <div className={s.container}>
          <HomeFeatured
            destacadas={destacadas}
            porOperacion={porOperacion}
            totalPropiedades={totalPropiedades}
            hayDestacadas={hayDestacadas}
          />
        </div>
      </section>

      {/* ==========================================================
          3. EXPLORAR POR TIPO — TILES FOTOGRÁFICOS LIMPIOS
          ========================================================== */}
      <section className={s.sectionSoft} aria-labelledby="categories-title">
        <div className={s.container}>
          <AppleReveal>
            <div className={s.sectionHead}>
              <h2 id="categories-title" className={s.twoToneHeading}>
                <strong>Explorar por tipo.</strong>{" "}
                <span>Cuatro formas de vivir la ciudad.</span>
              </h2>
            </div>
          </AppleReveal>

          <div className={s.tileGrid}>
            {categorias.map(({ tipo, eyebrow, label, imagen }, idx) => (
              <AppleReveal key={tipo} delay={idx * 70}>
                <Link
                  href={`/propiedades?tipo=${encodeURIComponent(tipo)}`}
                  className={s.categoryTile}
                >
                  <Image
                    src={imagen}
                    alt={`${label} en Necochea`}
                    fill
                    sizes="(max-width: 760px) 50vw, 25vw"
                    className={s.categoryTileImg}
                  />
                  <div className={s.categoryTileShade} aria-hidden="true" />
                  <div className={s.categoryTileCopy}>
                    <span>{eyebrow}</span>
                    <strong>{label}</strong>
                  </div>
                </Link>
              </AppleReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          4. NECOCHEA TODO EL AÑO — SHOWCASE OSCURO CON ESCALA AL SCROLL
          ========================================================== */}
      <section className={s.sectionDark} aria-labelledby="city-title">
        <div className={s.container}>
          <AppleReveal>
            <div className={s.darkCenterHead}>
              <h2 id="city-title">Necochea todo el año.</h2>
              <p>
                Playas amplias, el Parque Miguel Lillo y barrios pensados para vivir o invertir en
                cada estación.
              </p>
              <Link href="/propiedades" className={s.appleLinkDark}>
                Ver propiedades disponibles <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </AppleReveal>

          <AppleScrollFrame className={s.panoramicFrame}>
            <Image
              src="/hero-necochea-atardecer.jpg"
              alt="Vista aérea de Necochea, su playa y el Parque Miguel Lillo al atardecer"
              fill
              sizes="(max-width: 760px) 100vw, 1220px"
              quality={90}
              className={s.panoramicImg}
            />
          </AppleScrollFrame>
        </div>
      </section>

      {/* ==========================================================
          5. NUESTRA OFICINA — SPLIT LIMPIO SOBRE BLANCO
          ========================================================== */}
      <section className={s.sectionLight} aria-labelledby="office-title">
        <div className={`${s.container} ${s.officeSplit}`}>
          <AppleReveal>
            <div className={s.officeCopy}>
              <h2 id="office-title" className={s.twoToneHeading}>
                <strong>Atención personal.</strong>{" "}
                <span>Una inmobiliaria local, desde 2019.</span>
              </h2>
              <p className={s.officeBody}>
                Liliana Cirigliano, martillera, corredora pública y tasadora matriculada. Conocemos
                cada zona de Necochea y te acompañamos personalmente desde la primera consulta.
              </p>
              <Link href="/nosotros" className={s.appleLink}>
                Conocé nuestra historia <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </AppleReveal>

          <AppleScrollFrame className={s.officeMedia}>
            <Image
              src="/fachada-inmobiliaria.jpg"
              alt="Fachada de Inmobiliaria Liliana Cirigliano en Necochea"
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
              className={s.officeImg}
            />
          </AppleScrollFrame>
        </div>
      </section>

      {/* ==========================================================
          6. RESEÑAS — COLUMNAS MINIMALISTAS SOBRE TONO SUAVE
          ========================================================== */}
      <section className={s.sectionSoft} aria-labelledby="reviews-title">
        <div className={s.container}>
          <AppleReveal>
            <HomeReviews
              resenas={resenas.resenas}
              promedio={resenas.promedio}
              total={resenas.total}
              urlEscribir={URL_ESCRIBIR_RESENA}
              urlVer={URL_VER_RESENAS}
            />
          </AppleReveal>
        </div>
      </section>

      {/* ==========================================================
          7. CONTACTO — CIERRE OSCURO CON PLAYA AÉREA BLUREADA EN HD
          ========================================================== */}
      <section id="consulta" className={s.contactSection} aria-labelledby="contact-title">
        <div className={s.contactBackdrop} aria-hidden="true">
          <Image
            src="/hero-playa-necochea.jpg"
            alt=""
            fill
            sizes="100vw"
            quality={90}
            className={s.contactBackdropImg}
          />
        </div>
        <div className={s.contactScrim} aria-hidden="true" />
        <div className={`${s.container} ${s.contactGrid}`}>
          <AppleReveal>
            <div className={s.contactCopy}>
              <h2 id="contact-title">Hablemos.</h2>
              <p className={s.contactLead}>
                Contanos qué propiedad estás buscando o si querés tasar la tuya. Te respondemos por
                WhatsApp.
              </p>

              <div className={s.contactAdvisor}>
                <div className={s.advisorAvatar}>
                  <Image
                    src="/liliana-hero-cutout.png"
                    alt="Liliana Cirigliano"
                    fill
                    sizes="64px"
                    className={s.advisorAvatarImg}
                  />
                </div>
                <div className={s.advisorMeta}>
                  <strong>Liliana Cirigliano</strong>
                  <span>Atención directa · Martillera matriculada</span>
                </div>
              </div>

              <Link href="/contacto" className={s.appleLinkDark}>
                Ver todos los medios de contacto{" "}
                <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </AppleReveal>

          <div className={s.contactForm}>
            <ConsultaWhatsappForm numeroWhatsapp={config.whatsapp || ""} />
            <p className={s.contactNote}>
              Tu consulta se prepara en WhatsApp para que puedas enviarla directamente.
            </p>
          </div>
        </div>
      </section>

      {/* ==========================================================
          8. FOOTER MINIMALISTA
          ========================================================== */}
      <footer className={s.footer}>
        <div className={`${s.container} ${s.footerTop}`}>
          <div className={s.footerBrand}>
            <BrandHouse className="h-8 w-10 shrink-0 text-[#e07a39]" />
            <span>Liliana Cirigliano</span>
          </div>
          <nav aria-label="Navegación al pie">
            <Link href="/">Inicio</Link>
            <Link href="/propiedades">Propiedades</Link>
            <Link href="/nosotros">Nosotros</Link>
            <Link href="/contacto">Contacto</Link>
            <Link href="/privacidad">Privacidad</Link>
          </nav>
        </div>
        <div className={`${s.container} ${s.footerBottom}`}>
          <p>© {new Date().getFullYear()} Inmobiliaria Liliana Cirigliano · Necochea, Buenos Aires.</p>
          <p>Gestiones inmobiliarias</p>
        </div>
      </footer>
    </main>
  )
}
