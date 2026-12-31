import { notFound } from "next/navigation"

// Sin esta ruta, una dirección de dos o más tramos que no existe no entra en `[locale]` y
// Next muestra su propio 404 en vez del nuestro.
export default function Rest() {
  notFound()
}
