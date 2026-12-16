'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Building } from './building';
import { type WritingEntry } from './writing-card';

const socialLinks = [
  {
    label: 'X / Twitter',
    href: 'https://x.com/mativallej_',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/mativallej',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/mativallej/',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/mativallej_',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
];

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

          <span className="inline-flex items-center gap-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#A3B86C]" aria-hidden="true" />
            {t('status')}
          </span>
        </div>

        {/* Identidad: la frase corta es el titular */}
        <div className="flex flex-col gap-4">
          <h1 className="font-serif text-[28px] sm:text-[38px] md:text-[48px] font-normal leading-[1.14] tracking-[-0.03em] text-balance">
            <span className="text-[#FAFAF9]">{t('identityShort')}</span>{' '}
            <span className="text-[#57534E]">{t('identityShortTail')}</span>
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
                      className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] hover:text-[#FAFAF9] transition-colors"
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
                  className="text-[#FAFAF9] hover:text-[#FB923C] transition-colors"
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
                  className="text-[#FAFAF9] hover:text-[#FB923C] transition-colors"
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

        {/* Redes: peso mínimo, sin caja */}
        <div className="flex items-center gap-4">
          {socialLinks.map((social, i) => (
            <motion.a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut', delay: 0.2 + i * 0.06 }}
              className="flex items-center justify-center text-[#57534E] hover:text-[#FAFAF9] transition-colors duration-200"
            >
              {social.icon}
            </motion.a>
          ))}
        </div>
      </div>

      {/* Las cards se anclan al bottom del fold */}
      <div className="mt-10 md:mt-0">
        <Building writing={writing} />
      </div>
    </section>
  );
}
