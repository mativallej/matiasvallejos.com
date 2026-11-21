'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { track } from '@vercel/analytics';
import { Link } from '@/i18n/navigation';
import { PressStripCard } from './dashboard';

/*
 * Home for people arriving from the Instagram / TikTok bio link.
 * They came for a football story (or Mati's dad's), so the page has to
 * deliver that promise fast: who Mati is, the two stories, and two actions
 * (try Tegu · follow on TikTok). Founder-facing material lives in /founders.
 */

const TEGU_URL =
  'https://tegu.ar/?utm_source=matiasvallejos.com&utm_medium=referral&utm_campaign=home';
const TIKTOK_URL = 'https://www.tiktok.com/@matiteguapp';
const DAD_CAROUSEL_URL = 'https://www.instagram.com/p/DeNlWoclabh/';
const FOOTBALL_POST = '/blog/todo-es-imposible-hasta-que-salis-y-jugas';

function clickTrack(target: string) {
  try {
    track('home_cta', { target });
  } catch {
    // analytics is best-effort
  }
}

const icons = {
  tiktok: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  ),
  instagram: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  ),
  x: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  linkedin: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  arrow: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  ),
};

const socials = [
  { key: 'instagram', label: 'Instagram', href: 'https://instagram.com/mativallej_', icon: icons.instagram },
  { key: 'tiktok', label: 'TikTok', href: TIKTOK_URL, icon: icons.tiktok },
  { key: 'x', label: 'X', href: 'https://x.com/mativallej_', icon: icons.x },
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/mativallej/', icon: icons.linkedin },
] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: 'easeOut' as const, delay },
});

