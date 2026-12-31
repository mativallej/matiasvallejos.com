'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { STARSHIP_BODY, STARSHIP_FLAME } from '@/components/starship';
import { cn } from '@/lib/utils';

/**
 * El hero es una sola oración: nombre + rol + lugar + organizaciones.
 *
 * Esa frase hace trabajo doble — es el titular y es lo que `docs/seo/README.md`
 * necesita que Google lea para entender que Matías es una persona concreta. Por
 * eso vive en un `<h1>` continuo y no en elementos sueltos.
 *
 * Las líneas vienen de `messages/*.json` como array: el corte de línea depende
 * del largo de las palabras y no sobrevive una traducción. En mobile los spans
 * son `inline` y el texto fluye solo; recién en `md` se vuelven bloques con la
 * sangría alternada.
 *
 * Los dos satélites (building-in-public y la bandera) son círculos color página
 * recortados sobre el disco naranja. Antes los dos flotaban `fixed` sobre todo
 * el sitio con estilo oscuro, que sobre un hero claro no se podía leer.
 *
 * Las posiciones son porcentajes de la caja del círculo, así que lo siguen solo
 * al cambiar de breakpoint. En `md` van abajo a la derecha; en mobile el disco
 * se corta contra el borde y el titular sube, así que los satélites se mudan a
 * la mitad de arriba, que es la única zona del disco que queda libre.
 *
 * El hero es la tapa del libro (`book/`), así que mide todo contra su hoja y no
 * contra la ventana: las unidades son `cqw`/`cqh`. Así el disco entra entero.
 */
