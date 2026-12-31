/** Una nota del tablero. `x` e `y` van de 0 a 1: la posición sirve en cualquier pantalla. */
export type BoardNote = { id: number; text: string; sign: string; x_user: string; x: number; y: number; tint: number }

export const NOTE_MAX = 140
export const SIGN_MAX = 40
export const EMAIL_MAX = 254
export const isEmail = (v: string) => v.length <= EMAIL_MAX && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)
/** El usuario de X pelado, venga con arroba o pegado como link. Vacío si no es uno. */
export const xUser = (v: string) =>
  v.trim().match(/^(?:(?:https?:\/\/)?(?:www\.)?(?:x|twitter)\.com\/)?@?(\w{1,15})\/?(?:\?.*)?$/i)?.[1] ?? ""
export const TINTS = 4
