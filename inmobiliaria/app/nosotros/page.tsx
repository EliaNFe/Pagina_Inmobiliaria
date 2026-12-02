import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ChevronRight, ExternalLink, MapPin } from "lucide-react"
import { AppleReveal, AppleScrollFrame } from "@/components/HomeMotion"
import BrandHouse from "@/components/BrandHouse"
import s from "./nosotros.module.css"

export const metadata: Metadata = {
  title: "Nosotros | Inmobiliaria en Necochea - Liliana Cirigliano",
  description:
    "Conocé a Liliana Cirigliano, martillera, corredora pública y tasadora matriculada. Desde 2019 acompañando a quienes compran, venden y alquilan en Necochea.",
  alternates: { canonical: "/nosotros" },
}

const MATRICULA_URL = "https://martillerosnecochea.com.ar/colegiados/cirigliano-liliana-noemi/"

const pasos = [
  {
    num: "01",
    titulo: "Asesoramiento inicial",
    desc: "Escuchamos qué estás buscando comprar, vender o alquilar para entender tus prioridades y presupuesto real desde el primer día.",
  },
  {
    num: "02",
    titulo: "Búsqueda y gestión",
    desc: "Seleccionamos propiedades o compradores adecuados. Filtramos las opciones para que no pierdas tiempo en visitas innecesarias.",
  },
  {
    num: "03",
    titulo: "Cierre de operación",
    desc: "Nos ocupamos de la documentación, escribanía y coordinación. Un proceso prolijo y sin sorpresas de último momento.",
  },
]

