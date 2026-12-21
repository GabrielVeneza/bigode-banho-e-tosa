/**
 * Pets, vacinas e agendamentos.
 *
 * MODO DEMONSTRAÇÃO: tudo fica no localStorage do navegador e começa com dados
 * de exemplo (tutores e telefones inventados). Trocar por um banco real
 * (ex.: Supabase) mexe só neste arquivo.
 */
import { useSyncExternalStore } from 'react'
import { CAT_LAST_START, groomers, speciesOf, table, type ServiceId, type Size, type Species } from './data'
import { addDays, closingMin, dayStarts, daysBetween, toKey, toMin, todayKey } from './dates'

export type Status = 'agendado' | 'no-banho' | 'secando' | 'pronto' | 'entregue' | 'cancelado'

/** A ordem do dia de um pet: cada um avança para o seguinte. */
export const flow: Status[] = ['agendado', 'no-banho', 'secando', 'pronto', 'entregue']

export const statusLabel: Record<Status, string> = {
  agendado: 'Agendado',
  'no-banho': 'No banho',
  secando: 'Secando',
  pronto: 'Pronto',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
}

export type Vaccine = { name: string; applied: string; next: string; lot: string }

export type Pet = {
  id: string
  name: string
  species: Species
  size: Size
  breed: string
  tutor: string
  phone: string
  notes: string
  vaccines: Vaccine[]
  /** de quantos em quantos dias o pet costuma voltar para o banho */
  every: number
}

export type Booking = {
  id: string
  petId: string
  date: string
  time: string
  service: ServiceId
  groomer: string
  status: Status
  source: 'site' | 'balcao'
}

type State = { pets: Pet[]; bookings: Booking[]; reminded: Record<string, string> }

const KEY = 'bigode:v1'

/* ---------- dados de exemplo ---------- */

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

const demoPets: Omit<Pet, 'id' | 'vaccines' | 'phone' | 'every'>[] = [
  { name: 'Pipoca', species: 'cao', size: 'M', breed: 'Vira-lata caramelo', tutor: 'Ana Ribeiro', notes: 'Medrosa com secador: secar na toalha primeiro.' },
  { name: 'Thor', species: 'cao', size: 'GG', breed: 'Pastor-alemão', tutor: 'Marcos Lima', notes: 'Pelo duplo: escovar antes do banho.' },
  { name: 'Mel', species: 'cao', size: 'P', breed: 'Shih-tzu', tutor: 'Cláudia Souza', notes: 'Tosa bebê. Laço vermelho.' },
  { name: 'Simba', species: 'gato', size: 'curto', breed: 'Gato SRD laranja', tutor: 'Júlia Costa', notes: 'Vem na caixa de transporte. Não gosta de barulho.' },
  { name: 'Paçoca', species: 'cao', size: 'M', breed: 'Beagle', tutor: 'Roberto Alves', notes: '' },
  { name: 'Luna', species: 'cao', size: 'G', breed: 'Golden retriever', tutor: 'Fernanda Rocha', notes: 'Alergia a shampoo com perfume.' },
  { name: 'Frida', species: 'gato', size: 'longo', breed: 'Persa', tutor: 'Helena Martins', notes: 'Desembolar com calma; só tosa higiênica.' },
  { name: 'Bolinha', species: 'cao', size: 'P', breed: 'Lhasa apso', tutor: 'Dona Célia Gomes', notes: 'Idoso, 14 anos. Banho rápido.' },
  { name: 'Chico', species: 'cao', size: 'M', breed: 'Bulldog francês', tutor: 'Pedro Carvalho', notes: 'Limpar as dobrinhas do rosto.' },
  { name: 'Amora', species: 'cao', size: 'P', breed: 'Poodle', tutor: 'Beatriz Ferreira', notes: 'Tosa na tesoura.' },
  { name: 'Zeca', species: 'cao', size: 'G', breed: 'Labrador', tutor: 'Luiz Almeida', notes: '' },
  { name: 'Mia', species: 'gato', size: 'curto', breed: 'Siamês', tutor: 'Renata Dias', notes: 'Morde se segurar pela nuca.' },
  { name: 'Fred', species: 'cao', size: 'P', breed: 'Yorkshire', tutor: 'Carla Nunes', notes: '' },
  { name: 'Nina', species: 'cao', size: 'M', breed: 'Border collie', tutor: 'Tatiana Lopes', notes: 'Agitada: chegar 10 min antes.' },
  { name: 'Sushi', species: 'gato', size: 'longo', breed: 'Maine coon', tutor: 'Diego Moura', notes: '' },
  { name: 'Tobias', species: 'cao', size: 'GG', breed: 'São-bernardo', tutor: 'Sérgio Pinto', notes: 'Precisa de dois para levantar na mesa.' },
  { name: 'Belinha', species: 'cao', size: 'P', breed: 'Maltês', tutor: 'Vera Lúcia Araújo', notes: '' },
  { name: 'Bob', species: 'cao', size: 'M', breed: 'Cocker spaniel', tutor: 'Gustavo Reis', notes: 'Ouvidos sensíveis.' },
]

