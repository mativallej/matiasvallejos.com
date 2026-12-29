import { useTranslations } from "next-intl"

/**
 * La frase entre el blog y las reflexiones.
 *
 * Tenía un árbol dibujado arriba; se fue. Ninguna de las versiones —esqueleto,
 * copa como mancha, copa como contorno— aportaba algo que la frase no dijera
 * sola, y a este tamaño el dibujo competía con el texto.
 *
 * Es el título de reflexiones, no una frase suelta: comparte el campo naranja
 * con las burbujas de abajo para que se lean como un solo bloque. Separadas
 * por un corte de color, la frase no decía de qué era título.
 *
 * En claro: el naranja a sangre competía con el disco del hero y hacía que
 * el bloque pesara más que lo que dice. Acá el peso lo da el tamaño.
 */
export function Tree() {
  const t = useTranslations("Reflexiones")

  return (
    <section data-surface="light" className="bg-[#FAFAF9] px-4 pb-10 pt-20 md:pb-14 md:pt-28 lg:px-8">
      <div className="mx-auto flex max-w-[1000px] flex-col items-center gap-7 md:gap-9">
        {/* Sobre claro no necesita el cuerpo que pedía el campo naranja. */}
        <p className="text-balance text-center font-serif text-[clamp(1.7rem,4.2vw,3rem)] leading-[1.12] tracking-[-0.03em] text-[#12100E]">
          {t("tree")}
        </p>

        {/* El nombre en la manuscrita, a modo de firma. No es una firma
            escaneada: es "Matias Vallejos" compuesto en Caveat. */}
        <span className="font-hand text-[clamp(1.3rem,3vw,2rem)] leading-none text-[#12100E]/70">
          {t("signature")}
        </span>
      </div>
    </section>
  )
}
