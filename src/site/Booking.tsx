import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { brl, CAT_LAST_START, serviceName, services, shop, sizeLabel, sizesFor, table, whatsappLink, type ServiceId, type Size, type Species } from '../lib/data'
import { dayNum, ddmm, hh, longDate, nextOpenDays, weekShort } from '../lib/dates'
import { addBooking, slotsFor, useStore, type Booking as Saved } from '../lib/store'

function phoneMask(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const duration = (m: number) => (m % 60 ? `${Math.floor(m / 60)}h${m % 60}` : `${m / 60}h`)

/** O que já foi escrito na folha, para a ficha de rascunho da página ao lado. */
export type Draft = {
  petName: string
  species: Species
  size: Size
  service: ServiceId
  date: string
  time: string | null
  done: boolean
}

type Errors = Partial<Record<'time' | 'petName' | 'tutor' | 'phone', string>>

const why: Record<string, string> = {
  ocupado: 'ocupado',
  'nao-cabe': 'não dá tempo antes de fechar',
  passou: 'já passou',
}

/** A página de agendamento da carteirinha: o bicho primeiro, depois quando e quem. */
export function Booking({ onDraft }: { onDraft?: (d: Draft) => void }) {
  useStore() // re-renderiza quando a agenda muda
  const days = useMemo(() => nextOpenDays(8), [])
  const [species, setSpecies] = useState<Species>('cao')
  const [size, setSize] = useState<Size>('M')
  const [service, setService] = useState<ServiceId>('banho')
  const [date, setDate] = useState(days[0])
  const [time, setTime] = useState<string | null>(null)
  const [petName, setPetName] = useState('')
  const [tutor, setTutor] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [lost, setLost] = useState<string | null>(null)
  const [done, setDone] = useState<Saved | null>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  const sizes = sizesFor[species]
  const offer = services.filter((s) => s.species.includes(species))
  const price = table[size][service]
  // gato só enxerga a manhã dele; a tarde dos cães vira uma linha só
  const slots = slotsFor(date, size, service).filter((s) => s.state !== 'so-cao')
  const free = slots.filter((s) => s.state === 'livre').length

  useEffect(() => {
    onDraft?.({ petName, species, size, service, date, time, done: !!done })
  }, [onDraft, petName, species, size, service, date, time, done])

  // trocar espécie leva para um porte e serviço que existem para ela
  function pickSpecies(s: Species) {
    setSpecies(s)
    setSize(s === 'gato' ? 'curto' : 'M')
    if (s === 'gato' && service === 'completa') setService('higienica')
  }

  // o horário escolhido deixa de valer se o porte/serviço/dia não comportam mais: avisa em vez de sumir calado
  // (depois de agendar, o próprio agendamento ocupa o horário: aí não se mexe mais)
  useEffect(() => {
    if (done || !time) return
    if (slots.find((s) => s.time === time)?.state !== 'livre') {
      setLost(`As ${hh(time)} não cabem mais ${species === 'gato' ? 'para esse gato' : `para ${sizeLabel(size)}`} neste dia. Escolha outro horário.`)
      setTime(null)
    }
  }, [done, time, slots, species, size])

  function pickTime(t: string) {
    setTime(t)
    setLost(null)
    setErrors((e) => ({ ...e, time: undefined }))
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Errors = {}
    if (!time) errs.time = 'Escolha um horário livre.'
    if (!petName.trim()) errs.petName = 'Como o seu bicho se chama?'
    if (!tutor.trim()) errs.tutor = 'Diga o seu nome.'
    if (phone.replace(/\D/g, '').length < 10) errs.phone = 'WhatsApp com DDD, para a gente confirmar.'
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`bk-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    const b = addBooking({ petName, species, size, tutor, phone, service, date, time: time!, note })
    setDone(b)
    requestAnimationFrame(() => doneRef.current?.focus())
  }

  if (done) {
    const message =
      `Olá! Quero confirmar o ${serviceName(done.service).toLowerCase()} do ${petName.trim()} (${species === 'gato' ? 'gato' : 'cão'}, ${sizeLabel(size)}) ` +
      `no ${shop.short}: ${longDate(done.date)}, às ${hh(done.time)}. Tutor: ${tutor.trim()}, ${phone}.` +
      (note.trim() ? ` Sobre o bicho: ${note.trim()}` : '')
    return (
      <div className="booked" ref={doneRef} tabIndex={-1} aria-live="polite">
        <h2 className="title">Carimbado. Agora é só confirmar no WhatsApp.</h2>
        <div className="booked-sheet ruled">
          <p>
            <span className="label">Pet</span>
            <span className="booked-pet">
              <span className="hand booked-hand">{petName.trim()}</span>
              <span className="stamp pressed booked-stamp" aria-hidden="true">
                Agendado
                <small>
                  {weekShort(done.date)} {ddmm(done.date)} · {hh(done.time)}
                </small>
              </span>
            </span>
          </p>
          <p>
            <span className="label">Serviço</span>
            <span>
              {serviceName(done.service)} · {sizeLabel(size)}
            </span>
          </p>
          <p>
            <span className="label">Quando</span>
            <span>
              {longDate(done.date)}, às {hh(done.time)}
            </span>
          </p>
          <p>
            <span className="label">Valor</span>
            <span className="num">
              {brl(price!.price)} · cerca de {duration(price!.minutes)}
            </span>
          </p>
        </div>
        <div className="booked-actions">
          <a className="btn btn-stamp" href={whatsappLink(message)} target="_blank" rel="noreferrer">
            Enviar confirmação no WhatsApp
          </a>
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setDone(null)
              setTime(null)
              setPetName('')
              setNote('')
            }}
          >
            Agendar outro bicho
          </button>
        </div>
        <p className="booked-note">
          Demonstração: o agendamento ficou salvo neste navegador e já aparece no <Link to="/painel">painel da loja</Link>.
        </p>
      </div>
    )
  }

  const err = (k: keyof Errors) => (errors[k] ? `bk-${k}-err` : undefined)

  return (
    <form className="booking" onSubmit={submit} noValidate aria-labelledby="agendar-title">
      <h2 id="agendar-title" className="title">
        Quem vem tomar banho?
      </h2>

      {/* Primeiro o bicho: é ele que decide preço, tempo e horário */}
      <div className="bk-stage">
        <fieldset className="bk-row">
          <legend className="label">Espécie</legend>
          <div className="ticks" role="radiogroup" aria-label="Espécie">
            {(['cao', 'gato'] as Species[]).map((s) => (
              <button key={s} type="button" role="radio" className="tick" aria-checked={species === s} onClick={() => pickSpecies(s)}>
                <span className="box" aria-hidden="true" />
                {s === 'cao' ? 'Cão' : 'Gato'}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="bk-row">
          <legend className="label">{species === 'gato' ? 'Pelo' : 'Porte'}</legend>
          <div className={`ticks ticks-${sizes.length}`} role="radiogroup" aria-label={species === 'gato' ? 'Pelo' : 'Porte'}>
            {sizes.map((s) => (
              <button key={s.id} type="button" role="radio" className="tick tick-size" aria-checked={size === s.id} onClick={() => setSize(s.id)}>
                <span className="box" aria-hidden="true" />
                <span>
                  {s.label}
                  <small>{s.hint}</small>
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="bk-row">
          <legend className="label">Serviço</legend>
          <div className="ticks ticks-stack" role="radiogroup" aria-label="Serviço">
            {offer.map((s) => {
              const p = table[size][s.id]!
              return (
                <button key={s.id} type="button" role="radio" className="tick tick-service" aria-checked={service === s.id} onClick={() => setService(s.id)}>
                  <span className="box" aria-hidden="true" />
                  <span className="svc-name">
                    {s.name}
                    <small>{s.detail}</small>
                  </span>
                  <span className="svc-price num">
                    {brl(p.price)}
                    <small>{duration(p.minutes)}</small>
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>
      </div>

      {/* Depois, quando e quem traz */}
      <div className="bk-stage">
        <fieldset className="bk-row">
          <legend className="label">Dia</legend>
          <div className="days" role="radiogroup" aria-label="Dia">
            {days.map((d) => (
              <button key={d} type="button" role="radio" className="day" aria-checked={date === d} onClick={() => setDate(d)}>
                <span className="day-week">{weekShort(d)}</span>
                <span className="day-num num">{dayNum(d)}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="bk-row" aria-describedby={err('time')}>
          <legend className="label" id="bk-time-label">
            Horário · {free ? `${free} livre${free === 1 ? '' : 's'} para ${sizeLabel(size)}` : 'nenhum livre neste dia'}
          </legend>
          <div className="slots" role="radiogroup" aria-labelledby="bk-time-label" id="bk-time" tabIndex={-1}>
            {slots.map((s) => (
              <button
                key={s.time}
                type="button"
                role="radio"
                className="slot num"
                data-state={s.state}
                aria-checked={time === s.time}
                disabled={s.state !== 'livre'}
                aria-label={`${hh(s.time)}${s.state === 'livre' ? '' : `, ${why[s.state]}`}`}
                onClick={() => pickTime(s.time)}
              >
                {hh(s.time)}
              </button>
            ))}
          </div>
          {errors.time && (
            <p className="error" id="bk-time-err">
              {errors.time}
            </p>
          )}
          {lost && (
            <p className="bk-lost" role="status">
              {lost}
            </p>
          )}
          {species === 'gato' && (
            <p className="bk-hint">
              <strong>Tarde: só cães.</strong> Gato tem horário próprio, até as {hh(CAT_LAST_START)}, antes do barulho dos secadores.
            </p>
          )}
        </fieldset>

        <div className="bk-who">
          <div className="field">
            <label className="label" htmlFor="bk-petName">
              Nome do pet
            </label>
            <input
              id="bk-petName"
              className="input input-hand"
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              placeholder="ex.: Pipoca"
              autoComplete="off"
              aria-invalid={!!errors.petName}
              aria-describedby={err('petName')}
            />
            {errors.petName && (
              <span className="error" id="bk-petName-err">
                {errors.petName}
              </span>
            )}
          </div>
          <div className="field">
            <label className="label" htmlFor="bk-tutor">
              Seu nome
            </label>
            <input
              id="bk-tutor"
              className="input"
              value={tutor}
              onChange={(e) => setTutor(e.target.value)}
              placeholder="ex.: Ana Ribeiro"
              autoComplete="name"
              aria-invalid={!!errors.tutor}
              aria-describedby={err('tutor')}
            />
            {errors.tutor && (
              <span className="error" id="bk-tutor-err">
                {errors.tutor}
              </span>
            )}
          </div>
          <div className="field">
            <label className="label" htmlFor="bk-phone">
              Seu WhatsApp
            </label>
            <input
              id="bk-phone"
              className="input num"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(phoneMask(e.target.value))}
              placeholder="(21) 99999-9999"
              autoComplete="tel-national"
              aria-invalid={!!errors.phone}
              aria-describedby={err('phone')}
            />
            {errors.phone && (
              <span className="error" id="bk-phone-err">
                {errors.phone}
              </span>
            )}
          </div>
          <div className="field field-note">
            <label className="label" htmlFor="bk-note">
              Algo que a gente deva saber? <span className="opt">opcional</span>
            </label>
            <textarea
              id="bk-note"
              className="input input-note"
              rows={2}
              maxLength={160}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ex.: medroso com secador, alergia a perfume"
            />
          </div>
        </div>
      </div>

      <div className="bk-foot">
        <p className="bk-total">
          <span className="label">Total</span>
          <span className="num">
            {brl(price!.price)} <small>· {duration(price!.minutes)}{time ? ` · ${weekShort(date)} ${ddmm(date)}, ${hh(time)}` : ''}</small>
          </span>
        </p>
        <button className="btn btn-stamp" type="submit">
          Carimbar agendamento
        </button>
      </div>
    </form>
  )
}
