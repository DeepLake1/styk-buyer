import order from './order.json' with { type: 'json' }

export const stages = [
  {
    short: 'Приём',
    title: 'Заявка принята',
    info: 'Проверяем список из десяти позиций. После подбора покажем цены и сроки отгрузки.',
  },
  {
    short: 'Подбор',
    title: 'Подбираем товары',
    info: 'Уточняем цену и срок отгрузки тройника DN160/110. Пока от вас ничего не требуется.',
  },
  {
    short: 'Проверка',
    title: 'Проверьте подбор',
    info: 'Сверьте цены и характеристики. Согласованные позиции передадим на склад после оплаты.',
  },
  {
    short: 'Сборка',
    title: 'Собираем заказ',
    info: 'Девять позиций согласованы и оплачены. Склад готовит их к отгрузке. Тройник подбираем отдельно.',
  },
  {
    short: 'Отгрузка',
    title: 'Отгрузили 9 из 10',
    info: 'Девять позиций переданы перевозчику. Для оставшегося тройника готовим отдельное предложение.',
  },
]
export const money = (n) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: order.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n / 100)

export function scenario(stage, paid = false) {
  const items =
    stage === 0
      ? order.items.map(({ id, clientName, quantity, unit }) => ({
          id,
          clientName,
          quantity,
          unit,
          status: 'pending',
        }))
      : order.items
  const quoted = items.filter((i) => i.status === 'matched')
  const sum = quoted.reduce((acc, i) => acc + i.lineTotalKopecks, 0)
  return {
    items,
    sum,
    count: quoted.length,
    pending: items.length - quoted.length,
    invoice: stage === 0 ? null : order.invoice,
    payment: stage === 0 ? null : stage >= 3 || paid ? 'paid' : order.paymentStatus,
    number: order.number,
    payer: order.payer,
  }
}

export function visibleItems(items, filter, query) {
  const needle = query.trim().toLowerCase()
  return items.filter(
    (i) =>
      (filter === 'all' || i.status === filter) &&
      [i.clientName, i.supplierName, i.supplierSku].some((text) =>
        text?.toLowerCase().includes(needle),
      ),
  )
}
