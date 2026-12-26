import type { ReactNode } from "react"

/**
 * Mi 2026 en trece tarjetas. Los datos son los del Wrapped que Matías declaró públicos
 * (docs/seo/DECISIONES.md, 2026-12-20) y son de 2026: no se actualizan solos.
 */
export type WrappedSlide = {
  /** El objeto 3D: `public/wrapped-2026/<key>.webp`, 16 vistas en una grilla de 4×4. */
  key: string
  /** Ancho y alto de una sola vista. */
  size: [number, number]
  tag: string
  top?: ReactNode
  bottom: ReactNode
}

export const WRAPPED_PATH = "/building-in-public"
/** Dónde están las imágenes, en `public/`. */
export const WRAPPED_ASSETS = "/wrapped-2026"
/** Su versión del tema de Luther Vandross, en su cuenta oficial: no está en Spotify. */
export const WRAPPED_SONG = {
  title: "Never Too Much",
  artist: "Teddy Swims",
  url: "https://soundcloud.com/teddyswims/never-too-much-luther-vandross-cover",
}

/** Cada palabra en su span, para que aparezcan de a una. */
const words = (text: string) =>
  text.split(" ").map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      {w}
    </span>
  ))

/** Una frase; `mute` va en gris, antes o después según `muteFirst`. */
function Q({ children, mute, muteFirst, small }: { children: string; mute?: string; muteFirst?: boolean; small?: boolean }) {
  const quiet = mute && <em>{words(mute)}</em>
  return (
    <h2 className={small ? "q sm" : "q"}>
      {muteFirst && <>{quiet} </>}
      {words(children)}
      {!muteFirst && quiet && <> {quiet}</>}
    </h2>
  )
}
const Low = ({ children }: { children: string }) => <p className="low q">{words(children)}</p>

const Stats = ({ items, four }: { items: [string, string, boolean?][]; four?: boolean }) => (
  <div className={four ? "st four" : "st"}>
    {items.map(([n, label, hot]) => (
      <p key={label}>
        <b className={hot ? "a" : undefined}>{n}</b>
        {label}
      </p>
    ))}
  </div>
)

export const wrapped2026: WrappedSlide[] = [
  {
    key: "cover",
    size: [469, 566],
    tag: "matías vallejos",
    bottom: (
      <>
        <Q mute="Y eso no depende de afuera.">Soy alguien que escribe, construye y aporta valor a la gente.</Q>
        <p className="low">mi 2026 en 60 segundos</p>
      </>
    ),
  },
  {
    key: "march",
    size: [324, 547],
    tag: "2 de marzo",
    top: <Q>Tegu salió a la calle.</Q>,
    bottom: (
      <>
        <div className="line">
          <svg viewBox="0 0 300 92" aria-hidden="true">
            <path className="ar" d="M8 84V73C40 68 70 52 100 47S230 12 292 6V84Z" />
            <path className="ln" pathLength="1" d="M8 73C40 68 70 52 100 47S230 12 292 6" />
            <circle cx="8" cy="73" r="4" />
            <circle cx="100" cy="47" r="4" />
            <circle cx="292" cy="6" r="5" />
          </svg>
          <div className="nums">
            <p><b>108</b>día 1</p>
            <p><b>397</b>día 10</p>
            <p><b className="a">843</b>fin de marzo</p>
          </div>
        </div>
        <Low>Sin pagar publicidad: boca a boca y Twitter.</Low>
      </>
    ),
  },
  {
    key: "users",
    size: [504, 528],
    tag: "mi número del año",
    top: <div className="big a" data-n="5020">5.020</div>,
    bottom: <Q small mute="y sin inversión externa.">personas en Tegu, con unos US$6.500</Q>,
  },
  {
    key: "net",
    size: [520, 501],
    tag: "tegu en diciembre",
    top: <Q>Lo que movió la red.</Q>,
    bottom: <Stats items={[["900+", "pedidos"], ["245", "profesionales", true], ["2", "ciudades"]]} />,
  },
  {
    key: "pivots",
    size: [404, 506],
    tag: "giros del año",
    top: <Q muteFirst mute="Cuatro veces me equivoqué,">y las cuatro di vuelta.</Q>,
    bottom: (
      <ul className="gir">
        <li>El Uber de los plomeros</li>
        <li>Paseadores de perros</li>
        <li>Todo por WhatsApp</li>
        <li>Suscripción mensual</li>
        <li>El perfil del trabajador</li>
      </ul>
    ),
  },
  {
    key: "press",
    size: [385, 487],
    tag: "prensa",
    top: <Q>Me vieron en la tele, en la radio y en los diarios.</Q>,
    bottom: (
      <>
        <ul className="med">
          {["Canal 10", "Cadena 3", "Perfil", "El Canciller", "Radio Continental", "iProUP"].map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <Low>Ninguna nota pagada.</Low>
      </>
    ),
  },
  {
    key: "voice",
    size: [503, 350],
    tag: "mi año en internet",
    top: (
      <>
        <div className="big a">3,19M</div>
        <p className="low">impresiones en X</p>
      </>
    ),
    bottom: (
      <Stats
        four
        items={[["4.630", "seguidores en X"], ["375K", "vistas en un post"], ["8.462", "commits en Tegu"], ["200+", "stars en GitHub"]]}
      />
    ),
  },
  {
    key: "docta",
    size: [470, 531],
    tag: "docta valley",
    top: <Q>La comunidad no paró de crecer.</Q>,
    bottom: (
      <>
        <div className="big a" data-n="300" data-s="+">300+</div>
        <Low>Una comunidad de builders y founders de Córdoba.</Low>
      </>
    ),
  },
  {
    key: "books",
    size: [503, 458],
    tag: "lo que escribí y leí",
    top: <Q>En diciembre liberé todas mis notas de libros.</Q>,
    bottom: (
      <Stats
        four
        items={[["16", "artículos largos"], ["757", "notas nuevas", true], ["59", "skills escritas"], ["6", "reflexiones"]]}
      />
    ),
  },
  {
    key: "people",
    size: [505, 359],
    tag: "la gente del año",
    bottom: <Q muteFirst mute="En un asado nadie te pregunta cuánto ganás.">Te preguntan cómo andás.</Q>,
  },
  {
    key: "craft",
    size: [518, 538],
    tag: "lo que decidí",
    // Lo que dicen las piezas del rompecabezas, para quien no ve la imagen.
    top: <p className="sr-only">Combinar producto, growth, marketing y tecnología.</p>,
    bottom: (
      <>
        <Q muteFirst mute="La programación siempre fue una herramienta.">Lo que importa es el impacto en la gente.</Q>
        <Low>Primero el usuario, después el código.</Low>
      </>
    ),
  },
  {
    key: "learn",
    size: [339, 507],
    tag: "lo que aprendí",
    bottom: <Q muteFirst mute="El principal producto de lo que aprendés">es lo que preferís hacer.</Q>,
  },
  {
    key: "mantra",
    size: [434, 523],
    tag: "mi mantra para 2027",
    bottom: (
      <>
        <Q mute="no desde el miedo.">Construyo desde la confianza,</Q>
        <Low>Cada obstáculo me muestra en quién me estoy convirtiendo.</Low>
      </>
    ),
  },
]
