import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Camera, ChevronRight, Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react"
import { getConfiguracion } from "@/lib/supabase"
import ConsultaWhatsappForm from "@/components/ConsultaWhatsappForm"
import BrandHouse from "@/components/BrandHouse"
import s from "./contacto.module.css"

export const metadata: Metadata = {
  title: "Contacto | Liliana Cirigliano",
  description:
    "Hablemos de tu próximo lugar en Necochea. Contactá a Liliana Cirigliano o acercate a nuestra oficina.",
}

function linkInstagram(valor?: string) {
  const limpio = valor?.trim()
  if (!limpio) return null
  if (/^https?:\/\//i.test(limpio)) return limpio
  return `https://instagram.com/${limpio.replace(/^@/, "")}`
}

export default async function Contacto() {
  const config = await getConfiguracion()
  const numero = config.whatsapp?.replace(/\D/g, "")
  const whatsapp = numero ? `https://wa.me/${numero}` : null
  const instagram = linkInstagram(config.instagram)
  const direccion = config.direccion || "Necochea, Buenos Aires"
  const consultaMapa = encodeURIComponent(direccion)

  const medios = [
    ...(whatsapp
      ? [
          {
            title: "WhatsApp",
            detail: "Respuesta directa y personalizada",
            href: whatsapp,
            icon: MessageCircle,
            external: true,
          },
        ]
      : []),
    ...(config.telefono
      ? [
          {
            title: "Teléfono",
            detail: config.telefono,
            href: `tel:${config.telefono}`,
            icon: Phone,
            external: false,
          },
        ]
      : []),
    ...(config.email
      ? [
          {
            title: "Correo electrónico",
            detail: config.email,
            href: `mailto:${config.email}`,
            icon: Mail,
            external: false,
          },
        ]
      : []),
    ...(instagram
      ? [
          {
            title: "Instagram",
            detail: "Novedades y propiedades recientes",
            href: instagram,
            icon: Camera,
            external: true,
          },
        ]
      : []),
  ]

  return (
    <main className={s.contacto}>
      {/* ==========================================================
          1. ENCABEZADO LIMPIO
          ========================================================== */}
      <section className={s.hero} aria-labelledby="contacto-title">
        <div className={s.container}>
          <p className={s.eyebrow}>Contacto</p>
          <h1 id="contacto-title" className={s.twoToneHeading}>
            <strong>Hablemos.</strong>{" "}
            <span>Contanos qué estás buscando en Necochea.</span>
          </h1>

          <div className={s.heroMetaRow}>
            <div className={s.advisor}>
              <div className={s.advisorAvatar}>
                <Image
                  src="/liliana-hero-cutout.png"
                  alt="Liliana Cirigliano"
                  fill
                  sizes="56px"
                  className={s.advisorAvatarImg}
                />
              </div>
              <div>
                <strong>Liliana Cirigliano</strong>
                <span>Martillera, corredora pública y tasadora matriculada</span>
              </div>
            </div>

            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className={s.pillPrimary}
              >
                <MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
                Escribir por WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ==========================================================
          2. MEDIOS DE CONTACTO
          ========================================================== */}
      <section id="medios" className={s.sectionSoft} aria-labelledby="medios-title">
        <div className={s.container}>
          <h2 id="medios-title" className={s.sectionTitle}>
            <strong>Canales directos.</strong>{" "}
            <span>Elegí el medio que te quede más cómodo.</span>
          </h2>

          {medios.length > 0 ? (
            <div className={s.channelGrid}>
              {medios.map(({ title, detail, href, icon: Icon, external }) => (
                <a
                  key={title}
                  href={href}
                  className={s.channel}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                >
                  <span className={s.channelIcon} aria-hidden="true">
                    <Icon size={20} strokeWidth={1.7} />
                  </span>
                  <span className={s.channelCopy}>
                    <strong>{title}</strong>
                    <small>{detail}</small>
                  </span>
                  <ArrowUpRight size={18} strokeWidth={1.8} className={s.channelArrow} aria-hidden="true" />
                </a>
              ))}
            </div>
          ) : (
            <p className={s.empty}>
              Podés acercarte directamente a nuestra oficina en Necochea.
            </p>
          )}
        </div>
      </section>

      {/* ==========================================================
          3. NUESTRA OFICINA Y MAPA
          ========================================================== */}
      <section id="visitanos" className={s.sectionLight} aria-labelledby="visita-title">
        <div className={`${s.container} ${s.visitGrid}`}>
          <div className={s.visitCopy}>
            <h2 id="visita-title" className={s.sectionTitle}>
              <strong>Nuestra oficina.</strong>{" "}
              <span>Nos vemos en Necochea.</span>
            </h2>
            <p className={s.visitIntro}>
              A veces una charla en persona es el mejor comienzo. Acercate y conversemos sobre tu
              próxima propiedad o tasación.
            </p>

            <dl className={s.visitList}>
              <div>
                <dt>
                  <MapPin size={16} strokeWidth={1.8} aria-hidden="true" />
                  Dirección
                </dt>
                <dd>{direccion}</dd>
              </div>
              {config.horario && (
                <div>
                  <dt>
                    <Clock3 size={16} strokeWidth={1.8} aria-hidden="true" />
                    Horario
                  </dt>
                  <dd>{config.horario}</dd>
                </div>
              )}
            </dl>

            <a
              className={s.appleLink}
              href={`https://www.google.com/maps/search/?api=1&query=${consultaMapa}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Cómo llegar en Google Maps <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>

          <div className={s.mapFrame}>
            <iframe
              className={s.map}
              src={`https://www.google.com/maps?q=${consultaMapa}&output=embed`}
              width="100%"
              height="440"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación de la inmobiliaria Liliana Cirigliano"
            />
          </div>
        </div>
      </section>

      {/* ==========================================================
          4. CONSULTA RÁPIDA POR WHATSAPP (MISMO CIERRE QUE EL HOME)
          ========================================================== */}
      <section className={s.whatsappBand} aria-labelledby="consulta-contacto-title">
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

        <div className={`${s.container} ${s.bandGrid}`}>
          <div className={s.bandCopy}>
            <h2 id="consulta-contacto-title">Enviá tu consulta ahora.</h2>
            <p>
              Elegí el motivo de tu mensaje y se prepara automáticamente en WhatsApp para que
              hables directo con Liliana.
            </p>
          </div>
          <div className={s.bandForm}>
            <ConsultaWhatsappForm numeroWhatsapp={config.whatsapp || ""} />
          </div>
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
          <p>Gestiones inmobiliarias</p>
        </div>
      </footer>
    </main>
  )
}
