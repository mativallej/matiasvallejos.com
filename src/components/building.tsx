'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ResultsCard, MakeItCard, PressStripCard } from './dashboard';
import { TeguTrendCard } from './tegu-trend-card';
import { WritingCard, type WritingEntry } from './writing-card';

const doctaImages = [
  '/images/projects/docta-valley/event-001.jpeg',
  '/images/projects/docta-valley/event-002.jpeg',
];

export function Building({ writing }: { writing: WritingEntry[] }) {
  const t = useTranslations('Building');
  const [doctaOpen, setDoctaOpen] = useState(false);
  const [doctaImageIndex, setDoctaImageIndex] = useState(0);

  useEffect(() => {
    if (!doctaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDoctaOpen(false);
      if (e.key === 'ArrowRight') setDoctaImageIndex((i) => (i + 1) % doctaImages.length);
      if (e.key === 'ArrowLeft') setDoctaImageIndex((i) => (i - 1 + doctaImages.length) % doctaImages.length);
    };
    window.addEventListener('keydown', onKey);
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [doctaOpen]);

  return (
    <div id="building" className="w-full">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2 md:col-span-2">
          <ResultsCard />
        </div>
        <div className="col-span-1 md:col-span-1">
          <MakeItCard />
        </div>
        <div className="col-span-1 md:col-span-1">
          <TeguTrendCard />
        </div>
        <button
          type="button"
          onClick={() => {
            setDoctaImageIndex(0);
            setDoctaOpen(true);
          }}
          className="relative w-full text-left rounded-2xl border border-[#3D3935]/60 p-4 pb-9 hover:border-[#57534E] transition-colors group flex flex-col items-start gap-2 min-h-[170px] overflow-hidden cursor-pointer"
        >
          <span className="font-serif text-[34px] md:text-[44px] leading-none tracking-tight text-[#F5E6B0]">
            +300
          </span>
          <p className="text-[13px] text-[#FAFAF9] leading-snug font-medium">{t('communityTitle')}</p>
          <Image
            src="/images/projects/docta-valley/logo.jpg"
            alt="Docta Valley"
            width={32}
            height={32}
            className="absolute bottom-3 right-4 h-7 w-7 rounded-full object-cover opacity-90"
          />
          <span className="absolute bottom-3 left-4 font-mono text-[10px] text-[#A8A29E] uppercase tracking-[0.08em]">
            {t('communityTag')}
          </span>
        </button>

        <div className="col-span-2 md:col-span-2">
          <PressStripCard />
        </div>
        <div className="col-span-2 md:col-span-2">
          <WritingCard entries={writing} />
        </div>
      </div>

      <AnimatePresence>
        {doctaOpen && (
          <motion.div
            key="docta-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDoctaOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Docta Valley"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[720px] rounded-2xl border border-[#3D3935] bg-[#0C0A09] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setDoctaOpen(false)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center text-[#FAFAF9] bg-[#080706]/70 hover:bg-[#080706] transition-colors cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <div className="relative aspect-[16/10] bg-[#080706]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={doctaImages[doctaImageIndex]}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={doctaImages[doctaImageIndex]}
                      alt={`Docta Valley event ${doctaImageIndex + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 720px"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {doctaImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setDoctaImageIndex((i) => (i - 1 + doctaImages.length) % doctaImages.length)}
                      aria-label="Previous image"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#080706]/60 hover:bg-[#080706] text-[#FAFAF9] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDoctaImageIndex((i) => (i + 1) % doctaImages.length)}
                      aria-label="Next image"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#080706]/60 hover:bg-[#080706] text-[#FAFAF9] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {doctaImages.length > 1 && (
                <div className="flex items-center gap-2 px-5 pt-4">
                  {doctaImages.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setDoctaImageIndex(i)}
                      aria-label={`Image ${i + 1}`}
                      className={`relative w-14 h-14 rounded-md overflow-hidden border transition-colors cursor-pointer ${
                        i === doctaImageIndex ? 'border-[#F5E6B0]' : 'border-[#3D3935] hover:border-[#57534E]'
                      }`}
                    >
                      <Image src={src} alt="" fill sizes="56px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 p-5">
                <div className="flex flex-col gap-1">
                  <span className="font-serif text-[28px] md:text-[32px] leading-none tracking-tight text-[#F5E6B0]">
                    +300
                  </span>
                  <p className="text-[13px] text-[#FAFAF9] leading-snug font-medium">{t('communityTitle')}</p>
                  <span className="font-mono text-[10px] text-[#A8A29E] uppercase tracking-[0.08em]">
                    {t('communityTag')}
                  </span>
                </div>
                <a
                  href="https://doctavalley.com.ar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.04em] bg-[#F5E6B0] text-[#080706] px-4 py-2.5 rounded-md hover:bg-[#E8D89E] transition-colors duration-200 self-start sm:self-end"
                >
                  doctavalley.com.ar
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
