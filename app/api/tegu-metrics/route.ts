import { NextResponse } from "next/server"
import { getTeguMetrics } from "@/lib/tegu"

// 6 horas, igual que el fetch de adentro: la API de Tegu se toca una vez por ventana.
export const revalidate = 21600

export async function GET() {
  const metrics = await getTeguMetrics()
  if (!metrics) {
    // Si la API no contesta, 503 y nada mas. La tarjeta se esconde sola: un cero
    // inventado no se distingue de un cero medido.
    return NextResponse.json({ error: "upstream unavailable" }, { status: 503 })
  }
  return NextResponse.json(metrics, {
    headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600" },
  })
}