const dogVaccines = ['V10', 'Antirrábica', 'Gripe canina', 'Giárdia']
const catVaccines = ['Quádrupla felina (V4)', 'Antirrábica']

function seed(): State {
  const r = rng(2809)
  const today = new Date()
  const pets: Pet[] = demoPets.map((p, i) => {
    const names = p.species === 'cao' ? dogVaccines.slice(0, 2 + (i % 3)) : catVaccines
    const vaccines = names.map((name) => {
      // aplicadas entre 10 e 13 meses atrás: algumas vencidas, outras vencendo
      const applied = toKey(addDays(today, -Math.floor(120 + r() * 265)))
      return {
        name,
        applied,
        next: toKey(addDays(new Date(applied + 'T12:00'), 365)),
        lot: `${String.fromCharCode(65 + Math.floor(r() * 6))}${Math.floor(1000 + r() * 8999)}`,
      }
    })
    return {
      ...p,
      id: `pet-${i + 1}`,
      phone: `(21) 90000-${String(Math.floor(r() * 9999)).padStart(4, '0')}`,
      vaccines,
      every: p.species === 'gato' ? 45 : p.size === 'P' ? 21 : 30,
    }
  })

  const bookings: Booking[] = []
  const now = today.getHours() * 60 + today.getMinutes()
  for (let d = -40; d <= 8; d++) {
    const key = toKey(addDays(today, d))
    const starts = dayStarts(key)
    if (!starts.length) continue
    const busy = d < 0 ? 0.42 : d === 0 ? 0.5 : Math.max(0.1, 0.4 - d * 0.05)
    for (const g of groomers) {
      for (const t of starts) {
        if (r() > busy) continue
        const pet = pets[Math.floor(r() * pets.length)]
        if (pet.species === 'gato' && toMin(t) > toMin(CAT_LAST_START)) continue
        const options = Object.keys(table[pet.size]) as ServiceId[]
        const service = options[Math.floor(r() * options.length)]
        const mins = table[pet.size][service]!.minutes
        if (toMin(t) + mins > closingMin(key)) continue
        if (bookings.some((b) => b.date === key && b.groomer === g.id && clash(b, toMin(t), mins, pets))) continue
        if (bookings.some((b) => b.date === key && b.petId === pet.id)) continue
        const start = toMin(t)
        let status: Status = 'agendado'
        if (d < 0) status = r() < 0.94 ? 'entregue' : 'cancelado'
        else if (d === 0) {
          if (start + mins + 60 <= now) status = 'entregue'
          else if (start + mins <= now) status = 'pronto'
          else if (start + mins / 2 <= now) status = 'secando'
          else if (start <= now) status = 'no-banho'
        }
        bookings.push({ id: `seed-${key}-${g.id}-${t}`, petId: pet.id, date: key, time: t, service, groomer: g.id, status, source: r() < 0.6 ? 'site' : 'balcao' })
      }
    }
  }
  return { pets, bookings, reminded: {} }
}

/* ---------- armazenamento ---------- */

// carregado no fim do arquivo, depois de todas as regras existirem
let state: State
const listeners = new Set<() => void>()

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as State
  } catch {
    // sem localStorage: segue em memória
  }
  return seed()
}

function commit(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // modo privado ou cota cheia: fica só em memória
  }
  listeners.forEach((l) => l())
}

export function useStore() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

export function resetDemo() {
  commit(seed())
}

/* ---------- regras ---------- */

export const minutesOf = (b: Pick<Booking, 'service'>, pet: Pick<Pet, 'size'>) => table[pet.size][b.service]?.minutes ?? 60

function clash(b: Booking, start: number, mins: number, pets: Pet[]) {
  if (b.status === 'cancelado') return false
  const pet = pets.find((p) => p.id === b.petId)
  const bStart = toMin(b.time)
  const bEnd = bStart + (pet ? minutesOf(b, pet) : 60)
  return start < bEnd && bStart < start + mins
}

export type SlotState = 'livre' | 'ocupado' | 'nao-cabe' | 'passou' | 'so-cao'