export function Hero() {
  const t = useTranslations('Hero');
  const tLauncher = useTranslations('Launcher');
  const lines = t.raw('sentenceLines') as string[];
  const [flagOpen, setFlagOpen] = useState(false);
  // El arrastre se limita a la tarjeta y no al disco: el disco se corta contra
  // el borde, así que constreñirlo ahí dejaría soltar el sol en la parte oculta.
  const cardRef = useRef<HTMLDivElement>(null);
  // Un arrastre termina en `click`; sin esto, mover el sol abriría el video.
  const dragged = useRef(false);

  return (
    <section id="about" data-surface="light" className="h-full [container-type:size]">
        <div ref={cardRef}
          className="relative flex h-full flex-col overflow-hidden px-6 py-7 sm:px-9 md:px-[clamp(40px,5cqw,72px)] md:py-10">
          {/* El disco naranja es la pelota del libro (`bk-ball` en `book.css`), que
              arranca acá y después viaja. Esta caja mide y va donde ella, y sólo
              sostiene los satélites: si cambia una, cambia la otra. */}
          <div className="pointer-events-none absolute left-[34%] top-[10%] aspect-square w-[min(108cqw,780px)] sm:left-[36%] sm:top-[10%] md:left-auto md:right-[2%] md:top-[4%] md:w-[min(62cqw,92cqh)]">
            {/* Satélite 1 — building in public */}
            <Link
              href="/building-in-public"
              aria-label={tLauncher('aria')}
              className="group pointer-events-auto absolute left-[28%] top-[20%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#12100E]/25 text-[#12100E] transition-[transform,background-color,border-color] duration-300 hover:scale-110 hover:border-[#12100E] hover:bg-[#12100E]/10 focus-visible:scale-110 focus-visible:border-[#12100E] md:left-[58%] md:top-[66%]"
            >
              <motion.svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="h-6 w-6"
                animate={{ y: [0, -2.5, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path d={STARSHIP_BODY} fill="currentColor" />
                <path d={STARSHIP_FLAME} fill="currentColor" opacity="0.45" />
              </motion.svg>
              {/* El nombre vuelve solo en hover: sin él el círculo no se lee como
                  clickeable, y fijo era el ruido que sobraba. */}
              <span className="pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.12em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-[9px]">
                {tLauncher('label')}
              </span>
            </Link>

            {/* Satélite 4 — Tegu. La marca es un lagarto porque el tegu es un
                lagarto: sale del nombre, no de un logo inventado. */}
            <a
              href="https://tegu.ar"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('teguAria')}
              className="group pointer-events-auto absolute left-[46%] top-[34%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#12100E]/25 text-[#12100E] transition-[transform,background-color,border-color] duration-300 hover:scale-110 hover:border-[#12100E] hover:bg-[#12100E]/10 focus-visible:scale-110 focus-visible:border-[#12100E] md:left-[80%] md:top-[57%]"
            >
              {/* El emoji del lagarto, pasado a silueta: `brightness(0)` aplasta
                  cualquier color a negro, así queda monocromo como los demás. */}
              <span
                aria-hidden="true"
                className="text-[22px] leading-none [filter:brightness(0)]"
              >
                🦎
              </span>
              <span className="pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.12em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-[9px]">
                {t('teguLabel')}
              </span>
            </a>

            {/* Satélite 3 — la única acción del fold. El hero viejo tenía dos
                CTAs; al restar quedaron cero, y una web personal sin forma de
                escribirte no sirve. `#contact` es la sección de esta misma página. */}
            <a
              href="#contact"
              aria-label={t('contactAria')}
              className="group pointer-events-auto absolute left-[50%] top-[14%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#12100E]/25 text-[#12100E] transition-[transform,background-color,border-color] duration-300 hover:scale-110 hover:border-[#12100E] hover:bg-[#12100E]/10 focus-visible:scale-110 focus-visible:border-[#12100E] md:left-[70%] md:top-[80%]"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
                <path d="M3.8 7 12 13l8.2-6" />
              </svg>
              <span className="pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.12em] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-[9px]">
                {t('contactLabel')}
              </span>
            </a>

            {/* Satélite 2 — el sol de la bandera. Antes era un emoji flotando
                suelto por todo el sitio; ahora se arrastra dentro del hero y al
                tocarlo abre el video. El wrapper hace el centrado porque el
                `transform` del drag pisa cualquier translate de clase. */}
            <div className="pointer-events-none absolute left-[12%] top-[38%] z-20 -translate-x-1/2 -translate-y-1/2 md:left-[80%] md:top-[42%]">
              <motion.button
                type="button"
                // El libro también se arrastra: agarrar el sol mueve el sol y no la hoja.
                data-drag-handle
                drag
                dragConstraints={cardRef}
                dragElastic={0.1}
                dragMomentum={false}
                onPointerDown={() => {
                  dragged.current = false;
                }}
                onDrag={() => {
                  dragged.current = true;
                }}
                onClick={() => {
                  if (!dragged.current) setFlagOpen((v) => !v);
                }}
                aria-label={t('flagAria')}
                animate={{ width: flagOpen ? 104 : 56, height: flagOpen ? 104 : 56 }}
                whileDrag={{ scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="group pointer-events-auto relative flex cursor-grab touch-none items-center justify-center rounded-full border border-[#12100E]/25 leading-none transition-colors duration-300 hover:border-[#12100E] hover:bg-[#12100E]/10 focus-visible:border-[#12100E] active:cursor-grabbing"
              >
                {flagOpen ? (
                  <video
                    src="/argentina.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="none"
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <svg
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                    className="h-7 w-7 text-[#12100E]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  >
                    <circle cx="16" cy="16" r="5.4" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(0.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(22.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(45.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(67.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(90.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(112.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(135.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(157.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(180.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(202.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(225.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(247.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(270.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(292.5 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(315.0 16 16)" />
                    <line x1="16" y1="7.6" x2="16" y2="2.2" transform="rotate(337.5 16 16)" />
                  </svg>
                )}
                <span className="pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.12em] text-[#12100E] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-[9px]">
                  {t('flagLabel')}
                </span>
              </motion.button>
            </div>

          </div>

          <div className="relative flex flex-1 items-center">
            <h1 className="font-serif text-[clamp(2rem,min(7.2cqw,13.4cqh),6rem)] font-normal leading-[1.04] tracking-[-0.04em] text-[#12100E]">
              {lines.map((line, i) => (
                <span
                  key={line}
                  data-piece
                  className={cn('md:block md:w-fit', i % 2 === 1 && 'md:ml-[clamp(28px,5cqw,76px)]')}
                >
                  {line}{' '}
                </span>
              ))}
            </h1>
          </div>
        </div>
    </section>
  );
}
