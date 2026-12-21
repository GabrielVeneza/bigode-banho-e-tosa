import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { brl, groomers, serviceName, shop, sizeLabel, table, whatsappLink } from '../lib/data'
import { addDays, daysBetween, ddmm, fromKey, hh, longDate, nextOpenDays, toKey, toMin, toTime, todayKey, weekShort } from '../lib/dates'

/** Dia de trabalho: hoje, ou o próximo dia em que a loja abre. */
const workDay = () => nextOpenDays(1)[0]
import {
  flow,
  lastBath,
  markReminded,
  minutesOf,
  remindersOf,
  resetDemo,
  setStatus,
  statusLabel,
  upcomingOf,
  updatePet,
  useStore,
  type Booking,
  type Pet,
  type Reminder,
  type Status,
} from '../lib/store'
import { Mark } from '../site/Mark'
import './painel.css'

const waTo = (phone: string, text: string) => whatsappLink(text, `55${phone.replace(/\D/g, '')}`)
const first = (name: string) => name.replace(/^Dona\s+/, '').split(' ')[0]
const nextAction: Partial<Record<Status, string>> = {
  agendado: 'Começar banho',
  'no-banho': 'Ir para a secagem',
  secando: 'Marcar pronto',
  pronto: 'Entregue',
}

type Tab = 'agenda' | 'fichas' | 'lembretes'

export function Painel() {
  const s = useStore()
  const [tab, setTab] = useState<Tab>('agenda')
  // em tela larga a ficha abre já no primeiro pet; no celular a lista vem antes
  const [petId, setPetId] = useState<string | null>(() => (matchMedia('(min-width: 960px)').matches ? (s.pets[0]?.id ?? null) : null))
  const work = workDay()
  const isToday = work === todayKey()
  const todays = s.bookings.filter((b) => b.date === work && b.status !== 'cancelado')
  const reminders = useMemo(() => remindersOf(s), [s])
  const pending = reminders.filter((r) => !s.reminded[r.key])

  // cada bloco guarda uma verdade só, lidos sempre nesta ordem
  const gauges: { label: string; value: number; note: string; status?: Status }[] = [
    { label: isToday ? 'Hoje' : `${weekShort(work)} ${ddmm(work)}`, value: todays.length, note: isToday ? 'pets na agenda' : 'pets agendados (hoje a loja está fechada)' },
    { label: 'No banho', value: todays.filter((b) => b.status === 'no-banho').length, note: 'na banheira agora', status: 'no-banho' },
    { label: 'Secando', value: todays.filter((b) => b.status === 'secando').length, note: 'no secador ou na toalha', status: 'secando' },
    { label: 'Prontos', value: todays.filter((b) => b.status === 'pronto').length, note: 'esperando o tutor', status: 'pronto' },
    { label: 'Lembretes', value: pending.length, note: 'vacinas e retornos para avisar' },
  ]

  const openPet = (id: string) => {
    setPetId(id)
    setTab('fichas')
  }

  return (
    <div className="painel">
      <header className="p-top">
        <Link to="/painel" className="p-brand">
          <Mark size={36} />
          <span>
            Painel <small>{shop.name}</small>
          </span>
        </Link>
        <div className="p-top-actions">
          <Link to="/" className="p-link">
            Ver o site
          </Link>
          <button
            type="button"
            className="p-link"
            onClick={() => {
              if (confirm('Voltar o painel para os dados de exemplo? Os agendamentos feitos neste navegador somem.')) resetDemo()
            }}
          >
            Restaurar exemplo
          </button>
        </div>
      </header>

      <p className="p-demo">Demonstração: pets, tutores e telefones são inventados. Tudo fica salvo só neste navegador.</p>

      <section className="gauges" aria-label="Resumo de hoje">
        {gauges.map((g) => (
          <div key={g.label} className="gauge" data-status={g.status} data-zero={g.value === 0 || undefined}>
            <span className="gauge-label">{g.label}</span>
            <span className="gauge-value num">{g.value}</span>
            <span className="gauge-note">{g.note}</span>
          </div>
        ))}
      </section>

      <nav
        className="p-tabs"
        role="tablist"
        aria-label="Seções do painel"
        onKeyDown={(e) => {
          const order: Tab[] = ['agenda', 'fichas', 'lembretes']
          const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (!step) return
          const next = order[(order.indexOf(tab) + step + order.length) % order.length]
          setTab(next)
          document.getElementById(`tab-${next}`)?.focus()
        }}
      >
        {(
          [
            ['agenda', 'Agenda'],
            ['fichas', 'Fichas'],
            ['lembretes', `Lembretes${pending.length ? ` (${pending.length})` : ''}`],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="painel-tab"
            tabIndex={tab === id ? 0 : -1}
            className="p-tab"
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="p-main" id="painel-tab" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'agenda' && <Agenda onPet={openPet} />}
        {tab === 'fichas' && <Fichas selected={petId} onSelect={setPetId} />}
        {tab === 'lembretes' && <Lembretes reminders={reminders} onPet={openPet} />}
      </main>
    </div>
  )
}

/* ---------- Agenda ---------- */

function Agenda({ onPet }: { onPet: (id: string) => void }) {
  const s = useStore()
  const [day, setDay] = useState(workDay)
  const pet = (id: string) => s.pets.find((p) => p.id === id)!
  const list = s.bookings.filter((b) => b.date === day).sort((a, b) => a.time.localeCompare(b.time))
  const shift = (n: number) => setDay(toKey(addDays(fromKey(day), n)))
  const isToday = day === todayKey()
  const revenue = list.filter((b) => b.status !== 'cancelado').reduce((t, b) => t + (table[pet(b.petId).size][b.service]?.price ?? 0), 0)

  return (
    <section aria-labelledby="agenda-title">
      <div className="p-dayhead">
        <div>
          <h1 id="agenda-title" className="title">
            {isToday ? 'Hoje' : weekShort(day)}, {longDate(day).split(', ')[1]}
          </h1>
          <p className="p-sub num">
            {list.filter((b) => b.status !== 'cancelado').length} pets · {brl(revenue)} previstos
          </p>
        </div>
        <div className="p-daynav">
          <button type="button" className="btn btn-line btn-sm" onClick={() => shift(-1)} aria-label="Dia anterior">
            ←
          </button>
          <button type="button" className="btn btn-line btn-sm" onClick={() => setDay(workDay())} disabled={day === workDay()}>
            Hoje
          </button>
          <button type="button" className="btn btn-line btn-sm" onClick={() => shift(1)} aria-label="Próximo dia">
            →
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="p-empty leaf">{fromKey(day).getDay() <= 1 ? 'Loja fechada neste dia.' : 'Nenhum pet agendado neste dia.'}</p>
      ) : (
        <div className="lanes">
          {groomers.map((g) => {
            const mine = list.filter((b) => b.groomer === g.id)
            return (
              <section key={g.id} className="lane leaf" aria-label={`Agenda de ${g.name}`}>
                <h2 className="lane-title">
                  {g.name} <span className="lane-count num">{mine.filter((b) => b.status !== 'cancelado').length} na agenda</span>
                </h2>
                <ol className="ruled lane-list">
                  {mine.map((b) => (
                    <Row key={b.id} b={b} p={pet(b.petId)} onPet={onPet} />
                  ))}
                </ol>
              </section>
            )
          })}
        </div>
      )}
    </section>
  )
}

