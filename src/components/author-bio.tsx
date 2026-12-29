import Image from "next/image"
import { Link } from "@/i18n/navigation"

type Props = {
  locale: string
}

export function AuthorBio({ locale }: Props) {
  const isEs = locale === "es"
  return (
    <aside
      // Mirrors the post body width so the bio sits flush with the article column.
      className="mt-14 border-t border-[#12100E]/10 pt-8"
      aria-label={isEs ? "Sobre el autor" : "About the author"}
    >
      <div className="flex items-start gap-4">
        {/* Fixed-size circular frame: the image fills it and is clipped by
            overflow-hidden, so the 3:4 portrait always renders as a true circle
            regardless of Preflight's `img { height: auto }`. */}
        <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full border border-[#12100E]/15">
          <Image
            src="/images/me.webp"
            alt="Matias Vallejos"
            fill
            sizes="56px"
            className="object-cover object-top"
          />
        </div>
        <div className="flex flex-col gap-2 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-mono text-caption text-[#6B6560] uppercase tracking-[0.08em]">
              {isEs ? "Escrito por" : "Written by"}
            </span>
            <Link
              href="/about"
              className="text-body font-semibold text-[#12100E] hover:text-[#B84D1E] transition-colors"
            >
              Matias Vallejos
            </Link>
          </div>
          <p className="text-body-sm text-[#57534E] leading-relaxed">
            {isEs
              ? "Founder @ Tegu — de 0 a 5.020 usuarios, bootstrap, desde Córdoba. Co-fundé Docta Valley (+300 builders) y publico open source."
              : "Founder @ Tegu — 0 to 5,020 users, bootstrapped, from Córdoba. Co-founded Docta Valley (300+ builders) and ship open source."}
          </p>
          <div className="flex items-center gap-4 mt-1 font-mono text-caption text-[#6B6560]">
            <a
              href="https://x.com/mativallej_"
              target="_blank"
              rel="noopener noreferrer me"
              className="hover:text-[#12100E] transition-colors"
            >
              X / Twitter
            </a>
            <a
              href="https://github.com/mativallej"
              target="_blank"
              rel="noopener noreferrer me"
              className="hover:text-[#12100E] transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/mativallej/"
              target="_blank"
              rel="noopener noreferrer me"
              className="hover:text-[#12100E] transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </aside>
  )
}
