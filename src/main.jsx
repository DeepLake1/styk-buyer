import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { ArrowRight, CheckCircle, Info, X } from '@phosphor-icons/react'
import { stages, scenario } from './order'
import './fonts.css'
import './style.css'
import { Summary, Dispatch, BillList } from './Summary'
import Products from './Products'
function Modal({ title, close, children }) {
  const dialog = useRef(null)
  useEffect(() => {
    const d = dialog.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      aria-labelledby="modalName"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="modal">
        <div className="between">
          <h2 id="modalName">{title}</h2>
          <button aria-label="Закрыть" onClick={close} className="icon">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function Details({ payer }) {
  return (
    <>
      <dl>
        {[
          ['Плательщик', payer.name],
          ['ИНН', payer.inn],
          ['КПП', payer.kpp],
          ['Адрес', payer.address],
          ['Эл. почта', payer.email],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="fine">
        <Info size={18} />
        {payer.note}
      </p>
    </>
  )
}

function App() {
  const [step, stage] = useState(1)
  const [paid, setPaid] = useState(false)
  const [modal, open] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, search] = useState('')
  const table = useRef(null)
  const reduced = useReducedMotion()
  const s = scenario(step, paid)
  const close = () => open('')
  function setStep(i) {
    stage(i)

    search('')
    setFilter('all')
    close()
  }
  function showItems(next) {
    search('')
    setFilter(next)
    table.current.focus({ preventScroll: true })
    table.current.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
  }
  return (
    <>
      <main>
        <Summary {...{ step, setStep, s, open, showItems }} />
        <section ref={table} className="wrap catalog" tabIndex="-1" aria-label="Позиции заявки">
          <Products {...{ snapshot: s, filter, setFilter, query, search, step }} />
        </section>
      </main>
      <footer className="wrap between">
        <span>Стык · Кабинет покупателя</span>
        <button
          className="toTop"
          onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}
        >
          К заявке №{s.number} ↑
        </button>
      </footer>
      {modal === 'invoice' && (
        <Modal title="Состав счёта" close={close}>
          <BillList s={s} />
        </Modal>
      )}
      {modal === 'shipping' && (
        <Modal title="Отгрузка" close={close}>
          <Dispatch s={s} step={step} />
        </Modal>
      )}
      {modal === 'payer' && (
        <Modal title="Реквизиты" close={close}>
          <Details payer={s.payer} />
        </Modal>
      )}
      {modal === 'demo' && (
        <Modal title="Демо-режим" close={close}>
          <p>
            Выберите этап, чтобы увидеть кабинет глазами покупателя. Данные в исходной заявке не
            изменятся.
          </p>
          <div className="options">
            {stages.map((st, i) => (
              <button key={i} aria-pressed={i === step} onClick={() => setStep(i)}>
                <span>
                  {st.title}
                  {i === 1 && <small>Исходная заявка</small>}
                </span>
                {i === step ? <CheckCircle weight="fill" size={22} /> : <ArrowRight size={18} />}
              </button>
            ))}
          </div>
          {step === 1 || step === 2 ? (
            <label className="paidToggle">
              <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
              Показать оплаченный счёт
            </label>
          ) : (
            <p className="fine">
              {!step
                ? 'При приёме заявки счёт ещё не выставлен.'
                : 'В этом примере склад работает по предоплате.'}
            </p>
          )}
          <button
            className="return"
            onClick={() => {
              setPaid(false)
              setStep(1)
            }}
          >
            Вернуть исходную заявку
          </button>
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
