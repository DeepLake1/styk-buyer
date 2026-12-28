import React, { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowDown,
  Check,
  CopySimple,
  DownloadSimple,
  Eye,
  Stack,
  SlidersHorizontal,
  CaretDown,
  Buildings,
  Truck,
  Cube,
  Scroll,
  ListChecks,
  Package,
} from '@phosphor-icons/react'
import { money, stages } from './order'
import Viewer from './Viewer'
import invoiceURL from './invoice-demo.pdf?inline'
import './summary.css'

function Price({ sum }) {
  const reduced = useReducedMotion()
  const [settled, finish] = useState(false)
  const price = money(sum)
  return (
    <strong className="price" aria-label={price}>
      {reduced || settled
        ? price
        : Array.from(price, (char, i) =>
            /\d/.test(char) ? (
              <span className="window" key={i} aria-hidden="true">
                <motion.span
                  className="reel"
                  initial={{ y: '-75%' }}
                  animate={{ y: 0 }}
                  onAnimationComplete={
                    i === price.search(/\d[^\d]*$/) ? () => finish(true) : undefined
                  }
                  transition={{
                    duration: 0.72,
                    delay: 0.25 + i * 0.045,
                    ease: [0.16, 0.85, 0.25, 1],
                  }}
                >
                  {[0, 1, 2, 3].map((n) => (
                    <span key={n}>{(+char + n) % 10}</span>
                  ))}
                </motion.span>
              </span>
            ) : (
              <span aria-hidden="true" key={i}>
                {char}
              </span>
            ),
          )}
    </strong>
  )
}

