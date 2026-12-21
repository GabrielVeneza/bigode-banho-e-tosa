/** Dados fixos do pet shop (fictício, feito como demonstração). */

export const shop = {
  name: 'Bigode Banho e Tosa',
  short: 'Bigode',
  neighborhood: 'Vila Isabel',
  city: 'Rio de Janeiro',
  address: 'Rua fictícia, 28 · Vila Isabel, Rio de Janeiro',
  /** Número da loja (DDI+DDD+número). Vazio = abre o WhatsApp para escolher o contato. */
  whatsapp: '',
  portfolio: 'https://github.com/GabrielVeneza',
}

export type Species = 'cao' | 'gato'

/** Porte do cão pelo peso; o gato vai pelo tipo de pelo. */
export type Size = 'P' | 'M' | 'G' | 'GG' | 'curto' | 'longo'

export const sizesFor: Record<Species, { id: Size; label: string; hint: string; blocks: number }[]> = {
  cao: [
    { id: 'P', label: 'P', hint: 'até 10 kg', blocks: 1 },
    { id: 'M', label: 'M', hint: '10 a 25 kg', blocks: 2 },
    { id: 'G', label: 'G', hint: '25 a 40 kg', blocks: 3 },
    { id: 'GG', label: 'GG', hint: '40 kg ou +', blocks: 4 },
  ],
  gato: [
    { id: 'curto', label: 'Pelo curto', hint: 'a maioria dos gatos', blocks: 1 },
    { id: 'longo', label: 'Pelo longo', hint: 'persa, maine coon…', blocks: 2 },
  ],
}

export type ServiceId = 'banho' | 'higienica' | 'completa'

export const services: { id: ServiceId; name: string; detail: string; species: Species[] }[] = [
  { id: 'banho', name: 'Banho', detail: 'Shampoo neutro, secagem, corte de unhas e limpeza de ouvido.', species: ['cao', 'gato'] },
  { id: 'higienica', name: 'Banho e tosa higiênica', detail: 'O banho, mais aparar barriga, patas e região íntima.', species: ['cao', 'gato'] },
  { id: 'completa', name: 'Banho e tosa completa', detail: 'O banho, mais tosa do corpo todo, na máquina ou na tesoura.', species: ['cao'] },
]

/** Preço (R$) e tempo (min) por porte e serviço. Valores de demonstração. */
export const table: Record<Size, Partial<Record<ServiceId, { price: number; minutes: number }>>> = {
  P: { banho: { price: 55, minutes: 60 }, higienica: { price: 70, minutes: 60 }, completa: { price: 95, minutes: 90 } },
  M: { banho: { price: 70, minutes: 60 }, higienica: { price: 90, minutes: 90 }, completa: { price: 120, minutes: 120 } },
  G: { banho: { price: 90, minutes: 90 }, higienica: { price: 115, minutes: 120 }, completa: { price: 150, minutes: 150 } },
  GG: { banho: { price: 120, minutes: 120 }, higienica: { price: 150, minutes: 150 }, completa: { price: 190, minutes: 180 } },
  curto: { banho: { price: 80, minutes: 60 }, higienica: { price: 100, minutes: 90 } },
  longo: { banho: { price: 95, minutes: 90 }, higienica: { price: 120, minutes: 120 } },
}

export const serviceName = (id: ServiceId) => services.find((s) => s.id === id)!.name
export const sizeLabel = (s: Size) =>
  s === 'curto' ? 'gato de pelo curto' : s === 'longo' ? 'gato de pelo longo' : `porte ${s}`
export const speciesOf = (s: Size): Species => (s === 'curto' || s === 'longo' ? 'gato' : 'cao')

/** Duas tosadoras trabalham em paralelo. */
export const groomers = [
  { id: 'rose', name: 'Rose' },
  { id: 'tiago', name: 'Tiago' },
]

export const SLOT = 30

/** Horário por dia da semana (0 = domingo). null = fechado. */
export const hours: Record<number, [string, string] | null> = {
  0: null,
  1: null,
  2: ['08:00', '18:00'],
  3: ['08:00', '18:00'],
  4: ['08:00', '18:00'],
  5: ['08:00', '18:00'],
  6: ['08:00', '16:00'],
}

/** Gatos só de manhã cedo, antes do movimento e do barulho dos secadores dos cães. */
export const CAT_LAST_START = '10:30'

/** Feriados em que a loja não abre (mês-dia). */
export const holidays: Record<string, string> = { '12-25': 'Natal', '01-01': 'Ano-novo' }

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export function whatsappLink(text: string, phone = shop.whatsapp) {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}