function Row({ b, p, onPet }: { b: Booking; p: Pet; onPet: (id: string) => void }) {
  const mins = minutesOf(b, p)
  const end = toTime(toMin(b.time) + mins)
  const action = nextAction[b.status]
  const idx = flow.indexOf(b.status)
  const ready = `Oi, ${first(p.tutor)}! Aqui é do ${shop.short}. ${p.name} já está pronto, cheiroso e esperando você. Pode vir buscar quando quiser.`
  return (
    <li className="row" data-status={b.status}>
      <span className="row-time num">
        {hh(b.time)}
        <small>{hh(end)}</small>
      </span>
      <div className="row-body">
        <button type="button" className="row-pet hand" onClick={() => onPet(p.id)}>
          {p.name}
        </button>
        <span className="row-meta">
          {serviceName(b.service)} · {sizeLabel(p.size)}
        </span>
        <span className="row-meta">
          {p.tutor} · <span className="num">{p.phone}</span>
          {b.source === 'site' && <span className="tag">site</span>}
        </span>
        {p.notes && <span className="row-note">{p.notes}</span>}
        {/* a sequência fixa do dia: agendado → no banho → secando → pronto */}
        {b.status !== 'cancelado' && (
          <ol className="steps" aria-label={`Situação: ${statusLabel[b.status]}`}>
            {flow.slice(0, 4).map((st, i) => (
              <li key={st} data-done={i <= idx || undefined}>
                {statusLabel[st]}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="row-actions">
        {b.status === 'cancelado' ? (
          <span className="row-state">Cancelado</span>
        ) : b.status === 'entregue' ? (
          <span className="stamp row-stamp">Entregue</span>
        ) : (
          <>
            {action && (
              <button type="button" className="btn btn-stamp btn-sm" onClick={() => setStatus(b.id, flow[idx + 1])}>
                {action}
              </button>
            )}
            {b.status === 'pronto' && (
              <a className="btn btn-line btn-sm" href={waTo(p.phone, ready)} target="_blank" rel="noreferrer">
                Avisar tutor
              </a>
            )}
            {b.status === 'agendado' && (
              <button
                type="button"
                className="p-textbtn"
                onClick={() => {
                  if (confirm(`Cancelar o ${serviceName(b.service).toLowerCase()} de ${p.name} às ${hh(b.time)}?`)) setStatus(b.id, 'cancelado')
                }}
              >
                Cancelar
              </button>
            )}
          </>
        )}
      </div>
    </li>
  )
}

/* ---------- Fichas ---------- */

function vaccineState(next: string) {
  const d = daysBetween(todayKey(), next)
  if (d < 0) return { label: `venceu há ${-d} dia${d === -1 ? '' : 's'}`, tone: 'late' }
  if (d <= 30) return { label: `vence em ${d} dia${d === 1 ? '' : 's'}`, tone: 'soon' }
  return { label: 'em dia', tone: 'ok' }
}

function Fichas({ selected, onSelect }: { selected: string | null; onSelect: (id: string | null) => void }) {
  const s = useStore()
  const [q, setQ] = useState('')
  const norm = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const list = s.pets.filter((p) => norm(`${p.name} ${p.tutor} ${p.breed}`).includes(norm(q))).sort((a, b) => a.name.localeCompare(b.name))
  const pet = s.pets.find((p) => p.id === selected) ?? null

  return (
    <div className="fichas">
      <section className="fichas-list leaf" aria-label="Pets cadastrados">
        <label className="label" htmlFor="busca">
          Buscar pet ou tutor
        </label>
        <input id="busca" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pipoca, Ana…" />
        <ul className="ruled pet-list">
          {list.map((p) => (
            <li key={p.id}>
              <button type="button" className="pet-item" aria-current={p.id === selected || undefined} onClick={() => onSelect(p.id)}>
                <span className="hand pet-name">{p.name}</span>
                <span className="pet-meta">
                  {p.species === 'gato' ? 'Gato' : 'Cão'} · {p.breed} · {p.tutor}
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="p-sub">Nenhum pet com esse nome.</li>}
        </ul>
      </section>
      {pet ? <Ficha key={pet.id} pet={pet} /> : <p className="leaf p-empty">Escolha um pet para abrir a carteirinha.</p>}
    </div>
  )
}

function Ficha({ pet }: { pet: Pet }) {
  const s = useStore()
  const [notes, setNotes] = useState(pet.notes)
  const last = lastBath(s, pet.id)
  const upcoming = upcomingOf(s, pet.id)
  const due = last ? toKey(addDays(fromKey(last), pet.every)) : null
  const history = s.bookings
    .filter((b) => b.petId === pet.id && b.status === 'entregue')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  return (
    <article className="ficha leaf" aria-labelledby="ficha-title">
      <header className="ficha-head">
        <h2 id="ficha-title" className="hand ficha-name">
          {pet.name}
        </h2>
        <a className="btn btn-line btn-sm" href={waTo(pet.phone, `Oi, ${first(pet.tutor)}! Aqui é do ${shop.short}, sobre o(a) ${pet.name}.`)} target="_blank" rel="noreferrer">
          WhatsApp do tutor
        </a>
      </header>
      <dl className="ficha-fields ruled">
        <div>
          <dt className="label">Espécie e porte</dt>
          <dd>
            {pet.species === 'gato' ? 'Gato' : 'Cão'} · {sizeLabel(pet.size)}
          </dd>
        </div>
        <div>
          <dt className="label">Raça</dt>
          <dd>{pet.breed}</dd>
        </div>
        <div>
          <dt className="label">Tutor</dt>
          <dd>
            {pet.tutor} · <span className="num">{pet.phone}</span>
          </dd>
        </div>
        <div>
          <dt className="label">Último banho</dt>
          <dd className="num">{last ? `${ddmm(last)} · volta a cada ${pet.every} dias` : 'ainda não veio'}</dd>
        </div>
        <div>
          <dt className="label">Próximo</dt>
          <dd className="num">
            {upcoming ? `agendado para ${weekShort(upcoming.date)} ${ddmm(upcoming.date)}, ${hh(upcoming.time)}` : due ? `previsto para ${ddmm(due)}, sem horário marcado` : '—'}
          </dd>
        </div>
      </dl>

      <div className="field ficha-notes">
        <label className="label" htmlFor="obs">
          Observações
        </label>
        <textarea
          id="obs"
          className="input input-hand"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => notes !== pet.notes && updatePet(pet.id, { notes })}
          placeholder="Alergias, medos, jeito de segurar…"
        />
      </div>

      <h3 className="label ficha-sub">Vacinas</h3>
      {pet.vaccines.length ? (
        <table className="vtable num">
          <thead>
            <tr>
              <th scope="col">Vacina</th>
              <th scope="col">Lote</th>
              <th scope="col">Aplicada</th>
              <th scope="col">Próxima</th>
            </tr>
          </thead>
          <tbody>
            {pet.vaccines.map((v) => {
              const st = vaccineState(v.next)
              return (
                <tr key={v.name}>
                  <th scope="row">{v.name}</th>
                  <td>
                    <span className="sticker">{v.lot}</span>
                  </td>
                  <td>{ddmm(v.applied)}</td>
                  <td>
                    {ddmm(v.next)} <span className={`vac-state vac-${st.tone}`}>{st.label}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <p className="p-sub">Nenhuma vacina anotada. Peça a carteirinha do veterinário na próxima visita.</p>
      )}

      <h3 className="label ficha-sub">Últimos banhos</h3>
      {history.length ? (
        <ul className="history">
          {history.map((b) => (
            <li key={b.id}>
              <span className="stamp history-stamp">
                {serviceName(b.service).replace('Banho e tosa', 'Tosa')}
                <small className="num">{ddmm(b.date)}</small>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-sub">Ainda sem banhos carimbados.</p>
      )}
    </article>
  )
}

/* ---------- Lembretes ---------- */

function Lembretes({ reminders, onPet }: { reminders: Reminder[]; onPet: (id: string) => void }) {
  const s = useStore()
  const when = (r: Reminder) => (r.inDays < 0 ? `venceu há ${-r.inDays} dia${r.inDays === -1 ? '' : 's'}` : r.inDays === 0 ? 'vence hoje' : `em ${r.inDays} dia${r.inDays === 1 ? '' : 's'}`)
  const text = (r: Reminder) =>
    r.kind === 'vacina'
      ? `Oi, ${first(r.pet.tutor)}! Aqui é do ${shop.short}. A vacina ${r.what} do(a) ${r.pet.name} ${r.inDays < 0 ? 'venceu' : 'vence'} dia ${ddmm(r.due)}. Vale marcar com o veterinário. Quer aproveitar e agendar o banho?`
      : `Oi, ${first(r.pet.tutor)}! Aqui é do ${shop.short}. Já está na hora do banho do(a) ${r.pet.name} (o último foi há ${r.pet.every} dias). Quer que a gente marque um horário?`

  if (!reminders.length) return <p className="leaf p-empty">Nenhum lembrete para os próximos dias.</p>

  return (
    <section className="leaf" aria-labelledby="lembretes-title">
      <h1 id="lembretes-title" className="title">
        Lembretes
      </h1>
      <p className="p-sub">Vacinas que vencem em até 30 dias e banhos de retorno sem horário marcado. Cada mensagem abre pronta no WhatsApp do tutor.</p>
      <ul className="ruled reminders">
        {[...reminders]
          .sort((a, b) => Number(!!s.reminded[a.key]) - Number(!!s.reminded[b.key]) || a.inDays - b.inDays)
          .map((r) => {
          const sent = s.reminded[r.key]
          return (
            <li key={r.key} className="reminder-row" data-sent={sent ? true : undefined}>
              <span className={`rem-kind rem-${r.kind}`}>{r.kind === 'vacina' ? 'Vacina' : 'Banho'}</span>
              <div className="rem-body">
                <button type="button" className="row-pet hand" onClick={() => onPet(r.pet.id)}>
                  {r.pet.name}
                </button>
                <span className="row-meta">
                  {r.what} · <span className="num">{ddmm(r.due)}</span> · <strong className={r.inDays < 0 ? 'late' : undefined}>{when(r)}</strong>
                </span>
                <span className="row-meta">
                  {r.pet.tutor} · <span className="num">{r.pet.phone}</span>
                </span>
              </div>
              <div className="row-actions">
                {sent ? (
                  <span className="stamp row-stamp">
                    Avisado <small className="num">{ddmm(sent)}</small>
                  </span>
                ) : (
                  <a className={`btn btn-sm ${r.inDays <= 7 ? 'btn-stamp' : 'btn-line'}`} href={waTo(r.pet.phone, text(r))} target="_blank" rel="noreferrer" onClick={() => markReminded(r.key)}>
                    Avisar no WhatsApp
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
