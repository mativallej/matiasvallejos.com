"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"

/**
 * Llevarse la nota y compartirla.
 *
 * El .zip trae el índice del libro y cada concepto en su propio archivo, que es
 * lo que sirve para tirar la carpeta adentro de un vault sin partir un markdown
 * gigante a mano.
 *
 * De compartir: X y WhatsApp tienen URL de intención y se abren derecho.
 * Instagram no tiene nada equivalente en la web — no existe una URL que publique
 * en stories desde el navegador. Lo honesto es usar el menú nativo de compartir
 * del teléfono (que sí ofrece Instagram) cuando está disponible, y si no, copiar
 * el link para pegarlo a mano.
 */
export function NoteShare({
  slug,
  title,
  author,
}: {
  slug: string
  title: string
  author: string
}) {
  const t = useTranslations("NoteShare")
  const [url, setUrl] = useState("")
  const [canNativeShare, setCanNativeShare] = useState(false)
  const [copied, setCopied] = useState(false)

  // La URL sale del navegador: así anda igual en local, en preview y en prod.
  useEffect(() => {
    setUrl(window.location.href)
    setCanNativeShare(typeof navigator !== "undefined" && !!navigator.share)
  }, [])

  const text = t("text", { title, author })
  const x = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`

  const onInstagram = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url })
        return
      } catch {
        // Cancelar el menú de compartir no es un error: no hay nada que hacer.
        return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  const pill =
    "inline-flex items-center gap-2 rounded-full border border-[#3D3935] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-[#FAFAF9]"

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <a href={`/notes/${slug}.zip`} download className={`group/dl ${pill}`}>
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover/dl:translate-y-0.5"
        >
          ↓
        </span>
        {t("download")}
      </a>

      <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#3D3935]" />

      <a href={x} target="_blank" rel="noopener noreferrer" className={pill}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3 w-3 fill-current">
          <path d="M18.9 2.2h3.3l-7.2 8.2 8.5 11.3h-6.7l-5.2-6.8-6 6.8H2.3l7.7-8.8L1.9 2.2h6.8l4.7 6.2 5.5-6.2Zm-1.2 17.6h1.8L7.4 4.1H5.5l12.2 15.7Z" />
        </svg>
        {t("x")}
      </a>

      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={pill}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
          <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.9.9-.9 2.1-.1 3.4a9.3 9.3 0 0 0 4.9 4.3c1.7.6 2.4.6 3.2.5.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
        </svg>
        {t("whatsapp")}
      </a>

      <button type="button" onClick={onInstagram} className={pill}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
          <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2 0 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c0 1.2-.2 1.8-.4 2.2a3.8 3.8 0 0 1-2.3 2.3c-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2 0-1.8-.2-2.2-.4a3.8 3.8 0 0 1-2.3-2.3c-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c0-1.2.2-1.8.4-2.2a3.8 3.8 0 0 1 2.3-2.3c.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 3.2a6.6 6.6 0 1 0 0 13.2 6.6 6.6 0 0 0 0-13.2Zm0 10.9a4.3 4.3 0 1 1 0-8.6 4.3 4.3 0 0 1 0 8.6Zm6.9-11.1a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
        </svg>
        {copied ? t("copied") : canNativeShare ? t("instagram") : t("copyLink")}
      </button>
    </div>
  )
}