export default function Nosotros() {
  return (
    <main className={s.nosotros}>
      {/* ==========================================================
          1. HERO — LIMPIO, CERCANO Y COHERENTE CON EL HOME
          ========================================================== */}
      <section className={s.hero} aria-labelledby="nosotros-title">
        <div className={`${s.container} ${s.heroGrid}`}>
          <AppleReveal>
            <div className={s.heroCopy}>
              <p className={s.eyebrow}>Liliana Cirigliano · Desde 2019</p>
              <h1 id="nosotros-title" className={s.twoToneHeading}>
                <strong>Cada historia merece un lugar.</strong>{" "}
                <span>La tuya, también.</span>
              </h1>
              <p className={s.heroIntro}>
                Soy Liliana. Te acompaño a encontrar tu lugar en Necochea con la cercanía de
                conocernos y la tranquilidad de sentirte bien asesorado.
              </p>

              <div className={s.advisor}>
                <div className={s.advisorAvatar}>
                  <Image
                    src="/liliana-hero-cutout.png"
                    alt="Liliana Cirigliano"
                    fill
                    sizes="58px"
                    className={s.advisorAvatarImg}
                  />
                </div>
                <div>
                  <strong>Liliana Cirigliano</strong>
                  <span>Martillera, corredora pública y tasadora matriculada</span>
                </div>
              </div>

              <div className={s.heroActions}>
                <Link href="/contacto" className={s.pillPrimary}>
                  Conversemos
                </Link>
                <a
                  href={MATRICULA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.appleLink}
                >
                  Ver matrícula oficial <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </AppleReveal>

          <figure className={s.heroFigure}>
            <AppleScrollFrame className={s.heroPhoto}>
              <Image
                src="/fachada-nosotros.jpg"
                alt="Fachada de nuestra oficina de Liliana Cirigliano en Necochea"
                fill
                sizes="(max-width: 760px) 94vw, 48vw"
                preload
                className={s.heroPhotoImg}
              />
            </AppleScrollFrame>
            <figcaption className={s.heroCaption}>
              <MapPin size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>Nuestra oficina en Necochea, Buenos Aires</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ==========================================================
          2. HISTORIA Y FILOSOFÍA DE TRABAJO
          ========================================================== */}
      <section className={s.sectionSoft} aria-labelledby="historia-title">
        <div className={`${s.container} ${s.historiaGrid}`}>
          <AppleReveal>
            <div className={s.brandPanel}>
              <div className={s.logoStage}>
                <Image
                  src="/liliana-nosotros.png"
                  alt="Inmobiliaria Liliana Cirigliano — Gestiones Inmobiliarias"
                  width={340}
                  height={255}
                  className={s.logoImg}
                />
              </div>
              <div className={s.brandPanelFoot}>
                <span>Colegio de Martilleros y Corredores Públicos</span>
                <a
                  href={MATRICULA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.appleLinkSmall}
                >
                  Consultar matrícula <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </AppleReveal>

          <AppleReveal delay={80}>
            <div className={s.historiaCopy}>
              <p className={s.eyebrow}>Atención personalizada</p>
              <h2 id="historia-title" className={s.sectionTitle}>
                <strong>Conocemos el mercado.</strong>{" "}
                <span>Entendemos lo que buscás.</span>
              </h2>
              <p>
                El rubro inmobiliario requiere mucho más que simplemente mostrar propiedades; se
                trata de escuchar y entender la necesidad real de cada persona que entra a la
                oficina. Ese es el enfoque principal de nuestra inmobiliaria: un trato directo,
                realista y sin vueltas.
              </p>
              <p>
                Ya sea para tasaciones, ventas o alquileres, nos enfocamos en que el proceso sea
                dinámico y ordenado. Sabemos que el papeleo y los trámites pueden ser estresantes,
                por lo que nos ocupamos de filtrar el ruido y dejar las condiciones claras desde el
                primer momento.
              </p>
              <p>
                Trabajar de forma personalizada nos permite estar encima de cada detalle de la
                operación. Acá hablás siempre con la misma persona, asegurando respuestas concretas
                y priorizando la tranquilidad de tu inversión.
              </p>
              <Link href="/contacto" className={s.appleLink}>
                Hablar con Liliana <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </AppleReveal>
        </div>
      </section>

      {/* ==========================================================
          3. CÓMO TRABAJAMOS — 3 COLUMNAS EDITORIALES LIMPIAS
          ========================================================== */}
      <section className={s.sectionLight} aria-labelledby="trabajo-title">
        <div className={s.container}>
          <AppleReveal>
            <div className={s.trabajoHead}>
              <p className={s.eyebrow}>Cómo trabajamos</p>
              <h2 id="trabajo-title" className={s.sectionTitle}>
                <strong>Un proceso claro.</strong>{" "}
                <span>Sin vueltas, de principio a fin.</span>
              </h2>
            </div>
          </AppleReveal>

          <div className={s.steps}>
            {pasos.map((item, idx) => (
              <AppleReveal key={item.num} delay={idx * 75}>
                <div className={s.step}>
                  <span className={s.stepNum}>{item.num}</span>
                  <h3>{item.titulo}</h3>
                  <p>{item.desc}</p>
                </div>
              </AppleReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          4. CIERRE OSCURO CON PLAYA AÉREA HD BLUREADA
          ========================================================== */}
      <section className={s.closingBand} aria-labelledby="closing-title">
        <div className={s.bandBackdrop} aria-hidden="true">
          <Image
            src="/hero-playa-necochea.jpg"
            alt=""
            fill
            sizes="100vw"
            quality={90}
            className={s.bandBackdropImg}
          />
        </div>
        <div className={s.bandScrim} aria-hidden="true" />

        <div className={`${s.container} ${s.closingInner}`}>
          <AppleReveal>
            <div className={s.closingContent}>
              <h2 id="closing-title">De persona a persona.</h2>
              <p>
                Hablás siempre con la misma persona, priorizando la claridad y la tranquilidad de
                tu próxima operación en Necochea.
              </p>
              <div className={s.closingActions}>
                <Link href="/propiedades" className={s.pillPrimary}>
                  Explorar propiedades
                </Link>
                <Link href="/contacto" className={s.appleLinkDark}>
                  Ir a contacto <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </AppleReveal>
        </div>
      </section>

      {/* ==========================================================
          5. FOOTER UNIFICADO
          ========================================================== */}
      <footer className={s.footer}>
        <div className={`${s.container} ${s.footerTop}`}>
          <Link href="/" className={s.footerBrand}>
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
        <div className={`${s.container} ${s.footerBottom}`}>
          <p>
            © {new Date().getFullYear()} Inmobiliaria Liliana Cirigliano · Necochea, Buenos Aires.
          </p>
          <p className={s.matricInline}>
            Martillera y corredora pública matriculada ·{" "}
            <a href={MATRICULA_URL} target="_blank" rel="noopener noreferrer">
              Ver matrícula
            </a>
          </p>
        </div>
      </footer>
    </main>
  )
}