/** Situação de cada início de horário do dia para um porte e serviço. */
export function slotsFor(date: string, size: Size, service: ServiceId): { time: string; state: SlotState; groomer?: string }[] {
  const mins = table[size][service]?.minutes ?? 60
  const close = closingMin(date)
  const isToday = date === todayKey()
  const now = new Date().getHours() * 60 + new Date().getMinutes()
  const cat = speciesOf(size) === 'gato'
  return dayStarts(date).map((time) => {
    const start = toMin(time)
    if (isToday && start < now + 30) return { time, state: 'passou' as const }
    if (cat && start > toMin(CAT_LAST_START)) return { time, state: 'so-cao' as const }
    if (start + mins > close) return { time, state: 'nao-cabe' as const }
    const free = groomers.find((g) => !state.bookings.some((b) => b.date === date && b.groomer === g.id && clash(b, start, mins, state.pets)))
    return free ? { time, state: 'livre' as const, groomer: free.id } : { time, state: 'ocupado' as const }
  })
}

export type NewBooking = {
  petName: string
  species: Species
  size: Size
  tutor: string
  phone: string
  service: ServiceId
  date: string
  time: string
  /** o que o tutor contou sobre o bicho (opcional) */
  note?: string
}

/** Cria o agendamento (e a ficha do pet, se for a primeira vez). */
export function addBooking(n: NewBooking): Booking {
  const slot = slotsFor(n.date, n.size, n.service).find((s) => s.time === n.time && s.state === 'livre')
  const groomer = slot?.groomer ?? groomers[0].id
  const same = (p: Pet) =>
    p.name.trim().toLowerCase() === n.petName.trim().toLowerCase() && p.phone.replace(/\D/g, '') === n.phone.replace(/\D/g, '')
  let pet = state.pets.find(same)
  const pets = [...state.pets]
  if (!pet) {
    pet = {
      id: `pet-${Date.now()}`,
      name: n.petName.trim(),
      species: n.species,
      size: n.size,
      breed: n.species === 'gato' ? 'Gato' : 'Cão',
      tutor: n.tutor.trim(),
      phone: n.phone,
      notes: n.note?.trim() ?? '',
      vaccines: [],
      every: n.species === 'gato' ? 45 : 30,
    }
    pets.push(pet)
  } else if (n.note?.trim() && !pet.notes.includes(n.note.trim())) {
    // pet que já tem ficha: o recado do tutor entra nas observações
    const updated = { ...pet, notes: [pet.notes, n.note.trim()].filter(Boolean).join(' · ') }
    pets[pets.indexOf(pet)] = updated
    pet = updated
  }
  const booking: Booking = { id: `b-${Date.now()}`, petId: pet.id, date: n.date, time: n.time, service: n.service, groomer, status: 'agendado', source: 'site' }
  commit({ ...state, pets, bookings: [...state.bookings, booking] })
  return booking
}

export function setStatus(id: string, status: Status) {
  commit({ ...state, bookings: state.bookings.map((b) => (b.id === id ? { ...b, status } : b)) })
}

export function markReminded(key: string) {
  commit({ ...state, reminded: { ...state.reminded, [key]: todayKey() } })
}

export function updatePet(id: string, patch: Partial<Pet>) {
  commit({ ...state, pets: state.pets.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
}

/* ---------- leituras ---------- */

export function lastBath(s: State, petId: string): string | undefined {
  const today = todayKey()
  return s.bookings
    .filter((b) => b.petId === petId && b.status === 'entregue' && b.date <= today)
    .map((b) => b.date)
    .sort()
    .at(-1)
}

export function upcomingOf(s: State, petId: string): Booking | undefined {
  const today = todayKey()
  return s.bookings
    .filter((b) => b.petId === petId && b.date >= today && b.status !== 'cancelado' && b.status !== 'entregue')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
}

export type Reminder = {
  key: string
  pet: Pet
  kind: 'vacina' | 'banho'
  what: string
  due: string
  /** dias até vencer (negativo = vencido) */
  inDays: number
}

/** Vacinas vencendo em até 30 dias e banhos de retorno em até 7, sem agendamento marcado. */
export function remindersOf(s: State): Reminder[] {
  const today = todayKey()
  const out: Reminder[] = []
  for (const pet of s.pets) {
    for (const v of pet.vaccines) {
      const inDays = daysBetween(today, v.next)
      if (inDays <= 30) out.push({ key: `vac:${pet.id}:${v.name}:${v.next}`, pet, kind: 'vacina', what: v.name, due: v.next, inDays })
    }
    const last = lastBath(s, pet.id)
    if (last && !upcomingOf(s, pet.id)) {
      const due = toKey(addDays(new Date(last + 'T12:00'), pet.every))
      const inDays = daysBetween(today, due)
      if (inDays <= 7) out.push({ key: `banho:${pet.id}:${due}`, pet, kind: 'banho', what: 'Banho de retorno', due, inDays })
    }
  }
  return out.sort((a, b) => a.inDays - b.inDays)
}

state = load()
