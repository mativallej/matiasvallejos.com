import { createHash, randomUUID } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"
import { NOTE_MAX, SIGN_MAX, TINTS, isEmail, xUser } from "@/lib/board"

/**
 * El tablero de la home. Supabase se habla sólo desde acá: la clave no llega al navegador
 * y la tabla está cerrada, se entra por las funciones de
 * `supabase/migrations/`. El correo de quien firma entra y no vuelve a salir.
 */
async function rpc(name: string, args: object = {}) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) throw new Error("Faltan SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY")
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.message ?? `Supabase ${res.status}`)
  return body
}

const fail = (error: unknown) => {
  const why = error instanceof Error ? error.message : ""
  if (why === "one_each") return NextResponse.json({ error: "one" }, { status: 409 })
  if (why === "slow_down") return NextResponse.json({ error: "slow" }, { status: 429 })
  console.error("[notes]", error)
  return NextResponse.json({ error: "down" }, { status: 503 })
}
const bad = () => NextResponse.json({ error: "bad" }, { status: 400 })

const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "")
const isPlace = (v: unknown): v is number => typeof v === "number" && v >= 0 && v <= 1
const isKey = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v)

/** Quién escribe, sin guardar quién es: la IP mezclada con el día, que mañana ya es otra. */
function who(req: NextRequest) {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"
  const day = new Date().toISOString().slice(0, 10)
  return createHash("sha256").update(`${ip}|${day}|${process.env.SUPABASE_PUBLISHABLE_KEY}`).digest("hex").slice(0, 24)
}

/** Una nota por dispositivo: la cookie lo recuerda y a la base va sólo su hash. */
const DEVICE = "tablero"
const YEAR = 60 * 60 * 24 * 365

export async function GET() {
  try {
    return NextResponse.json(await rpc("board_list"), {
      // Con mucha gente mirando a la vez, la base recibe una sola consulta cada 3 segundos.
      headers: { "Cache-Control": "public, max-age=0, s-maxage=3" },
    })
  } catch (error) {
    return fail(error)
  }
}

export async function POST(req: NextRequest) {
  const { x, y, tint, ...rest } = (await req.json().catch(() => null)) ?? {}
  const [text, sign, email, x_user] = [clean(rest.text), clean(rest.sign), clean(rest.email), xUser(clean(rest.x_user))]
  if (!text || text.length > NOTE_MAX || !sign || sign.length > SIGN_MAX || !isEmail(email) || !x_user) return bad()
  if (!isPlace(x) || !isPlace(y) || !Number.isInteger(tint) || tint < 0 || tint >= TINTS) return bad()
  const saved = req.cookies.get(DEVICE)?.value
  const device = isKey(saved) ? saved : randomUUID()
  try {
    const [row] = await rpc("board_add", {
      p_text: text, p_sign: sign, p_email: email, p_x_user: x_user, p_x: x, p_y: y, p_tint: tint, p_who: who(req),
      p_device: createHash("sha256").update(device).digest("hex"),
    })
    const res = NextResponse.json(row, { status: 201 })
    res.cookies.set(DEVICE, device, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/notes", maxAge: YEAR })
    return res
  } catch (error) {
    return fail(error)
  }
}

export async function PATCH(req: NextRequest) {
  const { id, key, x, y } = (await req.json().catch(() => null)) ?? {}
  if (!Number.isInteger(id) || !isKey(key) || !isPlace(x) || !isPlace(y)) return bad()
  try {
    const moved = await rpc("board_move", { p_id: id, p_key: key, p_x: x, p_y: y })
    return NextResponse.json({ ok: moved }, { status: moved ? 200 : 404 })
  } catch (error) {
    return fail(error)
  }
}

export async function DELETE(req: NextRequest) {
  const { id, key } = (await req.json().catch(() => null)) ?? {}
  if (!Number.isInteger(id) || !isKey(key)) return bad()
  try {
    const gone = await rpc("board_remove", { p_id: id, p_key: key })
    return NextResponse.json({ ok: gone }, { status: gone ? 200 : 404 })
  } catch (error) {
    return fail(error)
  }
}
