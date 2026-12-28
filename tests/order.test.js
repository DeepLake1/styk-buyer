import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scenario, visibleItems } from '../src/order.js'
import order from '../src/order.json' with { type: 'json' }

test('Суммы проверяются в копейках, учебная заявка неизменна', () => {
  const current = scenario(1)
  assert.equal(current.items.length, order.totalCount)
  assert.equal(current.count, 9)
  assert.equal(current.pending, 1)
  for (const item of current.items.filter((i) => i.status === 'matched')) {
    assert.equal(item.quantity * item.unitPriceKopecks, item.lineTotalKopecks)
  }
  assert.equal(current.sum, 13178600)
  assert.equal(current.sum, order.totalKopecks)
  assert.equal(current.payment, 'unpaid')
  assert.equal(current.items.at(-1).lineTotalKopecks, null)
})
test('Начало, сборка и отгрузка отделены от фактического состояния', () => {
  const start = scenario(0)
  assert.equal(start.count, 0)
  assert.equal(start.payment, null)
  assert.equal(start.invoice, null)
  assert.ok(start.items.every((i) => i.unitPriceKopecks === undefined))
  assert.equal(scenario(2, false).payment, 'unpaid')
  assert.equal(scenario(2, true).payment, 'paid')
  assert.equal(scenario(3).payment, 'paid')
  assert.equal(scenario(4).pending, 1)
  assert.deepEqual(scenario(1).items, order.items)
})
test('Поиск и фильтры оставляют счёт неизменным', () => {
  const s = scenario(1)
  assert.deepEqual(visibleItems(s.items, 'pending', ''), [s.items[9]])
  assert.equal(visibleItems(s.items, 'matched', 'DEMO-009')[0].quantity, 2)
  assert.equal(visibleItems(s.items, 'pending', 'sinikon').length, 0)
  assert.equal(visibleItems(s.items, 'all', '  ТРОЙНИК  ').length, 2)
  assert.equal(visibleItems(s.items, 'all', ' sn4 ').length, 3)
  assert.equal(s.sum, 13178600)
})
test('Локальный счёт существует и является PDF', () => {
  const bytes = readFileSync(new URL('../src/' + order.invoice.filename, import.meta.url))
  assert.ok(bytes.length > 10000)
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
})
test('Группы отгрузки и количество необработанных товаров', () => {
  const s = scenario(1)
  const grouped = Object.groupBy(s.items, (row) => row.shippingEta || 'unknown')
  assert.deepEqual(
    Object.values(grouped).map((items) => items.reduce((sum, row) => sum + row.quantity, 0)),
    [90, 12, 4],
  )
  assert.equal(scenario(1, true).payment, 'paid')
  assert.equal(scenario(0, true).payment, null)
  assert.equal(scenario(4).count, 9)
})
test('Общий кадр двух последовательностей и все ракурсы на месте', () => {
  const image = (sequence, i) =>
    readFileSync(
      new URL(
        '../src/art/' + sequence + '/' + String(i).padStart(3, '0') + '.webp',
        import.meta.url,
      ),
    )
  for (const [seq, count] of [
    ['spin', 72],
    ['intro', 16],
  ]) {
    for (let i = 0; i < count; i++) assert.equal(image(seq, i).subarray(8, 12).toString(), 'WEBP')
  }
  assert.deepEqual(image('spin', 0), image('intro', 15))
})
