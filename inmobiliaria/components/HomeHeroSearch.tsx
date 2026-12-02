"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Search } from "lucide-react"
import s from "@/app/home.module.css"

type OperacionKey = "todas" | "venta" | "alquiler" | "alquiler-temporada"

const OPERACIONES: { key: OperacionKey; label: string; dbKey?: string }[] = [
  { key: "todas", label: "Todas las operaciones" },
  { key: "venta", label: "En venta", dbKey: "Venta" },
  { key: "alquiler", label: "Alquiler anual", dbKey: "Alquiler" },
  { key: "alquiler-temporada", label: "Temporada", dbKey: "Alquiler temporada" },
]

const TIPOS = [
  { value: "", label: "Cualquier propiedad" },
  { value: "Casa", label: "Casas" },
  { value: "Departamento", label: "Departamentos" },
  { value: "Terreno", label: "Terrenos" },
  { value: "Lote", label: "Lotes" },
]

export default function HomeHeroSearch({
  conteoPorTipo,
  conteoPorOperacion,
}: {
  conteoPorTipo: Record<string, number>
  conteoPorOperacion: Record<string, number>
}) {
  const router = useRouter()
  const [operacion, setOperacion] = useState<OperacionKey>("todas")
  const [tipo, setTipo] = useState<string>("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (tipo) params.set("tipo", tipo)
    const query = params.size ? `?${params.toString()}` : ""
    const hash = operacion !== "todas" ? `#${operacion}` : ""
    router.push(`/propiedades${query}${hash}`)
  }

  return (
    <form onSubmit={handleSubmit} className={s.searchBar} aria-label="Buscar propiedades">
      <div className={s.searchField}>
        <label htmlFor="hero-op" className="sr-only">
          Operación
        </label>
        <select
          id="hero-op"
          value={operacion}
          onChange={(e) => setOperacion(e.target.value as OperacionKey)}
          className={s.searchSelect}
        >
          {OPERACIONES.map((op) => {
            if (op.dbKey && !conteoPorOperacion[op.dbKey]) return null
            return (
              <option key={op.key} value={op.key}>
                {op.label}
              </option>
            )
          })}
        </select>
        <ChevronDown size={14} strokeWidth={2} className={s.searchChevron} aria-hidden="true" />
      </div>

      <span className={s.searchSep} aria-hidden="true" />

      <div className={s.searchField}>
        <label htmlFor="hero-tipo" className="sr-only">
          Tipo de propiedad
        </label>
        <select
          id="hero-tipo"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          className={s.searchSelect}
        >
          {TIPOS.map((item) => {
            if (item.value && !conteoPorTipo[item.value]) return null
            return (
              <option key={item.value || "all"} value={item.value}>
                {item.label}
              </option>
            )
          })}
        </select>
        <ChevronDown size={14} strokeWidth={2} className={s.searchChevron} aria-hidden="true" />
      </div>

      <button type="submit" className={s.searchSubmit}>
        <Search size={15} strokeWidth={2.1} aria-hidden="true" />
        <span>Buscar</span>
      </button>
    </form>
  )
}
