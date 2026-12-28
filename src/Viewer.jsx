import React, { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { ArrowsOutSimple, ArrowsClockwise, CubeTransparent, Cube, X } from '@phosphor-icons/react'
import './viewer.css'

const spin = Object.values(
  import.meta.glob('./art/spin/*.webp', { eager: true, import: 'default' }),
)
const parts = Object.values(
  import.meta.glob('./art/intro/*.webp', { eager: true, import: 'default' }),
)
const mod = (n) => ((n % spin.length) + spin.length) % spin.length
const ease = [0.25, 0.78, 0.26, 1]

export default function Viewer({ step }) {
  const overlay = useRef(null)
  const [expanded, setZoom] = useState(false)
  function expand() {
    manual.current = true
    setZoom(true)
    overlay.current.showModal()
  }
  // Нулевой кадр общий для двух последовательностей. Отрицательные индексы описывают сборку.
  const reduced = useReducedMotion()
  const scope = useRef(null)
  const drag = useRef(null)
  const phase = useRef(0)
  const running = useRef(null)
  const [pose, setPose] = useState(0)
  const [split, separate] = useState(false)
  const [grip, hold] = useState(false)
  const manual = useRef(false)
  function turn(n) {
    phase.current = n
    setPose(mod(Math.round(n)))
  }
  function play(start, end, seconds, draw, then, delay = 0) {
    running.current?.stop()
    if (reduced) {
      draw(end)
      then?.()
      return
    }
    running.current = animate(start, end, {
      duration: seconds,
      delay,
      ease: seconds > 1 ? [0.38, 0.05, 0.22, 1] : ease,
      onUpdate: draw,
      onComplete: then,
    })
  }
  function assemble(open) {
    separate(open)
    phase.current = 0
    const last = parts.length - 1
    play(open ? last : 0, open ? 0 : last, 0.68, (n) => setPose(Math.round(n) - last))
  }
  function toggleParts() {
    manual.current = true
    const home = Math.round(phase.current / spin.length) * spin.length
    if (split || home === phase.current) assemble(!split)
    else play(phase.current, home, 0.35, turn, () => assemble(true))
  }
  function rotate(amount) {
    manual.current = true
    separate(false)
    play(phase.current, phase.current + amount, Math.abs(amount) > 20 ? 1.35 : 0.38, turn)
  }
  useEffect(() => {
    if (!reduced) {
      const last = parts.length - 1
      setPose(-last)
      play(
        0,
        last,
        0.76,
        (n) => setPose(Math.round(n) - last),
        () => {
          if (!manual.current) play(0, spin.length, 1.9, turn)
        },
        0.37,
      )
    }
    function onScroll() {
      if (manual.current || reduced || !scope.current) return
      const top = scope.current.getBoundingClientRect().top
      if (top <= 0 && top > -600) {
        running.current?.stop()
        turn(Math.min(32, -top / 10))
      } else if (top > 0 && phase.current > 0) turn(0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      running.current?.stop()
      window.removeEventListener('scroll', onScroll)
    }
  }, [reduced])
  const prior = useRef(step)
  useEffect(() => {
    if (step === prior.current) return
    prior.current = step
    separate(false)
    play(
      phase.current,
      Math.round(phase.current / spin.length) * spin.length + spin.length,
      0.98,
      turn,
    )
  }, [step])

  function down(e) {
    if (!e.isPrimary || e.button !== 0) return
    manual.current = true
    running.current?.stop()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, from: phase.current }
    hold(true)
  }
  function move(e) {
    if (!drag.current || !e.isPrimary) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 3) {
      separate(false)
      turn(drag.current.from + (dx / e.currentTarget.clientWidth) * spin.length)
    }
  }
  function release(e) {
    if (!drag.current) return
    const d = e.clientX - drag.current.x
    drag.current = null
    hold(false)
    if (e.type === 'pointercancel') {
      if (pose < 0 && !split) turn(0)
      return
    }
    if (Math.abs(d) < 4) split ? assemble(false) : rotate(18)
    else if (!reduced) rotate(Math.sign(d) * Math.min(7, Math.abs(d) / 15))
  }
  function keys(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      rotate(e.key === 'ArrowRight' ? 6 : -6)
    }
    if (e.key === 'Home') {
      e.preventDefault()
      manual.current = true
      running.current?.stop()
      separate(false)
      turn(0)
    }
  }
  const angle = pose < 0 ? 0 : (pose * 360) / spin.length
  const view = (
    <div ref={scope} className={'viewer' + (expanded ? ' large' : '')}>
      <div className="blueprint" aria-hidden="true">
        <div className="dial" style={{ transform: 'rotate(' + angle + 'deg)' }} />
        <div className="crosshair" />
      </div>
      <div
        className={'rotor' + (grip ? ' grip' : '')}
        role="slider"
        aria-label="Повернуть тройник"
        aria-valuenow={angle}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuetext={split ? 'Детали разъединены' : angle + ' градусов'}
        tabIndex={0}
        onKeyDown={keys}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <img
          alt="Тройник DN160/110 под углом 45°"
          draggable="false"
          src={pose < 0 ? parts[parts.length - 1 + pose] : spin[pose]}
        />
      </div>
      <span className="spec" aria-hidden="true">
        DN160/110 · 45°
      </span>
      <span className="angle" aria-hidden="true">
        {split ? '5 деталей' : String(angle).padStart(3, '0') + '°'}
      </span>
      <div className="viewControls">
        <button
          onClick={() => rotate(reduced ? 18 : spin.length)}
          aria-label="Повернуть на 360 градусов"
          title="Вращать мышью или стрелками"
        >
          <ArrowsClockwise size={17} />
          360°
        </button>
        <button onClick={toggleParts} aria-pressed={split}>
          {split ? <Cube size={18} /> : <CubeTransparent size={18} />}
          {split ? 'Собрать' : 'Разобрать'}
        </button>
        {!expanded && (
          <button onClick={expand} aria-label="Увеличить модель" title="На весь экран">
            <ArrowsOutSimple size={17} />
          </button>
        )}
      </div>
    </div>
  )
  return (
    <>
      {expanded ? <div className="viewer" aria-hidden="true" /> : view}
      <dialog
        className="inspector"
        ref={overlay}
        onClose={() => setZoom(false)}
        aria-label="Модель тройника"
      >
        <div className="zoomHead between">
          <h2>Тройник DN160/110 · 45°</h2>
          <button
            className="icon"
            aria-label="Закрыть модель"
            onClick={() => overlay.current.close()}
          >
            <X size={25} />
          </button>
        </div>
        {expanded && view}
        <p>Потяните деталь в сторону или нажимайте стрелки клавиатуры. Модель условная.</p>
      </dialog>
    </>
  )
}
