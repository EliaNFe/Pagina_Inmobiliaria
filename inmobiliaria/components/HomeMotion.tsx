"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Aparición suave al estilo Apple: desplazamiento limpio y desaceleración larga.
 */
export function AppleReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (mq.matches) {
      const id = window.requestAnimationFrame(() => {
        setReduced(true)
        setVisible(true)
      })
      return () => window.cancelAnimationFrame(id)
    }

    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 140px 0px" }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={className}
      style={
        reduced
          ? undefined
          : {
              opacity: visible ? 1 : 0,
              transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 18px, 0)",
              transition: `opacity 560ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 560ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
              willChange: visible ? "auto" : "opacity, transform",
            }
      }
    >
      {children}
    </div>
  )
}

/**
 * Marco multimedia con escala sutil vinculada al scroll (efecto showcase de Apple).
 */
export function AppleScrollFrame({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (mq.matches) return

    let raf = 0
    const update = () => {
      const el = ref.current
      if (el) {
        const rect = el.getBoundingClientRect()
        const vh = window.innerHeight
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.72)))
        const scale = 0.94 + progress * 0.06
        const radius = Math.round(32 - progress * 8)
        el.style.transform = `scale(${scale.toFixed(4)})`
        el.style.borderRadius = `${radius}px`
      }
      raf = 0
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  )
}
