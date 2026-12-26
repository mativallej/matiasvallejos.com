"use client"

import { useEffect, useRef, useState } from "react"

type Format = "story" | "post"
const FORMATS: Record<Format, { name: string; ratio: string; aspect: string }> = {
  story: { name: "Historia", ratio: "9:16", aspect: "9 / 16" },
  post: { name: "Post", ratio: "4:5", aspect: "4 / 5" },
}

const primary = "bg-[#FB923C] text-[#080706] hover:bg-[#FDBA74]"
const secondary = "border border-[#3D3935] text-[#A8A29E] hover:border-[#57534E] hover:text-white"
const action = "min-h-11 flex-1 whitespace-nowrap rounded-full px-3 font-mono text-[13px] transition-colors disabled:opacity-40"

/**
 * Compartir el año: la imagen para Instagram (historia o post) o el link.
 *
 * **La imagen se baja al abrir, no al tocar "Compartir".** Safari solo deja abrir la hoja
 * nativa dentro del gesto del usuario: si el click espera un `fetch`, el gesto vence y
 * `navigator.share` falla. Donde no hay hoja nativa, se descarga.
 */
export function ShareSheet({ assets, url, onClose }: { assets: string; url: string; onClose: () => void }) {
  const [format, setFormat] = useState<Format>("story")
  const [files, setFiles] = useState<Partial<Record<Format, File>>>({})
  const [copied, setCopied] = useState(false)
  const close = useRef<HTMLButtonElement>(null)
  const src = (f: Format) => `${assets}/share-${f}.jpg`

  useEffect(() => {
    let gone = false
    for (const f of Object.keys(FORMATS) as Format[]) {
      fetch(src(f))
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((blob) => {
          const file = new File([blob], `matias-vallejos-2026-${f}.jpg`, { type: "image/jpeg" })
          if (!gone) setFiles((all) => ({ ...all, [f]: file }))
        })
        // Sin el archivo no hay hoja nativa, pero la descarga y el link siguen andando.
        .catch(() => {})
    }
    return () => {
      gone = true
    }
    // Las dos imágenes se piden una sola vez, al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // El foco entra al panel y vuelve a donde estaba; Esc cierra.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    close.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    addEventListener("keydown", onKey)
    return () => {
      removeEventListener("keydown", onKey)
      before?.focus()
    }
  }, [onClose])

  const file = files[format]
  const canShare = !!file && !!navigator.canShare?.({ files: [file] })

  const share = async () => {
    try {
      // Solo el archivo: con texto al lado, iOS a veces esconde a Instagram.
      await navigator.share({ files: [file!] })
    } catch {
      // Cerró la hoja: no es un error.
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Sin permiso para el portapapeles.
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compartir"
      lang="es"
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-sm md:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-t-3xl border border-[#3D3935] bg-[#0C0A09] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:rounded-3xl md:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div role="group" aria-label="Formato" className="inline-flex rounded-full border border-[#3D3935] p-0.5">
            {(Object.keys(FORMATS) as Format[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={format === f}
                onClick={() => setFormat(f)}
                className={`min-h-10 rounded-full px-3.5 font-mono text-[13px] transition-colors ${
                  format === f ? "bg-[#FAFAF9] text-[#080706]" : "text-[#A8A29E] hover:text-[#FAFAF9]"
                }`}
              >
                {FORMATS[f].name} <span className="ml-1">{FORMATS[f].ratio}</span>
              </button>
            ))}
          </div>
          <button
            ref={close}
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3D3935] text-[#A8A29E] transition-colors hover:border-[#57534E] hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex h-[min(54vh,520px)] items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src(format)}
            alt="Mi 2026 en 60 segundos: 5.020 personas en Tegu, 3,19M impresiones en X, 300+ en Docta Valley y 16 artículos largos"
            className="h-full rounded-xl border border-[#3D3935]/60 bg-[#080706]"
            style={{ aspectRatio: FORMATS[format].aspect }}
          />
        </div>

        <div className="mt-4 flex gap-2">
          {canShare && (
            <button type="button" onClick={share} className={`${action} ${primary}`}>
              Compartir
            </button>
          )}
          <a
            href={src(format)}
            download={`matias-vallejos-2026-${format}.jpg`}
            className={`${action} inline-flex items-center justify-center ${canShare ? secondary : primary}`}
          >
            Descargar
          </a>
          <button type="button" onClick={copy} className={`${action} ${secondary}`}>
            {copied ? "Copiado" : "Copiar link"}
          </button>
        </div>
      </div>
    </div>
  )
}
