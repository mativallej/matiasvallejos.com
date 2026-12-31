import type { ReactNode } from "react"
import { Link } from "@/i18n/navigation"
import { ArrowOut } from "@/components/arrow-out"

const ROW = "flex min-h-[46px] sm:min-h-[52px] items-center gap-3 rounded-xl px-3 py-2"
const NAME = "font-serif text-body leading-[1.2] tracking-[-0.01em] text-balance"
const HOVER = "transition-colors duration-150 hover:bg-[#EFEDEA]"
/** Un renglón entero que es un link (`/blog`, `/open-source`). Adentro van el nombre y `Thread`. */
export const ROW_LINK = `group ${ROW} ${HOVER}`
export const ROW_NAME = NAME
export const SOFT = "font-mono text-label lowercase text-[#57534E]"
/** Un link en el texto: subrayado finito, naranja al pasar. */
export const LINK =
  "underline decoration-[#12100E]/25 underline-offset-4 transition-colors duration-200 hover:text-[#12100E] hover:decoration-[#fb923c]"

/** Interno con el `Link` del locale, externo con `<a rel="noopener">`. */
export function To({ href, className = LINK, children }: { href: string; className?: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children} <ArrowOut />
    </a>
  )
}

/** El hilo hasta la fecha. Al pasar por encima se vuelve `children`, si hay. */
export function Thread({ date, label, children }: { date: string; label: string; children?: ReactNode }) {
  return (
    <>
      <span className="relative h-5 min-w-4 flex-1">
        <i
          aria-hidden="true"
          className={`absolute inset-x-0 top-1/2 h-px bg-[#12100E]/10 ${children ? "transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0" : ""}`}
        />
        {children ? (
          <span className="absolute inset-0 truncate font-mono text-label leading-5 text-[#57534E] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
            {children}
          </span>
        ) : null}
      </span>
      <time dateTime={date} className="shrink-0 font-mono text-label tabular-nums text-[#57534E]">
        {label}
      </time>
    </>
  )
}

/**
 * Un renglón, como los de `/blog`: el nombre, el hilo y el dato. Si hay algo más para
 * contar (`children`) el renglón se abre; cerrado sigue en el HTML. Con `href` es un link.
 *
 * El nombre es un `h3` adentro de un `Group`; suelto, `as="span"`.
 */
export function Row({
  name,
  value,
  href,
  as: Name = "h3",
  children,
}: {
  name: ReactNode
  value?: ReactNode
  href?: string
  as?: "h3" | "span"
  children?: ReactNode
}) {
  const line = (
    <>
      <Name className={NAME}>{name}</Name>
      {value || children ? <i aria-hidden="true" className="h-px min-w-4 flex-1 bg-[#12100E]/10" /> : null}
      {value ? <span className={`${SOFT} max-w-[55%] text-right tabular-nums`}>{value}</span> : null}
    </>
  )
  if (href) {
    return (
      <Link href={href} className={`${ROW} ${HOVER}`}>
        {line}
      </Link>
    )
  }
  if (!children) return <div className={ROW}>{line}</div>
  return (
    <details className="group">
      <summary className={`${ROW} ${HOVER} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
        {line}
        <span aria-hidden="true" className="font-mono text-label text-[#6B6560] transition-transform duration-200 group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="max-w-[60ch] px-3 pb-5 text-small text-[#57534E] duration-200 animate-in fade-in motion-reduce:animate-none">
        {children}
      </div>
    </details>
  )
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-12">
      <h2 className={`${SOFT} px-3 pb-2`}>{title}</h2>
      {children}
    </section>
  )
}

/** Renglones adentro de una columna de texto: el nombre queda a filo con el párrafo. */
export function Rows({ children, className = "mt-8" }: { children: ReactNode; className?: string }) {
  return <div className={`not-prose -mx-3 ${className}`}>{children}</div>
}
