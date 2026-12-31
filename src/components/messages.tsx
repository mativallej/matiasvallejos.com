import type { ReactNode } from "react"
import { NextIntlClientProvider } from "next-intl"
import { getMessages } from "next-intl/server"
import type en from "../../messages/en.json"
import { SHEETS } from "@/components/book/sheets"

type Namespace = keyof typeof en

/** Lo que usa la barra, que está en todas las páginas: sus textos y los nombres de las hojas. */
const SHARED = ["Navbar", "Book"] as const satisfies readonly Namespace[]

/**
 * Los textos que viajan al navegador. Sin elegirlos van todos los
 * del sitio en el HTML de cada página, y los usan sólo los componentes de cliente.
 *
 * El layout manda los compartidos. La página que tiene un componente de cliente con textos
 * propios lo envuelve en `<Messages also={["..."]}>`. Un proveedor adentro de otro no suma,
 * reemplaza: por eso siempre van también los compartidos.
 */
export async function Messages({ also = [], children }: { also?: readonly Namespace[]; children: ReactNode }) {
  const all = (await getMessages()) as unknown as Record<string, Record<string, unknown>>
  const picked: Record<string, Record<string, unknown>> = {}

  // De los nombres de las hojas alcanza con la clave que se muestra.
  for (const { title } of SHEETS) {
    const [namespace, key] = title.split(".")
    picked[namespace] = { ...picked[namespace], [key]: all[namespace][key] }
  }
  for (const namespace of [...SHARED, ...also]) picked[namespace] = all[namespace]

  return <NextIntlClientProvider messages={picked as never}>{children}</NextIntlClientProvider>
}
