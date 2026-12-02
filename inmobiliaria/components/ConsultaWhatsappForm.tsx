"use client"

import { useId, useState } from "react"
import { ArrowRight, MessageCircle } from "lucide-react"
import AsuntoSelect from "./AsuntoSelect"
import s from "./ConsultaWhatsappForm.module.css"

export default function ConsultaWhatsappForm({ numeroWhatsapp }: { numeroWhatsapp: string }) {
  const id = useId()
  const [nombre, setNombre] = useState("")
  const [email, setEmail] = useState("")
  const [asunto, setAsunto] = useState("")
  const [mensaje, setMensaje] = useState("")
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false)
  const numero = numeroWhatsapp.replace(/\D/g, "")
  const texto = `Hola, soy ${nombre.trim()}.${email.trim() ? ` Mi email: ${email.trim()}.` : ""}${asunto ? ` Me interesa: ${asunto}.` : ""} ${mensaje.trim()}`

  return (
    <form
      action={`https://wa.me/${numero}`}
      method="get"
      target="_blank"
      className={s.formRoot}
    >
      <input type="hidden" name="text" value={texto} />
      <div className={s.shell} data-open={Boolean(asunto)}>
        <div className={s.start}>
          <AsuntoSelect id={`${id}-asunto`} value={asunto} onChange={setAsunto} />
        </div>

        <p className="sr-only" role="status">
          {asunto ? "Ahora podés completar tu nombre, email y mensaje." : ""}
        </p>

        <div
          className={s.reveal}
          data-open={Boolean(asunto)}
          inert={!asunto}
          aria-hidden={!asunto}
        >
          <div className={s.revealInner}>
            <fieldset disabled={!asunto} className={s.fields}>
              <legend className="sr-only">Tus datos y consulta</legend>

              <div className={s.field}>
                <label htmlFor={`${id}-nombre`}>Tu nombre</label>
                <input
                  id={`${id}-nombre`}
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className={s.input}
                  placeholder="¿Cómo te llamás?"
                />
              </div>

              <div className={s.field}>
                <label htmlFor={`${id}-email`}>
                  Tu email <span>(opcional)</span>
                </label>
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={s.input}
                  placeholder="nombre@ejemplo.com"
                />
              </div>

              <div className={s.field}>
                <label htmlFor={`${id}-mensaje`}>Contame un poco más</label>
                <textarea
                  id={`${id}-mensaje`}
                  required
                  maxLength={2000}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  className={s.input}
                  rows={3}
                  placeholder="Escribí tu consulta…"
                />
              </div>

              <div className={s.privacyConsent}>
                <input
                  id={`${id}-privacidad`}
                  type="checkbox"
                  required
                  checked={aceptaPrivacidad}
                  onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                />
                <label htmlFor={`${id}-privacidad`}>
                  Acepto la{" "}
                  <a href="/privacidad" target="_blank" rel="noopener noreferrer">
                    Política de Privacidad
                  </a>
                </label>
              </div>

              <button
                type="submit"
                disabled={!numero || !asunto || !aceptaPrivacidad}
                className={s.submit}
              >
                <MessageCircle size={17} strokeWidth={2} aria-hidden="true" />
                <span>Continuar en WhatsApp</span>
                <ArrowRight size={15} strokeWidth={2} className={s.submitArrow} aria-hidden="true" />
              </button>
            </fieldset>
          </div>
        </div>
      </div>

      {!numero && (
        <p role="status" className={s.unavailable}>
          WhatsApp no está disponible por el momento. Consultá nuestros{" "}
          <a href="/contacto">datos de contacto</a>.
        </p>
      )}
    </form>
  )
}
