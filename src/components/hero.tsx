'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from '@/components/locale-switcher';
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
 */
/** El mismo set que el navbar global, recortado a lo que entra en el fold. */
const heroNav = [
  { key: 'products', href: '/crafts' },
  { key: 'blog', href: '/blog' },
  { key: 'reflexiones', href: '/reflexiones' },
  { key: 'about', href: '/about' },
] as const;

/**
 * La hora de Córdoba. Se resuelve recién en el cliente: renderizarla en el
 * servidor daría una hora distinta a la del navegador y rompería la hidratación.
 * El guion mantiene el ancho mientras tanto, así que no hay salto de layout.
 */
function CordobaClock({ label }: { label: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat('es-AR', {
      timeZone: 'America/Argentina/Cordoba',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col gap-1 text-center md:text-right">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#57534E]">
        {label}
      </span>
      <span className="font-mono text-[13px] tabular-nums tracking-[0.04em] text-[#12100E]">
        {time ?? '--:--'}
      </span>
    </div>
  );
}

export function Hero() {
  const t = useTranslations('Hero');
  const tLauncher = useTranslations('Launcher');
  const tNav = useTranslations('Navbar');
  const lines = t.raw('sentenceLines') as string[];
  const [flagOpen, setFlagOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Mismo guard que el sol: un arrastre termina en `click` y no tiene que
  // disparar la reproducción.
  const draggedSong = useRef(false);
  // El arrastre se limita a la tarjeta y no al disco: el disco se corta contra
  // el borde, así que constreñirlo ahí dejaría soltar el sol en la parte oculta.
  const cardRef = useRef<HTMLDivElement>(null);
  // Un arrastre termina en `click`; sin esto, mover el sol abriría el video.
  const dragged = useRef(false);

  return (
    <section id="about" data-surface="light">
        <div ref={cardRef}
          className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#FAFAF9] px-6 py-7 sm:px-9 md:px-[clamp(40px,5vw,72px)] md:py-10">
          {/* El navbar global se esconde mientras se ve el hero: acá adentro la
              tarjeta lleva su propia barra, que es como está en el artboard. */}
          <div className="relative z-30 flex justify-end">
            <LocaleSwitcher light />
          </div>

          {/* El disco se recorta contra el borde de la tarjeta (overflow-hidden),
              así que nunca puede generar scroll horizontal. */}
          <div className="pointer-events-none absolute left-[34%] top-[10%] aspect-square w-[min(108vw,780px)] rounded-full bg-[#FB923C] sm:left-[36%] sm:top-[10%] md:left-[38%] md:top-[6%] md:w-[min(92vw,780px)]">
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

            {/* El crédito, centrado contra el pie del disco. En mobile ese punto
                cae encima del titular, así que ahí baja al pie de la tarjeta. */}
            <a
              href="https://rauno.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto absolute left-1/2 top-[88%] z-20 hidden -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[9px] lowercase tracking-[0.06em] text-[#12100E] underline decoration-[#12100E]/30 underline-offset-[3px] transition-colors hover:decoration-[#12100E] md:block"
            >
              inspired by rauno.me
            </a>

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

            {/* Satélite 5 — el disco. Gira sólo mientras suena, así el estado
                se ve sin leer nada. El audio va con `preload="none"`: son 5,7 MB
                y no tienen por qué bajar si nadie lo toca. */}
            <div className="pointer-events-none absolute left-[30%] top-[42%] z-20 -translate-x-1/2 -translate-y-1/2 md:left-[58%] md:top-[30%]">
            <motion.button
              type="button"
              drag
              dragConstraints={cardRef}
              dragElastic={0.1}
              dragMomentum={false}
              onPointerDown={() => {
                draggedSong.current = false;
              }}
              onDrag={() => {
                draggedSong.current = true;
              }}
              whileDrag={{ scale: 1.1 }}
              animate={{ scale: playing ? 1.25 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              onClick={() => {
                if (draggedSong.current) return;
                const el = audioRef.current;
                if (!el) return;
                if (el.paused) {
                  void el.play();
                  setPlaying(true);
                } else {
                  el.pause();
                  setPlaying(false);
                }
              }}
              aria-label={t('songAria')}
              aria-pressed={playing}
              className="group pointer-events-auto relative flex h-14 w-14 cursor-grab touch-none items-center justify-center rounded-full border border-[#12100E]/25 transition-colors duration-300 hover:border-[#12100E] hover:bg-[#12100E]/10 focus-visible:border-[#12100E] active:cursor-grabbing"
            >
              {/* La onda: dos anillos que salen del disco mientras suena. */}
              {playing ? (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 animate-ping rounded-full border border-[#12100E]/40 [animation-duration:1.8s]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 animate-ping rounded-full border border-[#12100E]/25 [animation-duration:2.6s]"
                  />
                </>
              ) : null}
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={`relative h-7 w-7 text-[#12100E] ${
                  playing ? 'animate-spin [animation-duration:3.5s]' : ''
                }`}
              >
                <circle cx="12" cy="12" r="11" fill="currentColor" />
                <circle cx="12" cy="12" r="7.6" fill="none" stroke="#FB923C" strokeOpacity="0.5" strokeWidth="0.7" />
                <circle cx="12" cy="12" r="5.2" fill="none" stroke="#FB923C" strokeOpacity="0.35" strokeWidth="0.7" />
                <circle cx="12" cy="12" r="2.7" fill="#FAFAF9" />
                <circle cx="12" cy="12" r="0.8" fill="currentColor" />
              </svg>
              <span className="pointer-events-none absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-[0.12em] text-[#12100E] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 md:text-[9px]">
                {t('songLabel')}
              </span>
            </motion.button>
            </div>

            <audio
              ref={audioRef}
              src="/audio/bad-dreams.m4a"
              preload="none"
              onEnded={() => setPlaying(false)}
              onPause={() => setPlaying(false)}
              onPlay={() => setPlaying(true)}
            />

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
            <h1 className="font-serif text-[clamp(2rem,7.2vw,6rem)] font-normal leading-[1.04] tracking-[-0.04em] text-[#12100E]">
              {lines.map((line, i) => (
                <span
                  key={line}
                  className={cn('md:block', i % 2 === 1 && 'md:pl-[clamp(28px,5vw,76px)]')}
                >
                  {line}{' '}
                </span>
              ))}
            </h1>
          </div>

          {/* Tres columnas en md para que el crédito caiga centrado en la tarjeta
              sin depender del ancho del estado. En mobile se apilan centrados. */}
          <div className="relative grid grid-cols-1 justify-items-center gap-4 pt-8 font-mono text-[10px] uppercase leading-none tracking-[0.16em] text-[#1C1917] md:flex md:items-end md:justify-between md:gap-7">
            <nav aria-label="Hero" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {heroNav.map((link) => (
                <Link
                  key={link.key}
                  href={link.href}
                  className="transition-colors duration-200 hover:text-[#B84D1E]"
                >
                  {tNav(link.key)}
                </Link>
              ))}
            </nav>

            <a
              href="https://rauno.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap font-mono text-[9px] lowercase tracking-[0.06em] underline decoration-[#12100E]/25 underline-offset-[3px] transition-colors hover:decoration-[#12100E] md:hidden"
            >
              inspired by rauno.me
            </a>

            <CordobaClock label={t('clockLabel')} />
          </div>
        </div>
    </section>
  );
}
