import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { brl, CAT_LAST_START, hours, serviceName, services, shop, sizeLabel, table, whatsappLink, type Size } from '../lib/data'
import { addDays, ddmm, ddmmyy, hh, longDate, toKey } from '../lib/dates'
import { Booking, duration, type Draft } from './Booking'
import { Mark } from './Mark'
import './site.css'

const weekNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

/** Folhas sobem uma vez ao entrar na tela; sem JS ou com movimento reduzido, já estão no lugar. */
function useTurn() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const root = document.documentElement
    const els = [...document.querySelectorAll<HTMLElement>('.turn')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    // o que já está na primeira tela não anima
    els.forEach((el) => (el.getBoundingClientRect().top < innerHeight ? el.classList.add('in') : io.observe(el)))
    root.classList.add('reveal-on')
    return () => {
      io.disconnect()
      root.classList.remove('reveal-on')
    }
  }, [])
}

/** A ficha de hoje: a página da esquerda vai sendo preenchida enquanto o tutor marca, e leva o carimbo ao fim. */
function DraftCard({ d }: { d: Draft | null }) {
  if (!d) return null
  const p = table[d.size][d.service]
  const blank = <span className="draft-blank">a preencher</span>
  return (
    <div className="draft" aria-hidden="true">
      <p className="draft-title">A ficha de hoje</p>
      <dl className="ruled draft-fields">
        <div>
          <dt className="label">Pet</dt>
          <dd className="hand">{d.petName.trim() || blank}</dd>
        </div>
        <div>
          <dt className="label">Bicho</dt>
          <dd>
            {d.species === 'gato' ? 'Gato' : 'Cão'} · {sizeLabel(d.size)}
          </dd>
        </div>
        <div>
          <dt className="label">Serviço</dt>
          <dd>
            {serviceName(d.service)} · <span className="num">{p ? `${brl(p.price)}, ${duration(p.minutes)}` : ''}</span>
          </dd>
        </div>
        <div>
          <dt className="label">Quando</dt>
          <dd>{d.time ? `${longDate(d.date)}, às ${hh(d.time)}` : blank}</dd>
        </div>
      </dl>
      <span className={`stamp draft-stamp${d.done ? ' pressed' : ''}`}>
        Agendado
        <small>{d.time ? `${ddmm(d.date)} · ${hh(d.time)}` : 'espera o carimbo'}</small>
      </span>
    </div>
  )
}

