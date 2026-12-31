"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react"
import { useTranslations } from "next-intl"
import { EMAIL_MAX, NOTE_MAX, SIGN_MAX, TINTS, isEmail, xUser, type BoardNote } from "@/lib/board"

const KEYS = "tablero"
const WHO = "tablero-firma"
const EVERY = 5000
// Lo que tarda como mucho una lista vieja en dejar de llegar: hasta ahí manda lo de acá.
const SETTLE = 12000

type Who = { sign: string; email: string; x_user: string }
type Draft = Who & { text: string; x: number; y: number; tint: number; signing: boolean }

/** Lo que queda en el navegador. En una ventana privada puede no haber dónde guardarlo. */
function read<T>(name: string): Partial<T> {
  try {
    return JSON.parse(localStorage.getItem(name) ?? "{}")
  } catch {
    return {}
  }
}
function write(name: string, value: object) {
  try {
    localStorage.setItem(name, JSON.stringify(value))
  } catch {}
}
const readKeys = () => read<Record<string, string>>(KEYS) as Record<string, string>

const place = ({ x, y }: { x: number; y: number }) => ({ "--x": x, "--y": y }) as CSSProperties
const send = (method: string, body: object) =>
  fetch("/api/notes", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

/**
 * La última hoja: un tablero de puntos, vacío, donde cada visita pega su nota y ve las de
 * los demás. Tocar el papel abre una nota ahí y tocar en otro lado la corre. Primero el
 * texto; al enviarlo, la misma nota pide correo, nombre y usuario de X, y recién entonces
 * se pega. El nombre y el usuario se ven, el correo no. Es una por dispositivo, y lo hace cumplir el servidor: la
 * propia se puede arrastrar y sacar, y recién ahí escribir otra. La llave queda en el
 * navegador de quien la escribió.
 *
 * Las notas no van en el HTML del servidor: lo que escribe un desconocido no es contenido
 * del sitio, y así tampoco lo lee un buscador.
 */
export function Board() {
  const t = useTranslations("Board")
  const ref = useRef<HTMLElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  // Lo que se acaba de hacer acá, para que una lista de hace un segundo no lo deshaga.
  const recent = useRef(new Map<number, { note: BoardNote | null; until: number }>())
  const drag = useRef<{ note: BoardNote; dx: number; dy: number; moved: boolean } | null>(null)

  const [notes, setNotes] = useState<BoardNote[] | null>(null)
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<"slow" | "down" | "who" | "one" | null>(null)

  const keep = (note: BoardNote | null, id: number) => {
    recent.current.set(id, { note, until: Date.now() + SETTLE })
    setNotes((all) => [...(all ?? []).filter((n) => n.id !== id), ...(note ? [note] : [])])
  }

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notes")
      if (!res.ok || drag.current) return
      const list: BoardNote[] = await res.json()
      for (const [id, { note, until }] of recent.current) {
        if (until < Date.now()) recent.current.delete(id)
        else {
          const at = list.findIndex((n) => n.id === id)
          if (at !== -1) list.splice(at, 1)
          if (note) list.push(note)
        }
      }
      setNotes(list)
    } catch {
      // Sin red queda lo que ya se veía.
    }
  }, [])

  // Las notas de los demás van llegando solas, mientras se mira esta hoja.
  useEffect(() => {
    setKeys(readKeys())
    let timer = 0
    let seen = false
    const run = () => {
      window.clearInterval(timer)
      if (!seen || document.hidden) return
      void load()
      timer = window.setInterval(load, EVERY)
    }
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      run()
    })
    watch.observe(ref.current!)
    document.addEventListener("visibilitychange", run)
    return () => {
      window.clearInterval(timer)
      watch.disconnect()
      document.removeEventListener("visibilitychange", run)
    }
  }, [load])

  const saveKeys = (next: Record<string, string>) => {
    setKeys(next)
    write(KEYS, next)
  }

  /** De la pantalla al tablero: 0 a 1 en lo que queda libre alrededor de la nota. */
  const spot = (cx: number, cy: number, w: number, h: number) => {
    const el = ref.current!
    const box = el.getBoundingClientRect()
    const k = box.width / el.offsetWidth || 1
    const part = (at: number, room: number) => Math.round(Math.max(0, Math.min(1, at / Math.max(1, room))) * 1e4) / 1e4
    return {
      x: part((cx - box.left) / k - w / 2, el.offsetWidth - w),
      y: part((cy - box.top) / k - h / 2, el.offsetHeight - h),
    }
  }

  const open = (cx: number, cy: number) => {
    const { offsetWidth: w, offsetHeight: h } = form.current ?? ghost.current!
    const at = spot(cx, cy, w || 180, h || 132)
    setError(null)
    setDraft((d) => (d ? { ...d, ...at } : { text: "", sign: "", email: "", x_user: "", ...read<Who>(WHO), signing: false, tint: Math.floor(Math.random() * TINTS), ...at }))
  }

  const writing = draft !== null
  // Si la suya ya no está en la lista (la borró Matías), que pruebe: decide el servidor.
  const done = notes?.some((n) => n.id in keys) ?? false
  const { x: dx, y: dy, signing } = draft ?? {}
  useEffect(() => {
    if (writing) form.current?.querySelector<HTMLElement>("textarea, input")?.focus({ preventScroll: true })
  }, [writing, dx, dy, signing])

  const onClick = (e: MouseEvent) => {
    if (busy || done || (e.target as Element).closest("li, form, button")) return
    open(e.clientX, e.clientY)
  }

  const stick = async () => {
    if (!draft || !draft.text.trim() || busy) return
    if (!draft.signing) return setDraft({ ...draft, signing: true })
    const { x, y, tint } = draft
    const [text, sign, email, x_user] = [draft.text.trim(), draft.sign.trim(), draft.email.trim(), xUser(draft.x_user)]
    if (!sign || !isEmail(email) || !x_user) return setError("who")
    setBusy(true)
    setError(null)
    try {
      const res = await send("POST", { text, sign, email, x_user, x, y, tint })
      if (!res.ok) return setError(res.status === 409 ? "one" : res.status === 429 ? "slow" : "down")
      const { id, key } = await res.json()
      keep({ id, text, sign, x_user, x, y, tint }, id)
      saveKeys({ ...readKeys(), [id]: key })
      write(WHO, { sign, email, x_user })
      setDraft(null)
    } catch {
      setError("down")
    } finally {
      setBusy(false)
    }
  }

  const take = async (note: BoardNote) => {
    keep(null, note.id)
    const res = await send("DELETE", { id: note.id, key: keys[note.id] }).catch(() => null)
    if (!res?.ok && res?.status !== 404) return keep(note, note.id)
    const { [note.id]: _, ...rest } = readKeys()
    saveKeys(rest)
  }

  const onHold = (e: PointerEvent<HTMLLIElement>, note: BoardNote) => {
    if (e.button !== 0 || (e.target as Element).closest("button, a")) return
    const box = e.currentTarget.getBoundingClientRect()
    drag.current = { note, dx: e.clientX - box.left - box.width / 2, dy: e.clientY - box.top - box.height / 2, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onDrag = (e: PointerEvent<HTMLLIElement>) => {
    const d = drag.current
    if (!d) return
    const at = spot(e.clientX - d.dx, e.clientY - d.dy, e.currentTarget.offsetWidth, e.currentTarget.offsetHeight)
    d.moved = true
    d.note = { ...d.note, ...at }
    setNotes((all) => all?.map((n) => (n.id === d.note.id ? d.note : n)) ?? null)
  }
  const onDrop = () => {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    keep(d.note, d.note.id)
    void send("PATCH", { id: d.note.id, key: keys[d.note.id], x: d.note.x, y: d.note.y }).catch(() => null)
  }

  return (
    <section
      ref={ref}
      data-board=""
      data-writing={writing || undefined}
      data-done={done || undefined}
      className="bk-board"
      onClick={onClick}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || writing || done) return
        const el = ghost.current!
        const { x, y } = spot(e.clientX, e.clientY, el.offsetWidth, el.offsetHeight)
        el.style.setProperty("--x", String(x))
        el.style.setProperty("--y", String(y))
      }}
    >
      <h2>{t("title")}</h2>

      <div ref={ghost} className="bk-sticky bk-ghost" aria-hidden="true" />

      <ul aria-label={t("list")}>
        {notes?.map((n) => {
          const own = n.id in keys
          return (
            <li
              key={n.id}
              className="bk-sticky"
              data-tint={n.tint}
              data-drag-handle={own ? "" : undefined}
              style={{ ...place(n), rotate: `${(((n.id * 37) % 5) - 2) * 0.9}deg` }}
              {...(own ? { onPointerDown: (e: PointerEvent<HTMLLIElement>) => onHold(e, n), onPointerMove: onDrag, onPointerUp: onDrop, onPointerCancel: onDrop } : {})}
            >
              {n.text}
              <cite>
                {n.sign}
                {/* Lo escribió una visita: el sitio no lo avala. */}
                <a href={`https://x.com/${n.x_user}`} target="_blank" rel="ugc nofollow noopener noreferrer">
                  @{n.x_user}
                </a>
              </cite>
              {own ? (
                <button type="button" aria-label={t("remove")} onClick={() => take(n)}>
                  ×
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>

      {draft ? (
        <form
          ref={form}
          noValidate
          data-clarity-mask="true"
          className="bk-sticky"
          data-tint={draft.tint}
          style={place(draft)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setDraft(null)
          }}
          onSubmit={(e) => {
            e.preventDefault()
            void stick()
          }}
        >
          {draft.signing ? (
            <>
              <label>
                {t("email")}
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={draft.email}
                  maxLength={EMAIL_MAX}
                  aria-describedby="board-private"
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                />
              </label>
              <small id="board-private">{t("private")}</small>
              <label>
                {t("sign")}
                <input
                  name="name"
                  autoComplete="name"
                  value={draft.sign}
                  maxLength={SIGN_MAX}
                  onChange={(e) => setDraft({ ...draft, sign: e.target.value })}
                />
              </label>
              <label>
                {t("xUser")}
                <input
                  name="x"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="@"
                  value={draft.x_user}
                  onChange={(e) => setDraft({ ...draft, x_user: e.target.value })}
                />
              </label>
            </>
          ) : (
            <span className="bk-write">
              <span aria-hidden="true">{draft.text}​</span>
              <textarea
                value={draft.text}
                maxLength={NOTE_MAX}
                rows={1}
                aria-label={t("write")}
                placeholder={t("placeholder")}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.key !== "Enter" || e.shiftKey) return
                  e.preventDefault()
                  void stick()
                }}
              />
            </span>
          )}
          {error ? <small role="alert">{t(error)}</small> : null}
          <span>
            {draft.signing ? (
              <button type="button" aria-label={t("back")} onClick={() => setDraft({ ...draft, signing: false })}>
                ←
              </button>
            ) : null}
            <button type="submit" disabled={busy || !draft.text.trim()}>
              {t(draft.signing ? "stick" : "send")}
            </button>
          </span>
        </form>
      ) : null}

      {done ? (
        <p className="bk-invite">{t("done")}</p>
      ) : (
        <button
          type="button"
          className="bk-invite"
          data-empty={notes?.length === 0 || undefined}
          onClick={() => {
            const box = ref.current!.getBoundingClientRect()
            open(box.left + box.width * (0.35 + Math.random() * 0.3), box.top + box.height * (0.25 + Math.random() * 0.25))
          }}
        >
          {t("invite")}
        </button>
      )}
    </section>
  )
}