export function HomeHero() {
  const t = useTranslations('Home');

  return (
    <section className="px-4 lg:px-8 pt-4 pb-3 md:pt-16 max-w-[720px] mx-auto">
      <div className="grid grid-cols-2 gap-3">
        {/* Photo */}
        <motion.div
          {...fadeUp(0)}
          className="relative rounded-2xl border border-[#3D3935]/60 overflow-hidden bg-[#12100E] min-h-[190px] md:min-h-[260px]"
        >
          <Image
            src="/images/me.webp"
            alt="Matias Vallejos"
            fill
            priority
            sizes="(max-width: 768px) 50vw, 340px"
            className="object-cover object-center scale-125"
          />
        </motion.div>

        {/* Name + who I am + socials */}
        <motion.div
          {...fadeUp(0.05)}
          className="rounded-2xl border border-[#3D3935]/60 p-4 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-col gap-3">
            <h1 className="font-serif text-[28px] sm:text-[32px] md:text-[40px] font-bold text-white tracking-[-0.03em] leading-[1]">
              Matias
              <br />
              <span className="text-[#FB923C]">Vallejos</span>
            </h1>
            <div className="flex flex-col gap-0.5">
              <p className="font-mono text-[12px] md:text-[14px] text-[#A8A29E] tracking-wide">{t('roleLine1')}</p>
              <p className="font-mono text-[12px] md:text-[14px] text-[#A8A29E] tracking-wide">{t('roleLine2')}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            {socials.map((s) => (
              <a
                key={s.key}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                onClick={() => clickTrack(`social_${s.key}`)}
                className="flex items-center justify-center w-8 h-8 rounded-lg border border-[#3D3935]/60 text-[#A8A29E] hover:text-white hover:border-[#57534E] transition-colors"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </motion.div>

        {/* One-line promise */}
        <motion.div
          {...fadeUp(0.1)}
          className="col-span-2 rounded-2xl border border-[#3D3935]/60 p-5 flex flex-col gap-3"
        >
          <p className="font-serif text-[21px] md:text-[26px] text-[#FAFAF9] leading-[1.3] tracking-[-0.01em]">
            {t('promise')}
          </p>
          <p className="text-[14px] md:text-[15px] text-[#A8A29E] leading-relaxed">{t('promiseSub')}</p>
        </motion.div>

        {/* The two actions, same weight */}
        <motion.a
          {...fadeUp(0.15)}
          href={TEGU_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => clickTrack('tegu')}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#A3B86C] text-[#080706] font-mono text-[13px] font-semibold uppercase tracking-[0.04em] px-3 py-4 hover:brightness-110 transition"
        >
          {t('ctaTegu')}
          {icons.arrow}
        </motion.a>
        <motion.a
          {...fadeUp(0.18)}
          href={TIKTOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => clickTrack('tiktok')}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#FB923C] text-[#080706] font-mono text-[13px] font-semibold uppercase tracking-[0.04em] px-3 py-4 hover:bg-[#E8742A] transition-colors"
        >
          {icons.tiktok}
          {t('ctaFollow')}
        </motion.a>
      </div>
    </section>
  );
}

type Story = {
  key: 'football' | 'dad' | 'tegu';
  href: string;
  external: boolean;
  image?: string;
};

const stories: Story[] = [
  {
    key: 'football',
    href: FOOTBALL_POST,
    external: false,
    image: '/images/blog/todo-es-imposible-hasta-que-salis-y-jugas/02-rafaela-con-la-pelota.webp',
  },
  { key: 'dad', href: DAD_CAROUSEL_URL, external: true },
  {
    key: 'tegu',
    href: TEGU_URL,
    external: true,
    image: '/images/blog/todo-es-imposible-hasta-que-salis-y-jugas/09-hoy-cafe.webp',
  },
];

function StoryCard({ story, index }: { story: Story; index: number }) {
  const t = useTranslations('Home.stories');
  const className =
    'group flex h-full flex-col overflow-hidden rounded-2xl border border-[#3D3935]/60 hover:border-[#57534E] transition-colors';

  const body = (
    <>
      {story.image && (
        <div className="relative aspect-[16/9] bg-[#12100E]">
          <Image
            src={story.image}
            alt={t(`${story.key}.alt`)}
            fill
            sizes="(max-width: 768px) 100vw, 680px"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="font-mono text-[10px] text-[#FB923C] uppercase tracking-[0.08em]">
          {t(`${story.key}.tag`)}
        </span>
        <h3 className="font-serif text-[19px] md:text-[22px] text-[#FAFAF9] leading-[1.3] tracking-[-0.01em]">
          {t(`${story.key}.title`)}
        </h3>
        <p className="text-[14px] text-[#A8A29E] leading-relaxed">{t(`${story.key}.desc`)}</p>
        <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FAFAF9] group-hover:text-[#FB923C] transition-colors">
          {t(`${story.key}.cta`)}
          {story.external ? icons.arrow : <span aria-hidden="true">→</span>}
        </span>
      </div>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, ease: 'easeOut', delay: index * 0.05 }}
    >
      {story.external ? (
        <a
          href={story.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => clickTrack(`story_${story.key}`)}
          className={className}
        >
          {body}
        </a>
      ) : (
        <Link href={story.href} onClick={() => clickTrack(`story_${story.key}`)} className={className}>
          {body}
        </Link>
      )}
    </motion.div>
  );
}

export function HomeStories() {
  const t = useTranslations('Home');

  return (
    <section className="px-4 lg:px-8 py-6 max-w-[720px] mx-auto">
      <h2 className="font-mono text-[11px] text-[#A8A29E] uppercase tracking-[0.08em] mb-3 px-1">
        {t('storiesTitle')}
      </h2>
      <div className="flex flex-col gap-3">
        {stories.map((story, i) => (
          <StoryCard key={story.key} story={story} index={i} />
        ))}
      </div>
      <div className="mt-3">
        <PressStripCard href="/press" label={t('pressTag')} />
      </div>
    </section>
  );
}

export function HomeFounders() {
  const t = useTranslations('Home.founders');
  const links = [
    { href: '/founders', label: t('linkBuilder') },
    { href: '/blog', label: t('linkBlog') },
    { href: '/projects', label: t('linkProjects') },
  ] as const;

  return (
    <section className="px-4 lg:px-8 pt-2 pb-12 max-w-[720px] mx-auto">
      <div className="rounded-2xl border border-[#3D3935]/60 p-5 flex flex-col gap-3">
        <span className="font-mono text-[10px] text-[#A8A29E] uppercase tracking-[0.08em]">{t('tag')}</span>
        <p className="text-[14px] md:text-[15px] text-[#FAFAF9] leading-relaxed">{t('text')}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => clickTrack(`founders${l.href.replace('/', '_')}`)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-[#A8A29E] border border-[#3D3935] px-3 py-2 rounded-md hover:text-white hover:border-[#57534E] transition-colors"
            >
              {l.label} →
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
