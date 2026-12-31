"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"

/**
 * La hora de Córdoba, abajo de la hoja.
 *
 * Arranca vacía y se completa al montar: la hora depende del momento, así que
 * renderizarla en el servidor daría una distinta a la del navegador y rompería la
 * hidratación.
 */
export function CordobaClock() {
  const t = useTranslations("Hero")
  const [time, setTime] = useState("--:--")

  useEffect(() => {
    const format = new Intl.DateTimeFormat("es-AR", {
      timeZone: "America/Argentina/Cordoba",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
    const tick = () => setTime(format.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <p className="bk-clock">
      {t("clockLabel")} <span>{time}</span>
    </p>
  )
}
