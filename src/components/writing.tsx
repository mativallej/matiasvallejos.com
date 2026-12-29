import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

type FeaturedPost = {
  slug: string
  title: string
  description: string
  date: string
  tags: string[]
}

/**
 * El blog, a sangre y en cards de texto.
 *
 * Sin imágenes a propósito: el título y la bajada alcanzan, y sólo 2 de 16
 * posts tienen cover, así que una grilla mixta quedaba despareja.
 *
 * Todas las cards miden lo mismo: ninguna destacada, ninguna a dos columnas.
 *
 * Antes era una lista de filas con borde inferior dentro de un contenedor de
 * 1080px, todas del mismo tamaño.
 */
export function Writing({ posts }: { posts: FeaturedPost[] }) {
  const t = useTranslations("Writing")
  const tProducts = useTranslations("Products")
  // El string compartido ya trae la flecha; acá va suelta en la línea de abajo.
  const viewAll = t("viewAll").replace("→", "").trim()

  return (
    <section
      id="writing"
      data-surface="light"
      className="bg-[#FAFAF9] px-2 py-12 md:px-3 md:py-16"
    >
      {/* Mismo contenedor que el resto de los títulos de sección. */}
      <div className="mx-auto mb-9 max-w-[1080px] md:mb-12">
        <h2 className="font-serif text-[22px] leading-[1.2] tracking-[-0.02em] text-[#12100E] md:text-[26px]">
          {t("title")}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-3 lg:auto-rows-[300px] lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/${post.slug}`}
            className="group flex aspect-[4/3] flex-col justify-end gap-2 bg-[#EFEDEA] p-5 transition-colors duration-300 hover:bg-[#E7E4E0] md:p-6 lg:aspect-auto"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560]">
              {post.date}
            </span>
            <span className="font-serif text-[21px] leading-[1.15] tracking-[-0.02em] text-[#12100E] md:text-[25px]">
              {post.title}
            </span>
            <span className="line-clamp-3 text-[14px] leading-snug text-[#57534E]">
              {post.description}
            </span>
          </Link>
        ))}

        {/* La misma pieza que el "ver todos" de proyectos: una card del layout,
            con el título abajo a la izquierda. Suelto como barra quedaba raro. */}
        <Link
          href="/blog"
          className="group flex aspect-[4/3] flex-col justify-end gap-2 bg-[#EFEDEA] p-5 transition-colors duration-300 hover:bg-[#E7E4E0] md:p-6 lg:aspect-auto"
        >
          <span className="font-serif text-[21px] leading-tight text-[#12100E] md:text-[25px]">
            {viewAll}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] transition-colors duration-200 group-hover:text-[#12100E]">
            {tProducts("more")}
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
        </Link>
      </div>
    </section>
  )
}