export function Site() {
  useTurn()
  const [draft, setDraft] = useState<Draft | null>(null)
  const today = new Date()
  // datas da carteirinha de exemplo, relativas a hoje para nunca parecerem velhas
  const ex = {
    v10: toKey(addDays(today, 12)),
    raiva: toKey(addDays(today, 140)),
    gripe: toKey(addDays(today, 61)),
    banho: toKey(addDays(today, -26)),
    volta: toKey(addDays(today, 4)),
  }
  const dogSizes: Size[] = ['P', 'M', 'G', 'GG']

  return (
    <div className="site">
      <a className="skip" href="#agendar">
        Pular para o agendamento
      </a>
      <header className="top">
        <Link to="/" className="top-brand" aria-label={`${shop.name}, início`}>
          <Mark size={40} />
          <span>
            {shop.short}
            <small>banho e tosa</small>
          </span>
        </Link>
        <nav className="top-nav" aria-label="Seções">
          <a href="#precos">Preços</a>
          <a href="#gatos">Gatos</a>
          <a href="#carteirinha">Carteirinha</a>
          <a href="#onde">Onde fica</a>
          <a className="top-cta" href="#agendar">
            Agendar
          </a>
        </nav>
      </header>

      <main>
        {/* Abertura: folha de rosto + página de agendamento, como a carteirinha aberta */}
        <section className="spread book-open" aria-label="Agendamento">
          <div className="leaf rosto">
            <h1 className="display rosto-title">A carteirinha do seu bicho, carimbada aqui.</h1>
            <p className="rosto-lead">
              Banho e tosa para cães e gatos na {shop.neighborhood}. O horário e o preço saem do porte do seu bicho, e a gente avisa no WhatsApp
              quando a vacina vence e quando é hora de voltar.
            </p>
            <dl className="rosto-id ruled">
              <div>
                <dt className="label">Endereço</dt>
                <dd>{shop.address}</dd>
              </div>
              <div>
                <dt className="label">Abre</dt>
                <dd>Terça a sábado, a partir das 8h</dd>
              </div>
            </dl>
            <DraftCard d={draft} />
            <Mark size={150} className="rosto-mark" />
          </div>
          <div className="leaf agendar" id="agendar">
            <Booking onDraft={setDraft} />
          </div>
        </section>

        {/* Tabela de preços (como a tabela de vacinas) + gatos */}
        <section className="spread turn" aria-label="Preços e gatos">
          <div className="leaf" id="precos">
            <h2 className="title">Tabela de banho e tosa</h2>
            <p className="leaf-lead">O preço depende do porte: cão grande leva mais shampoo, mais tempo de secador e mais mão.</p>
            <div className="table-wrap">
              <table className="vtable num">
                <caption className="sr-only">Preços por porte do cão</caption>
                <thead>
                  <tr>
                    <th scope="col">Cão</th>
                    {dogSizes.map((s) => (
                      <th key={s} scope="col">
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {services.map((svc) => (
                    <tr key={svc.id}>
                      <th scope="row">{svc.name}</th>
                      {dogSizes.map((s) => (
                        <td key={s}>{brl(table[s][svc.id]!.price)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-wrap">
              <table className="vtable num">
                <caption className="sr-only">Preços para gatos</caption>
                <thead>
                  <tr>
                    <th scope="col">Gato</th>
                    <th scope="col">Pelo curto</th>
                    <th scope="col">Pelo longo</th>
                  </tr>
                </thead>
                <tbody>
                  {services
                    .filter((s) => s.species.includes('gato'))
                    .map((svc) => (
                      <tr key={svc.id}>
                        <th scope="row">{svc.name}</th>
                        <td>{brl(table.curto[svc.id]!.price)}</td>
                        <td>{brl(table.longo[svc.id]!.price)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="fine">
              Todo banho inclui corte de unhas e limpeza de ouvido. <span className="sticker">valores de demonstração</span>
            </p>
          </div>

          <div className="leaf gatos" id="gatos">
            <h2 className="title">Gato tem horário próprio.</h2>
            <figure className="gatos-photo">
              <img src="/fotos/gato.webp" alt="Gato laranja olhando para a câmera, de perto" width="1000" height="1000" loading="lazy" />
            </figure>
            <ul className="gatos-list ruled">
              <li>
                <span className="label">Quando</span>
                <span>Só de manhã, até as {hh(CAT_LAST_START)}, antes de ligarem os secadores dos cães.</span>
              </li>
              <li>
                <span className="label">Onde</span>
                <span>Numa sala separada, longe do latido.</span>
              </li>
              <li>
                <span className="label">Como</span>
                <span>Ele espera na caixa de transporte até a vez dele. Pelo longo é desembolado à mão, sem pressa.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* A carteirinha de exemplo: identificação + vacinas e lembrete */}
        <section className="spread turn" id="carteirinha" aria-labelledby="carteirinha-title">
          <div className="leaf idpage">
            <div className="idpage-head">
              <h2 id="carteirinha-title" className="title">
                Todo bicho que passa aqui ganha uma carteirinha.
              </h2>
              <span className="sticker" style={{ '--tilt': '2deg' } as React.CSSProperties}>
                exemplo
              </span>
            </div>
            <div className="idcard">
              <figure className="idcard-photo">
                <img src="/fotos/pipoca.webp" alt="Cachorra vira-lata caramelo sentada, olhando para a câmera" width="900" height="1125" loading="lazy" />
              </figure>
              <dl className="idcard-fields ruled">
                <div>
                  <dt className="label">Nome</dt>
                  <dd className="hand">Pipoca</dd>
                </div>
                <div>
                  <dt className="label">Espécie e porte</dt>
                  <dd className="hand">Cão · M</dd>
                </div>
                <div>
                  <dt className="label">Raça</dt>
                  <dd className="hand">Vira-lata caramelo</dd>
                </div>
                <div>
                  <dt className="label">Tutora</dt>
                  <dd className="hand">Ana</dd>
                </div>
                <div>
                  <dt className="label">Observações</dt>
                  <dd className="hand">Medrosa com secador: toalha primeiro</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="leaf vacpage">
            <h3 className="label vac-title">Vacinas e retornos</h3>
            <div className="table-wrap">
              <table className="vtable vac num">
                <thead>
                  <tr>
                    <th scope="col">Vacina</th>
                    <th scope="col">Lote</th>
                    <th scope="col">Próxima</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">V10</th>
                    <td>
                      <span className="sticker">B4417</span>
                    </td>
                    <td>
                      <span className="hand vac-date">{ddmmyy(ex.v10)}</span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Antirrábica</th>
                    <td>
                      <span className="sticker" style={{ '--tilt': '1.4deg' } as React.CSSProperties}>
                        E2093
                      </span>
                    </td>
                    <td>
                      <span className="hand vac-date">{ddmmyy(ex.raiva)}</span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Gripe canina</th>
                    <td>
                      <span className="sticker" style={{ '--tilt': '-2deg' } as React.CSSProperties}>
                        A7751
                      </span>
                    </td>
                    <td>
                      <span className="hand vac-date">{ddmmyy(ex.gripe)}</span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Banho</th>
                    <td>
                      <span className="stamp vac-stamp">
                        Banho
                        <small>{ddmm(ex.banho)}</small>
                      </span>
                    </td>
                    <td>
                      <span className="hand vac-date">{ddmmyy(ex.volta)}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="reminder">
              <p className="label">Antes de vencer, a gente manda:</p>
              <p className="bubble">
                Oi, Ana! Aqui é do {shop.short}. A V10 da Pipoca vence dia {ddmm(ex.v10)} e o banho dela está para {ddmm(ex.volta)}. Quer que a gente já
                marque?
              </p>
            </div>
          </div>
        </section>

        {/* Fecho: onde fica e quando abre */}
        <section className="spread turn" id="onde" aria-labelledby="onde-title">
          <div className="leaf">
            <h2 id="onde-title" className="title">
              Onde fica e quando abre
            </h2>
            <p className="leaf-lead">{shop.address}</p>
            <table className="vtable hours num">
              <caption className="sr-only">Horário de funcionamento</caption>
              <tbody>
                {[2, 3, 4, 5, 6, 0, 1].map((d) => (
                  <tr key={d} aria-current={today.getDay() === d ? 'date' : undefined}>
                    <th scope="row">
                      {weekNames[d]}
                      {today.getDay() === d && <span className="today">hoje</span>}
                    </th>
                    <td>{hours[d] ? `${hh(hours[d]![0])} às ${hh(hours[d]![1])}` : 'Fechado'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="fine">Fechado no Natal (25/12) e no Ano-novo (1º/1).</p>
          </div>
          <div className="leaf fecho">
            <h2 className="display fecho-title">Banho marcado, carteirinha em dia.</h2>
            <div className="fecho-actions">
              <a className="btn btn-stamp" href="#agendar">
                Marcar o banho
              </a>
              <a className="btn btn-line" href={whatsappLink(`Olá! Tenho uma dúvida sobre banho e tosa no ${shop.short}.`)} target="_blank" rel="noreferrer">
                Tirar dúvida no WhatsApp
              </a>
            </div>
            <span className="stamp fecho-stamp" aria-hidden="true">
              Vila Isabel
              <small>banho e tosa</small>
            </span>
          </div>
        </section>
      </main>

      <footer className="foot">
        <p>
          <strong>Projeto de demonstração:</strong> o {shop.name} é fictício e os agendamentos ficam salvos só neste navegador. Criado por{' '}
          <a href={shop.portfolio} target="_blank" rel="noreferrer">
            Gabriel Oliveira
          </a>
          .
        </p>
        <p>
          <Link to="/painel">Painel da loja</Link> · Fotos: Wikimedia Commons, em domínio público (CC0).
        </p>
      </footer>
    </div>
  )
}