function Download({ invoice, paid }) {
  function save() {
    const source = atob(invoiceURL.split(',')[1])
    const file = new Blob([Uint8Array.from(source, (c) => c.charCodeAt(0))], {
      type: 'application/pdf',
    })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.download = invoice.filename
    link.href = url
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  return (
    <button className="download" onClick={save}>
      <DownloadSimple size={21} weight="bold" />
      <span>{paid ? 'Исходный счёт' : 'Скачать счёт'}</span>
      <span className="pdf">PDF</span>
    </button>
  )
}

function Invoice({ s, open }) {
  const paid = s.payment === 'paid'
  return (
    <aside className="invoice" aria-label="Счёт и оплата">
      <div className="between">
        <span className="invoiceTitle">
          {s.invoice ? 'Счёт за ' + s.count + ' позиций' : 'Счёт'}
        </span>
        <span className={'payFlag' + (paid ? ' paid' : '')}>
          {paid ? <Check size={14} weight="bold" /> : <i />}
          {!s.invoice ? 'Не выставлен' : paid ? 'Оплачен' : 'Не оплачен'}
        </span>
      </div>
      {s.invoice ? (
        <>
          <Price sum={s.sum} />
          <p>Позиция №10 пока вне счёта. После подбора итог заявки может измениться.</p>
          <div className="perforation" />
          <div className="invoiceActions">
            <Download invoice={s.invoice} paid={paid} />
            <button
              className="look"
              aria-label="Посмотреть состав счёта"
              title="Состав счёта"
              onClick={() => open('invoice')}
            >
              <Eye size={21} />
            </button>
          </div>
          <div className="training">
            {paid ? 'Учебный PDF составлен до оплаты' : 'Учебный документ, не для оплаты'}
          </div>
        </>
      ) : (
        <>
          <strong className="noSum">Ждём цены</strong>
          <p>Когда поставщик подберёт товары, здесь появятся стоимость и счёт в PDF.</p>
        </>
      )}
    </aside>
  )
}

export function BillList({ s }) {
  return (
    <>
      <p>
        {s.payer.name} · {s.invoice.number}
      </p>
      <ul className="billItems">
        {s.items
          .filter((i) => i.status === 'matched')
          .map((i) => (
            <li key={i.id}>
              <span>
                {i.supplierName}
                <small>
                  {i.quantity} {i.unit} × {money(i.unitPriceKopecks)}
                </small>
              </span>
              <b>{money(i.lineTotalKopecks)}</b>
            </li>
          ))}
      </ul>
      <div className="between subtotal">
        <span>Итого за {s.count} позиций</span>
        <strong>{money(s.sum)}</strong>
      </div>
      <Download invoice={s.invoice} paid={s.payment === 'paid'} />
      <p>Учебный документ составлен до оплаты. Позиция №10 в него не включена.</p>
    </>
  )
}

export function Dispatch({ s, step }) {
  const groups = new Map()
  for (const item of s.items) {
    const eta = item.shippingEta || null
    if (!groups.has(eta)) groups.set(eta, [])
    groups.get(eta).push(item)
  }
  return (
    <>
      <p>
        {step === 4
          ? 'Девять товаров переданы перевозчику. Дата доставки пока неизвестна.'
          : 'Здесь указаны сроки передачи товаров перевозчику. Срок доставки зависит от маршрута.'}
      </p>
      {Array.from(groups, ([when, items]) => (
        <details className="batch" key={when ?? 'open'}>
          <summary>
            <Truck size={21} />
            <span>
              {when ? when.replace('-', '–') : 'Срок уточняем'}
              <small>
                Позиций — {items.length} · {items.reduce((a, i) => a + i.quantity, 0)} шт.
              </small>
            </span>
            <CaretDown />
          </summary>
          <ul className="billItems">
            {items.map((i) => (
              <li key={i.id}>
                <span>{i.clientName}</span>
                <b>{i.quantity} шт.</b>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  )
}
function OrderNumber({ number }) {
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(''), 2200)
      return () => clearTimeout(t)
    }
  }, [message])
  async function copy() {
    try {
      await navigator.clipboard.writeText(number)
      setMessage('Номер скопирован')
    } catch {
      setMessage('Выделите номер вручную')
    }
  }
  return (
    <div className="number">
      <h1>
        Заявка <span>№{number}</span>
      </h1>
      <button
        className="icon copy"
        title="Скопировать номер"
        aria-label="Скопировать номер заявки"
        onClick={copy}
      >
        {message === 'Номер скопирован' ? <Check /> : <CopySimple />}
      </button>
      {message && <small role="status">{message}</small>}
    </div>
  )
}

const icons = [Scroll, Cube, ListChecks, Package, Truck]
function Timeline({ step, setStep }) {
  return (
    <nav className="timeline" aria-label="Демонстрация этапов обработки">
      {stages.map(({ short }, i) => {
        const Icon = i < step ? Check : icons[i]
        return (
          <React.Fragment key={short}>
            {i > 0 && (
              <div className="rail" aria-hidden="true">
                <i style={{ transform: 'scaleX(' + (i <= step ? 1 : 0) + ')' }} />
              </div>
            )}
            <button
              onClick={() => setStep(i)}
              className={i < step ? 'done' : i === step ? 'current' : ''}
              aria-current={i === step ? 'step' : undefined}
              aria-label={
                short +
                (i < step ? ', завершён' : i === step ? ', текущий этап' : ', впереди') +
                '. Показать пример'
              }
            >
              <span className="stepDot">
                <Icon size={19} weight={i < step ? 'bold' : 'regular'} />
              </span>
              <span>{short}</span>
            </button>
          </React.Fragment>
        )
      })}
    </nav>
  )
}

export function Summary({ step, setStep, s, open, showItems }) {
  const current = stages[step]
  return (
    <section className="hero" aria-label="Обзор заявки">
      <header className="wrap between">
        <div className="brand">
          <Stack weight="fill" size={38} />
          стык
        </div>
        <nav className="jump" aria-label="Разделы заявки">
          <button onClick={() => showItems('all')}>
            Позиции <span>{s.items.length}</span>
          </button>
          <button onClick={() => open('shipping')}>Отгрузка</button>
        </nav>
        <div className="utility">
          <button
            className="demo"
            aria-label="Демо-режим"
            onClick={() => open('demo')}
            aria-haspopup="dialog"
          >
            <SlidersHorizontal size={18} weight="bold" />
            Демо<span>-режим</span>
          </button>
          <button
            className="company"
            aria-label={s.payer.name + ', реквизиты'}
            onClick={() => open('payer')}
            aria-haspopup="dialog"
          >
            <Buildings weight="regular" size={20} />
            <span>
              {s.payer.name}
              <small>Реквизиты</small>
            </span>
            <CaretDown size={14} />
          </button>
        </div>
      </header>
      <div className="wrap summary">
        <div className="statusText">
          <OrderNumber number={s.number} />
          <div key={step} className="reveal" aria-live="polite">
            <h2>
              {current.title.split(' ').map((word, i) => (
                <span className="word" key={i}>
                  <span style={{ animationDelay: i * 0.085 + 's' }}>{word}</span>{' '}
                </span>
              ))}
            </h2>
            <p>{current.info}</p>
          </div>
          <button
            className="pendingLink"
            onClick={() => showItems(step === 2 ? 'matched' : step === 0 ? 'all' : 'pending')}
          >
            {!step ? 'Все позиции' : step === 2 ? 'Сверить товары' : 'Что ещё в подборе'}{' '}
            <ArrowDown size={16} weight="bold" />
          </button>
        </div>
        <Viewer step={step} />
        <Invoice s={s} open={open} />
      </div>
      <div className="wrap">
        <Timeline step={step} setStep={setStep} />
      </div>
    </section>
  )
}
