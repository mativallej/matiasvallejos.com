/** La flecha de los links que salen del sitio. Es un dibujo y no el carácter «↗» porque
 *  iOS lo cambia por su emoji azul. Mide y se pinta como la letra que tiene al lado. */
export function ArrowOut() {
  return (
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      className="inline-block size-[0.6em] align-baseline"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 9 9 1M2.8 1H9v6.2" />
    </svg>
  )
}
