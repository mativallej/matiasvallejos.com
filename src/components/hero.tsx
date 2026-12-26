'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Building } from './building';
import { SocialLinks } from './social-links';
import { type WritingEntry } from './writing-card';

export function Hero({ writing }: { writing: WritingEntry[] }) {
  const t = useTranslations('Hero');
  const [longOpen, setLongOpen] = useState(false);

  return (
    <section
      id="about"
      className="px-4 lg:px-8 pt-10 pb-6 md:pt-14 md:pb-4 max-w-[1080px] mx-auto flex flex-col md:min-h-[calc(100svh-3rem)]"
    >
      <div className="max-w-[760px] flex flex-col gap-7 md:gap-9 md:flex-1 md:justify-center md:py-10">
        {/* Saludo: avatar + nombre a la izquierda, estado a la derecha */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                // Easter egg: la bandera flotante salta arriba del cursor.
                window.dispatchEvent(
                  new CustomEvent('flag-to-cursor', {
                    detail: { x: e.clientX, y: e.clientY },
                  }),
                );
              }}
              aria-label="Mover la bandera de Argentina acá"
              className="relative h-11 w-11 md:h-12 md:w-12 rounded-full overflow-hidden border border-[#3D3935]/60 shrink-0 cursor-pointer group"
            >
              <Image
                src="/images/me.webp"
                alt="Matias Vallejos"
                fill
                priority
                sizes="48px"
                className="object-cover object-center scale-125 transition-transform duration-500 group-hover:scale-[1.4]"
              />
            </button>
            <p className="font-mono text-[13px] md:text-[14px] text-[#A8A29E]">
              {t('greeting')} <span className="text-[#FAFAF9] font-semibold">Mati</span>
            </p>
          </div>

          <span className="inline-flex items-center gap-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.08em] text-[#99938D]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3B86C]" aria-hidden="true" />
            {t('status')}
          </span>
        </div>

        {/* Identidad: la frase corta es el titular */}
        <div className="flex flex-col gap-4">
          <h1 className="font-serif text-[28px] sm:text-[38px] md:text-[48px] font-normal leading-[1.14] tracking-[-0.03em] text-balance">
            <span className="text-[#FAFAF9]">{t('identityShort')}</span>{' '}
            <span className="text-[#8A857F]">{t('identityShortTail')}</span>
          </h1>

          <div>
            <button
              type="button"
              onClick={() => setLongOpen((v) => !v)}
              aria-expanded={longOpen}
              aria-controls="identity-long"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors cursor-pointer"
            >
              {longOpen ? t('ctaLongExpanded') : t('ctaLong')}
              <motion.span
                animate={{ rotate: longOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="inline-block"
                aria-hidden="true"
              >
                ↓
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {longOpen && (
                <motion.div
                  id="identity-long"
                  key="identity-long"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 border-l border-[#3D3935] pl-4 flex flex-col items-start gap-3">
                    <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E]">
                      {t('identityLong')}
                    </p>
                    {/* El que abre la versión larga es el que más chances tiene de
                        querer /about, que es la página que describe a la persona. */}
                    <Link
                      href="/about"
                      className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8A857F] hover:text-[#FAFAF9] transition-colors"
                    >
                      {t('ctaAbout')}
                      <span
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      >
                        →
                      </span>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Qué hago, en dos líneas */}
        <div className="flex flex-col gap-1.5">
          <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E]">
            {t.rich('tagline', {
              tegu: (chunks) => (
                <a
                  href="https://tegu.ar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FAFAF9] underline underline-offset-4 decoration-1 decoration-[#8A857F] hover:text-[#FB923C] hover:decoration-[#FB923C] transition-colors"
                >
                  {chunks}
                </a>
              ),
              docta: (chunks) => (
                <a
                  href="https://doctavalley.com.ar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FAFAF9] underline underline-offset-4 decoration-1 decoration-[#8A857F] hover:text-[#FB923C] hover:decoration-[#FB923C] transition-colors"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E]">
            {t.rich('taglineWriting', {
              blog: (chunks) => (
                <Link
                  href="/blog"
                  className="text-[#FAFAF9] underline underline-offset-4 decoration-1 decoration-[#8A857F] hover:text-[#FB923C] hover:decoration-[#FB923C] transition-colors"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>

        {/* CTA: una acción primaria, una secundaria */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href="https://tegu.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 font-mono text-[13px] font-semibold uppercase tracking-[0.04em] bg-[#FB923C] text-[#080706] px-5 py-3 rounded-md hover:bg-[#E8742A] transition-colors duration-200"
          >
            {t('ctaPrimary')}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </a>
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-[0.04em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
          >
            {t('ctaSecondary')}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        {/* Redes: peso mínimo, sin caja. Al lado, la puerta al Wrapped del año. */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <SocialLinks />
          <Link
            href="/wrapped-2026"
            className="group inline-flex items-center gap-2 font-mono text-[13px] text-[#FB923C] hover:text-[#FDBA74] transition-colors"
          >
            <span aria-hidden="true">▶</span>
            {t('wrapped')}
          </Link>
        </div>
      </div>

      {/* Las cards se anclan al bottom del fold */}
      <div className="mt-10 md:mt-0">
        <Building writing={writing} />
      </div>
    </section>
  );
}
