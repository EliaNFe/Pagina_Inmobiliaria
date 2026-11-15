import { createServerClient } from "@supabase/ssr"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"

const VENTANA_MINUTOS = 5
const MAX_INTENTOS = 5

function getAdminClient(): SupabaseClient | null {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!serviceRoleKey || !supabaseUrl) {
    return null
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    return forwarded.split(",")[0].trim()
  }
  const realIp = request.headers.get("x-real-ip")
  if (realIp) {
    return realIp.trim()
  }
  return "unknown"
}

async function estaBloqueado(adminSb: SupabaseClient | null, ip: string): Promise<boolean> {
  if (!adminSb || ip === "unknown") return false

  const ahora = new Date()
  const { data: registro } = await adminSb
    .from("login_intentos")
    .select("intentos, primer_intento")
    .eq("ip", ip)
    .maybeSingle()

  if (!registro) return false

  const minutosPasados = (ahora.getTime() - new Date(registro.primer_intento).getTime()) / 60000

  if (minutosPasados > VENTANA_MINUTOS) {
    await adminSb.from("login_intentos").delete().eq("ip", ip)
    return false
  }

  return registro.intentos >= MAX_INTENTOS
}

async function registrarIntentoFallido(adminSb: SupabaseClient | null, ip: string) {
  if (!adminSb || ip === "unknown") return

  const ahora = new Date()
  const { data: registro } = await adminSb
    .from("login_intentos")
    .select("intentos, primer_intento")
    .eq("ip", ip)
    .maybeSingle()

  if (!registro) {
    await adminSb.from("login_intentos").insert({
      ip,
      intentos: 1,
      primer_intento: ahora.toISOString(),
    })
    return
  }

  const minutosPasados = (ahora.getTime() - new Date(registro.primer_intento).getTime()) / 60000

  if (minutosPasados > VENTANA_MINUTOS) {
    await adminSb
      .from("login_intentos")
      .update({ intentos: 1, primer_intento: ahora.toISOString() })
      .eq("ip", ip)
  } else {
    await adminSb
      .from("login_intentos")
      .update({ intentos: registro.intentos + 1 })
      .eq("ip", ip)
  }
}

async function limpiarIntentos(adminSb: SupabaseClient | null, ip: string) {
  if (!adminSb || ip === "unknown") return
  await adminSb.from("login_intentos").delete().eq("ip", ip)
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const adminSb = getAdminClient()

  // 1. Verificamos si la IP está actualmente bloqueada
  const bloqueado = await estaBloqueado(adminSb, ip)
  if (bloqueado) {
    return NextResponse.json(
      { error: "Demasiados intentos. Esperá 5 minutos e intentá de nuevo." },
      { status: 429 }
    )
  }

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  const { email, password } = await request.json()

  // 2. Intentamos autenticar con Supabase
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.session) {
    // Si falló el ingreso, sumamos un intento fallido
    await registrarIntentoFallido(adminSb, ip)
    return NextResponse.json({ error: "Email o contraseña incorrectos" }, { status: 401 })
  }

  // 3. Si el login fue exitoso, limpiamos cualquier intento fallido previo
  await limpiarIntentos(adminSb, ip)

  return NextResponse.json({ success: true })
}
