import React, { Fragment, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { CaretDown, Clock, GridFour, MagnifyingGlass, Rows, Truck, X } from '@phosphor-icons/react'
import { money, visibleItems } from './order'
import './products.css'

import pipe from './art/pipe.png'
import tee from './art/tee.png'
import cap from './art/cap.png'
import elbow from './art/elbow.png'
import coupling from './art/coupling.png'
import valve from './art/valve.png'
import elbow87 from './art/elbow87.png'

const thumbs = [pipe, pipe, elbow, elbow87, tee, coupling, cap, pipe, valve, tee]

function Shipping({ item }) {
  return (
    <>
      {item.shippingEta.split(' ')[0].replace('-', '–')} раб.{' '}
      {item.shippingEta.includes('дня') ? 'дня' : 'дней'}
      <small>после оплаты</small>
    </>
  )
}

function Line({ item: i, open, toggle, step, cards, index }) {
  const reduced = useReducedMotion()
  const quoted = i.status === 'matched'
  const extraId = 'more-' + i.id
  const enter = {
    initial: reduced ? false : { opacity: 0.45, y: 9 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.23, delay: reduced ? 0 : index * 0.018 },
  }
  const shipping = quoted ? step === 4 ? 'Отгружено' : <Shipping item={i} /> : 'Срок уточняем'
  if (cards) {
    return (
      <motion.article className="productTile" {...enter}>
        <button
          className="tileMain"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={open ? extraId : undefined}
        >
          <span className="tileArt">
            <img src={thumbs[i.id - 1]} alt="" />
            <span>№ {String(i.id).padStart(2, '0')}</span>
            <CaretDown size={18} />
          </span>
          <span className="tileLabel">
            В заявке · {i.quantity} {i.unit}
          </span>
          <strong>{i.clientName}</strong>
          <span className="tileLabel">Предложение поставщика</span>
          {quoted ? (
            <span>{i.supplierName}</span>
          ) : (
            <span className="waiting">
              <Clock size={16} />
              Ждёт подбора
            </span>
          )}
          <span className="tileTotal between">
            <span>{quoted ? money(i.unitPriceKopecks) + ' за шт.' : 'Цена уточняется'}</span>
            <b>{quoted ? money(i.lineTotalKopecks) : 'Вне итога'}</b>
          </span>
          <span className="tileEta">
            <Truck size={16} />
            {shipping}
          </span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={extraId}
              className="tileDetail"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.24 }}
            >
              {quoted ? (
                <p>
                  Артикул {i.supplierSku}
                  <br />
                  {i.quantity} × {money(i.unitPriceKopecks)} = {money(i.lineTotalKopecks)}
                  {step === 4 && (
                    <>
                      <br />
                      Передано перевозчику. Срок доставки пока неизвестен.
                    </>
                  )}
                </p>
              ) : (
                <p>
                  {step
                    ? 'Стоимость не вошла в счёт. Подготовим отдельное предложение.'
                    : 'Уточним наличие и стоимость у поставщика.'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
    )
  }
  return (
    <Fragment>
      <motion.tr
        {...enter}
        className={['product', open ? 'opened' : '', quoted ? '' : 'pending'].join(' ')}
        onClick={toggle}
      >
        <td className="index">{String(i.id).padStart(2, '0')}</td>
        <td className="customer">
          <div className="withThumb">
            <img alt="" src={thumbs[i.id - 1]} />
            <div>
              <span className="compact">В заявке</span>
              {i.clientName}
            </div>
          </div>
        </td>
        <td className="offer">
          <span className="compact">Предложение поставщика</span>
          {quoted ? (
            <>
              {i.supplierName}
              <small>{i.supplierSku}</small>
            </>
          ) : (
            <span className="waiting">
              <Clock size={16} />
              Ждёт подбора
            </span>
          )}
        </td>
        <td className="qty">
          <span className="compact">Кол-во</span>
          {i.quantity} {i.unit}
        </td>
        <td className="unit">
          <span className="compact">Цена за шт.</span>
          {quoted ? money(i.unitPriceKopecks) : 'Уточняем'}
        </td>
        <td className="cost">
          <span className="compact">Сумма</span>
          {quoted ? money(i.lineTotalKopecks) : 'Вне итога'}
        </td>
        <td className="date">
          <span className="compact">{step === 4 ? 'Статус' : 'Отгрузка'}</span>
          {shipping}
        </td>
        <td className="expand">
          <button
            className="icon"
            aria-label={'Подробности позиции ' + i.id}
            aria-expanded={open}
            aria-controls={open ? extraId : undefined}
          >
            <CaretDown size={18} />
          </button>
        </td>
      </motion.tr>
      <AnimatePresence initial={false}>
        {open && (
          <tr className="detail" id={extraId}>
            <td colSpan="8">
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="detailBody">
                  {quoted ? (
                    <>
                      <span>
                        {i.quantity} × {money(i.unitPriceKopecks)} ={' '}
                        <b>{money(i.lineTotalKopecks)}</b>
                      </span>
                      <span>
                        <Truck size={20} />{' '}
                        {step === 4
                          ? 'Передано перевозчику. Срок доставки пока неизвестен.'
                          : 'Отгрузка через ' + i.shippingEta.replace('-', '–') + '.'}
                      </span>
                    </>
                  ) : (
                    <span>
                      <Clock size={18} />{' '}
                      {step
                        ? 'Для этой позиции ещё нет предложения. Её стоимость не вошла в счёт.'
                        : 'Уточним наличие и стоимость у поставщика.'}
                    </span>
                  )}
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </Fragment>
  )
}

export default function Products({ snapshot: s, filter, setFilter, query, search, step }) {
  const [detail, expand] = useState(null)
  const [cards, setCards] = useState(false)
  const rows = visibleItems(s.items, filter, query)
  const lines = rows.map((item, index) => (
    <Line
      key={item.id}
      index={index}
      cards={cards}
      item={item}
      step={step}
      open={detail === item.id}
      toggle={() => expand(detail === item.id ? null : item.id)}
    />
  ))
  const options = [
    ['all', 'Все', s.items.length],
    ['matched', 'Подобрано', s.count],
    ['pending', 'В подборе', s.pending],
  ]
  const reset = () => {
    setFilter('all')
    search('')
    expand(null)
  }
  return (
    <>
      <div className="between tableTitle">
        <h2>Позиции заявки</h2>
        <div className="count">
          <span>
            {s.count} из {s.items.length} подобрано
          </span>
          <div className="ticks" aria-hidden="true">
            {s.items.map((i) => (
              <i key={i.id} className={i.status} />
            ))}
          </div>
        </div>
      </div>
      <div className="toolbar between">
        <div className="filters" role="group" aria-label="Фильтр по подбору">
          {options.map(([key, title, total]) => (
            <button
              key={key}
              aria-pressed={key === filter}
              onClick={() => {
                setFilter(key)
                expand(null)
              }}
            >
              {filter === key && (
                <motion.span
                  layoutId="filter"
                  className="pill"
                  transition={{ type: 'spring', damping: 31, stiffness: 380 }}
                />
              )}
              <span>{title}</span> <b>{total}</b>
            </button>
          ))}
        </div>
        <div className="catalogTools">
          <label className="search">
            <MagnifyingGlass size={19} />
            <input
              aria-label="Поиск по названию или артикулу"
              placeholder="Название или артикул"
              value={query}
              onChange={(e) => {
                search(e.target.value)
                expand(null)
              }}
            />
            {query && (
              <button aria-label="Очистить поиск" onClick={() => search('')}>
                <X size={15} />
              </button>
            )}
          </label>
          <div className="viewToggle" role="group" aria-label="Вид позиций">
            {[
              [false, Rows, 'Таблица'],
              [true, GridFour, 'Карточки'],
            ].map(([value, Icon, title]) => (
              <button
                key={title}
                aria-label={title}
                title={title}
                aria-pressed={cards === value}
                onClick={() => setCards(value)}
              >
                <Icon size={20} weight="bold" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={cards ? 'galleryBox' : 'tableBox'}>
        {cards ? (
          <div className="productGallery" role="group" aria-label="Карточки позиций">
            {lines}
          </div>
        ) : (
          <table aria-label="Состав заявки">
            <thead>
              <tr>
                {[
                  '№',
                  'В заявке',
                  'Предложение поставщика',
                  'Кол-во',
                  'Цена за шт.',
                  'Сумма',
                  step === 4 ? 'Статус' : 'Отгрузка',
                  '',
                ].map((value) => (
                  <th key={value} scope="col">
                    {value}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{lines}</tbody>
          </table>
        )}
        {cards && rows.length > 0 && (
          <p className="tileNote">
            Иллюстрации условные. Сверяйте характеристики по описанию товара.
          </p>
        )}
        {!rows.length && (
          <div className="empty" role="status">
            Таких позиций нет. <button onClick={reset}>Сбросить фильтры</button>
          </div>
        )}
        <div className="tableFoot between">
          <span aria-live="polite">
            Показано {rows.length} из {s.items.length}
          </span>
          {s.invoice && (
            <span>
              Всего в счёте <b>{money(s.sum)}</b>
            </span>
          )}
        </div>
      </div>
    </>
  )
}
