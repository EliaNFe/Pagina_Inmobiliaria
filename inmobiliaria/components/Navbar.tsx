"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Building2, Users, MessageCircle, ArrowRight } from "lucide-react"
import BrandHouse from "@/components/BrandHouse"

const links = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/propiedades", label: "Propiedades", icon: Building2 },
  { href: "/nosotros", label: "Nosotros", icon: Users },
  { href: "/contacto", label: "Contacto", icon: MessageCircle },
]

export default function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // El panel de admin tiene su propia navegación interna;
  // el navbar público no debe superponerse ahí.
  if (pathname?.startsWith("/admin")) return null

  const isHome = pathname === "/"

  // Si ya estamos en Home, hacemos scroll suave en vez de saltar de golpe.
  // Si venimos de otra página, dejamos que el Link navegue normal (el ancla igual funciona).
  const handleConsultaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isHome) {
      e.preventDefault()
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      document.getElementById("consulta")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
    }
  }

  const desktopHeaderStyle = {
    backgroundColor: scrolled || !isHome ? "rgba(18, 18, 20, 0.92)" : "rgba(18, 18, 20, 0.52)",
    borderBottom: scrolled || !isHome ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(255, 255, 255, 0.06)",
    backdropFilter: "saturate(180%) blur(20px)",
    WebkitBackdropFilter: "saturate(180%) blur(20px)",
  }

  return (
    <>
      {/* Navbar de escritorio con transición suave entre hero y scroll */}
      <header
        className="hidden md:block fixed top-0 inset-x-0 z-50 transition-all duration-300"
        style={desktopHeaderStyle}
      >
        <div className="mx-auto grid h-[78px] w-[90%] max-w-[1480px] grid-cols-[1fr_auto_1fr] items-center gap-8">

          {/* Logo */}
          <Link href="/" className="group flex items-center gap-3 leading-none justify-self-start" style={{ textDecoration: "none" }}>
            <BrandHouse className="h-9 w-[48px] shrink-0 text-[#e79754] transition-transform duration-300 group-hover:scale-105" />
            <span className="flex flex-col">
            <span className="text-[9px] tracking-[0.3em] text-[#e79754] font-medium uppercase">
              Inmobiliaria
            </span>
            <span className="font-display text-[22px] font-medium text-white/95 mt-1 tracking-[-0.02em]">
              Liliana Cirigliano
            </span>
            </span>
          </Link>

          {/* Links — minimalistas, con línea inferior animada */}
          <nav aria-label="Navegación principal" className="flex items-center justify-center gap-12">
            {links.map((link) => {
              const active = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="group relative py-3 text-[13px] font-normal tracking-[0.01em] transition-colors"
                  style={{
                    textDecoration: "none",
                    color: active ? "#f2ad6f" : "rgba(255,248,240,0.86)",
                  }}
                >
                  {link.label}
                  <span
                    className="absolute -bottom-0.5 left-0 h-px bg-[#e79754] transition-all duration-300"
                    style={{ width: active ? "100%" : "0%" }}
                  />
                  <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#F2B27A] transition-all duration-300 group-hover:w-full" />
                </Link>
              )
            })}
          </nav>

          {/* CTA — lleva a la sección de consulta con scroll suave */}
          <Link
            href="/#consulta"
            onClick={handleConsultaClick}
            className="group inline-flex h-[46px] shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#e79754]/[0.07] px-[20px] text-[13px] font-medium tracking-[0.01em] text-[#f4b174] transition-all duration-300 hover:bg-[#bd521d] hover:text-white justify-self-end"
            style={{
              textDecoration: "none",
              border: "1px solid rgba(231,151,84,0.58)",
            }}
          >
            <span className="inline-flex h-[18px] w-[18px] items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
                <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.1-4A8.2 8.2 0 1 1 20.2 11.7Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M8.2 7.8c.2-.4.4-.5.7-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4-.1.6.6 1 1.4 1.8 2.5 2.4.2.1.4.1.6-.1l.8-.8c.2-.2.4-.3.7-.2l1.7.8c.3.1.4.3.4.5 0 .6-.3 1.2-.7 1.6-.4.4-1 .5-1.6.5-1-.1-2.3-.7-3.5-1.9-1.2-1.2-1.8-2.5-1.9-3.5-.1-.6.1-1.2.5-1.7Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>Hablar con Liliana</span>
            <ArrowRight
              size={15}
              strokeWidth={1.6}
              className="ml-0.5 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </header>

      {/* Espaciador para que el contenido no quede debajo de la barra fija */}
      <div className="hidden md:block h-[78px]" />

      <header className="flex md:hidden items-center justify-between gap-4 bg-[#111111] px-5 py-3.5 text-[#f5f5f7] border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5" style={{ textDecoration: "none" }}>
          <BrandHouse className="h-7 w-9 shrink-0 text-[#e07a39]" />
          <span className="flex flex-col">
            <span className="text-[8.5px] uppercase tracking-[.22em] text-[#a1a1a6]">Inmobiliaria</span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-white leading-tight">Liliana Cirigliano</span>
          </span>
        </Link>
        <Link
          href="/#consulta"
          onClick={handleConsultaClick}
          className="inline-flex items-center justify-center rounded-full bg-[#c2540a] px-3.5 py-1.5 text-[12px] font-semibold text-white"
          style={{ textDecoration: "none" }}
        >
          Hablemos
        </Link>
      </header>

      {/* NAV MOBILE — tab bar inferior minimalista */}
      <nav
        aria-label="Navegación móvil"
        className="flex md:hidden fixed bottom-0 inset-x-0 z-50 justify-between px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2"
        style={{
          background: "rgba(17, 17, 17, 0.94)",
          backdropFilter: "saturate(180%) blur(20px)",
          WebkitBackdropFilter: "saturate(180%) blur(20px)",
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {links.map((link) => {
          const Icon = link.icon
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center gap-1 py-1.5 px-3 flex-1"
              style={{ textDecoration: "none" }}
            >
              <span
                className="absolute top-0 h-[2px] rounded-full transition-all duration-300"
                style={{
                  width: active ? "24px" : "0px",
                  background: "#f08d49",
                }}
              />
              <Icon size={19} strokeWidth={1.8} color={active ? "#f08d49" : "rgba(255,255,255,0.5)"} />
              <span
                className="text-[10px] font-semibold tracking-wide"
                style={{ color: active ? "#f5f5f7" : "rgba(255,255,255,0.5)" }}
              >
                {link.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
