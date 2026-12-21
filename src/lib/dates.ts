import { holidays, hours, SLOT } from './data'

/** Datas sempre como 'YYYY-MM-DD' no fuso local. */
export const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export const todayKey = () => toKey(new Date())
export const daysBetween = (a: string, b: string) => Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86400000)

export const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
export const toTime = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

/** '10:30' -> '10h30', '09:00' -> '9h' */
export const hh = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

export const holidayOf = (k: string) => holidays[k.slice(5)] as string | undefined
export const isOpen = (k: string) => hours[fromKey(k).getDay()] !== null && !holidayOf(k)

/** Todos os inícios de meia em meia hora do dia (fechado = []). */
export function dayStarts(k: string): string[] {
  const h = hours[fromKey(k).getDay()]
  if (!h || holidayOf(k)) return []
  const out: string[] = []
  for (let m = toMin(h[0]); m < toMin(h[1]); m += SLOT) out.push(toTime(m))
  return out
}

export const closingMin = (k: string) => {
  const h = hours[fromKey(k).getDay()]
  return h ? toMin(h[1]) : 0
}

/** Próximos n dias com a loja aberta, a partir de hoje. */
export function nextOpenDays(n: number, from = new Date()): string[] {
  const out: string[] = []
  for (let i = 0; out.length < n && i < 40; i++) {
    const k = toKey(addDays(from, i))
    if (isOpen(k)) out.push(k)
  }
  return out
}

const fmtWeek = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
const fmtLong = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

export const weekShort = (k: string) => fmtWeek.format(fromKey(k)).replace('.', '')
export const dayNum = (k: string) => String(fromKey(k).getDate()).padStart(2, '0')
export const ddmm = (k: string) => `${dayNum(k)}/${String(fromKey(k).getMonth() + 1).padStart(2, '0')}`
export const longDate = (k: string) => fmtLong.format(fromKey(k))

/** dd/mm/aa, para datas que precisam do ano. */
export const ddmmyy = (k: string) => `${k.slice(8, 10)}/${k.slice(5, 7)}/${k.slice(2, 4)}`
