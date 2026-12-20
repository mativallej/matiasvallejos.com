"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Compartir la card como imagen, pensado para Instagram.
 *
 * La imagen la dibuja el servidor (`/api/bip-card/<locale>/<formato>`) con los mismos
 * números que la página, así que lo que se comparte es exactamente lo que se ve.
 *
 * **Por qué se baja antes de tocar "Compartir".** Safari solo deja abrir la hoja de
 * compartir dentro del gesto del usuario: si el click espera un `fetch`, el gesto
 * vence y `navigator.share` falla. Por eso la imagen se pide al abrir el panel, y el
 * botón comparte un archivo que ya está en memoria. En el teléfono, la hoja nativa
 * ofrece Instagram (historia o post) directo; donde no hay hoja, se descarga.
 */

type Format = "story" | "post"

export type ShareLabels = {
  share: string
  shareTitle: string
  story: string
  post: string
  download: string
  close: string
  preparing: string
  shareError: string
}

const SHARE_ICON =
  "M8 1.5a.75.75 0 0 1 .53.22l2.75 2.75a.75.75 0 1 1-1.06 1.06L8.75 4.06v6.19a.75.75 0 0 1-1.5 0V4.06L5.78 5.53a.75.75 0 0 1-1.06-1.06l2.75-2.75A.75.75 0 0 1 8 1.5ZM3.5 7.75a.25.25 0 0 1 .25-.25h1a.75.75 0 0 0 0-1.5h-1A1.75 1.75 0 0 0 2 7.75v5.5c0 .966.784 1.75 1.75 1.75h8.5A1.75 1.75 0 0 0 14 13.25v-5.5A1.75 1.75 0 0 0 12.25 6h-1a.75.75 0 0 0 0 1.5h1a.25.25 0 0 1 .25.25v5.5a.25.25 0 0 1-.25.25h-8.5a.25.25 0 0 1-.25-.25Z"

export function ShareCard({
  locale,
  labels,
  variant = "pill",
}: {
  locale: string
  labels: ShareLabels
  /** `cta`: el botón grande del cierre de las stories. */
  variant?: "pill" | "cta"
}) {
  const [open, setOpen] = useState(false)
  const [format, setFormat] = useState<Format>("story")
  const [ready, setReady] = useState<Partial<Record<Format, { file: File; url: string }>>>({})
  const [failed, setFailed] = useState<Partial<Record<Format, boolean>>>({})
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // Se pide la imagen del formato elegido la primera vez que hace falta.
  useEffect(() => {
    if (!open || ready[format] || failed[format]) return
    let cancelled = false
    fetch(`/api/bip-card/${locale}/${format}`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.blob()
      })
      .then((blob) => {
        if (cancelled) return
        const file = new File([blob], `matias-vallejos-building-in-public-${format}.png`, {
          type: "image/png",
        })
        setReady((prev) => ({ ...prev, [format]: { file, url: URL.createObjectURL(blob) } }))
      })
      .catch(() => !cancelled && setFailed((prev) => ({ ...prev, [format]: true })))
    return () => {
      cancelled = true
    }
  }, [open, format, locale, ready, failed])

  // Las stories se pausan mientras la hoja está abierta.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("bip:share", { detail: open }))
  }, [open])

  // Esc cierra, el fondo no scrollea, y el foco vuelve al botón al cerrar.
  useEffect(() => {
    if (!open) return
    const trigger = triggerRef.current
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
      trigger?.focus()
    }
  }, [open])

  // Las URLs de objeto se liberan al desmontar.
  const readyRef = useRef(ready)
  useEffect(() => {
    readyRef.current = ready
  }, [ready])
  useEffect(
    () => () => Object.values(readyRef.current).forEach((r) => r && URL.revokeObjectURL(r.url)),
    [],
  )

  const current = ready[format]
  const canShare =
    !!current && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [current.file] })

  const onShare = async () => {
    if (!current) return
    try {
      // Solo el archivo: con texto al lado, iOS a veces esconde a Instagram.
      await navigator.share({ files: [current.file] })
    } catch {
      // El usuario cerró la hoja: no es un error.
    }
  }

  const onDownload = () => {
    if (!current) return
    const a = document.createElement("a")
    a.href = current.url
    a.download = current.file.name
    a.click()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "cta"
            ? "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FB923C] px-5 py-3.5 md:mt-8 md:w-auto md:self-start md:px-8 font-mono text-[13px] uppercase tracking-[0.08em] text-[#080706] transition-colors duration-200 hover:bg-[#FDBA74]"
            : "inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-[#FB923C]/50 bg-[#FB923C]/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#FDBA74] transition-colors duration-200 hover:border-[#FB923C] hover:bg-[#FB923C]/20"
        }
      >
        <svg viewBox="0 0 16 16" width={variant === "cta" ? 14 : 12} height={variant === "cta" ? 14 : 12} aria-hidden className="fill-current">
          <path d={SHARE_ICON} />
        </svg>
        {labels.share}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={labels.shareTitle}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 backdrop-blur-sm md:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[440px] rounded-t-3xl border border-[#3D3935] bg-[#0C0A09] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:rounded-3xl md:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div
                role="radiogroup"
                aria-label={labels.shareTitle}
                className="inline-flex rounded-full border border-[#3D3935] p-0.5"
              >
                {(["story", "post"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={format === f}
                    onClick={() => setFormat(f)}
                    className={`rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                      format === f ? "bg-[#FAFAF9] text-[#080706]" : "text-[#A8A29E] hover:text-[#FAFAF9]"
                    }`}
                  >
                    {f === "story" ? labels.story : labels.post}
                    <span className="ml-1.5 opacity-60">{f === "story" ? "9:16" : "4:5"}</span>
                  </button>
                ))}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label={labels.close}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#3D3935] text-[#A8A29E] transition-colors hover:border-[#57534E] hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* La vista previa tiene la proporción del formato aunque la imagen no
                haya llegado: el panel no salta cuando aparece. */}
            <div className="mt-4 flex h-[min(56vh,520px)] items-center justify-center">
              <div
                className="relative h-full overflow-hidden rounded-xl border border-[#3D3935]/60 bg-[#080706]"
                style={{ aspectRatio: format === "story" ? "9 / 16" : "4 / 5" }}
              >
                {current ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={current.url} alt={labels.shareTitle} className="h-full w-full object-contain" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center px-4 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#8A857F]">
                    {failed[format] ? labels.shareError : (
                      <span className="animate-pulse">{labels.preparing}</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              {canShare && (
                <button
                  type="button"
                  onClick={onShare}
                  className="flex-1 rounded-full bg-[#FB923C] px-4 py-3 font-mono text-[12px] uppercase tracking-[0.08em] text-[#080706] transition-colors hover:bg-[#FDBA74]"
                >
                  {labels.share}
                </button>
              )}
              <button
                type="button"
                onClick={onDownload}
                disabled={!current}
                className={`flex-1 rounded-full px-4 py-3 font-mono text-[12px] uppercase tracking-[0.08em] transition-colors disabled:opacity-40 ${
                  canShare
                    ? "border border-[#3D3935] text-[#A8A29E] hover:border-[#57534E] hover:text-white"
                    : "bg-[#FB923C] text-[#080706] hover:bg-[#FDBA74]"
                }`}
              >
                {labels.download}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
