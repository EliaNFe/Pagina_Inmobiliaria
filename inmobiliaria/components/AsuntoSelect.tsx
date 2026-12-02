"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown } from "lucide-react"
import s from "./AsuntoSelect.module.css"

const opciones = [
  "",
  "Comprar una propiedad",
  "Alquilar una propiedad",
  "Vender mi propiedad",
  "Una tasación",
  "Otra consulta",
]

export default function AsuntoSelect({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const options = useRef<(HTMLButtonElement | null)[]>([])
  const search = useRef({ text: "", time: 0 })

  const toggleMenu = (nextOpen: boolean) => {
    if (nextOpen && trigger.current) {
      const rect = trigger.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      setOpenUp(spaceBelow < 275 && rect.top > spaceBelow)
    }
    setOpen(nextOpen)
  }

  useEffect(() => {
    if (!open) return
    options.current[Math.max(0, opciones.indexOf(value))]?.focus()
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", dismiss)
    return () => document.removeEventListener("pointerdown", dismiss)
  }, [open, value])

  return (
    <div
      ref={root}
      className={s.root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        ref={trigger}
        id={id}
        type="button"
        className={`${s.trigger} ${value ? s.triggerSelected : ""}`}
        aria-label={`¿Qué estás buscando?: ${value || "Sin seleccionar"}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-opciones` : undefined}
        onClick={() => toggleMenu(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault()
            toggleMenu(true)
          }
        }}
      >
        <span>{value || "¿Qué estás buscando?"}</span>
        <ChevronDown size={17} strokeWidth={2} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={`${id}-opciones`}
          role="listbox"
          aria-label="Asunto de la consulta"
          className={`${s.menu} ${openUp ? s.menuUp : ""}`}
        >
          {opciones.map((option, index) => (
            <button
              key={option}
              ref={(node) => {
                options.current[index] = node
              }}
              type="button"
              role="option"
              aria-selected={value === option}
              tabIndex={-1}
              className={s.option}
              onClick={() => {
                onChange(option)
                setOpen(false)
                trigger.current?.focus()
              }}
              onKeyDown={(event) => {
                let next = index
                if (event.key === "ArrowDown") next = (index + 1) % opciones.length
                else if (event.key === "ArrowUp")
                  next = (index - 1 + opciones.length) % opciones.length
                else if (event.key === "Home") next = 0
                else if (event.key === "End") next = opciones.length - 1
                else if (
                  event.key.length === 1 &&
                  event.key !== " " &&
                  !event.ctrlKey &&
                  !event.metaKey &&
                  !event.altKey
                ) {
                  const now = Date.now()
                  search.current = {
                    text:
                      (now - search.current.time < 600 ? search.current.text : "") +
                      event.key.toLocaleLowerCase(),
                    time: now,
                  }
                  const match = opciones.findIndex((label) =>
                    label.toLocaleLowerCase().startsWith(search.current.text)
                  )
                  if (match >= 0) next = match
                } else return
                event.preventDefault()
                options.current[next]?.focus()
              }}
            >
              <span>{option || "Sin seleccionar"}</span>
              {value === option && <Check size={16} strokeWidth={2.2} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
