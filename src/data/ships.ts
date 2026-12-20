/**
 * Lo que lancé, del más nuevo al más viejo. Se muestra como el mazo interactivo de la
 * historia "Shipped" en `/building-in-public` (`src/components/bip/ship-stack.tsx`).
 *
 * Los textos (target, description, bullets) viven en `messages/{locale}.json`, bajo
 * `Ship.ships.<id>`. Cuando algo nuevo sale, va arriba de la lista.
 */
export type Ship = {
  id: string
  shippedAt: string
  link: string
  hasBullets?: boolean
  tagKey?: "tagOpenSource" | "tagMilestone" | "tagPress" | "tagBlog" | "tagUpdate"
}

export const SHIPS: Ship[] = [
  {
    id: "bip-template",
    // TODO: confirm the real launch date.
    shippedAt: "2026-08-25T10:00:00-03:00",
    link: "https://github.com/mativallej/building-in-public-template",
    tagKey: "tagOpenSource",
  },
  {
    id: "github-milestone-2026-08",
    // TODO: confirm the real date + exact star/follower counts.
    shippedAt: "2026-08-24T10:00:00-03:00",
    link: "https://github.com/mativallej",
    tagKey: "tagMilestone",
  },
  {
    id: "blog-equipo",
    shippedAt: "2026-08-26T10:00:00-03:00",
    link: "/un-equipo-no-se-busca",
    tagKey: "tagBlog",
  },
  {
    id: "tegu-update-2026-08",
    shippedAt: "2026-08-12T10:00:00-03:00",
    link: "https://tegu.ar/building-in-public",
    hasBullets: true,
    tagKey: "tagUpdate",
  },
  {
    id: "shipstats",
    shippedAt: "2026-05-13T22:00:00-03:00",
    link: "https://github.com/mativallej/shipstats",
    tagKey: "tagOpenSource",
  },
  {
    id: "tegu-update-2026-05",
    shippedAt: "2026-05-04T10:00:00-03:00",
    link: "https://x.com/mativallej_/status/2053943751014555800",
    hasBullets: true,
    tagKey: "tagUpdate",
  },
]
