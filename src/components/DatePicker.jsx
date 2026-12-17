import { useEffect, useRef, useState } from 'react'
import { formatDate, shortDate } from '../data/loimos'
import { TODAY } from '../data/now'

// Egen kalender i Loimos färger. Webbläsarens inbyggda kalender går inte att färgsätta.
// Datum är text i formen "2027-08-14", precis som i resten av bokningen.
const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toDate = (iso) => new Date(iso + 'T12:00:00')
export const addDays = (iso, n) => { const d = toDate(iso); d.setDate(d.getDate() + n); return toIso(d) }
const monthStart = (iso) => iso.slice(0, 7) + '-01'
function addMonths(iso, n) { const d = toDate(monthStart(iso)); d.setMonth(d.getMonth() + n); return toIso(d) }

const weekdays = ['mån', 'tis', 'ons', 'tor', 'fre', 'lör', 'sön']
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
function fieldText(iso) {
  const s = shortDate(iso)
  return `${cap(s.wd)} ${s.day} ${s.month} ${iso.slice(0, 4)}`
}

// rangeStart/rangeEnd markerar hela vistelsen mellan ankomst och avresa.
export function DatePicker({ id, label, value, min, rangeStart, rangeEnd, invalid, describedBy, onChange, placeholder = 'Välj datum' }) {
  const [open, setOpen] = useState(false)
  const [focusDay, setFocusDay] = useState(value || min)
  const ref = useRef(null)
  const button = useRef(null)
  const month = monthStart(focusDay)

  // Rulla så att hela kalendern syns, även ovanför bokningsbaren i nederkant.
  // När den stängs ligger sidan kvar där den är, så att Fortsätt-knappen syns.
  const savedY = useRef(null)
  useEffect(() => {
    const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    if (open) {
      savedY.current = window.scrollY
      ref.current?.querySelector('.bk-cal')?.scrollIntoView({ block: 'nearest', behavior: smooth })
    }
  }, [open])

  // Stäng när man klickar utanför.
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  // Flytta fokus till dagen när kalendern öppnas.
  useEffect(() => {
    if (open) focusOn(focusDay)
  }, [open]) // eslint-disable-line

  function focusOn(iso) {
    requestAnimationFrame(() => ref.current?.querySelector(`[data-day="${iso}"]`)?.focus())
  }
  function toggle() {
    if (!open) setFocusDay(value && value >= min ? value : min)
    setOpen(!open)
  }
  function close() { setOpen(false); button.current?.focus() }
  function pick(iso) { onChange(iso); close() }
  function changeMonth(n) {
    const first = addMonths(month, n)
    setFocusDay(first < min ? min : first)
  }
  function onKeyDown(e) {
    if (e.key === 'Escape' && open) { e.stopPropagation(); close(); return }
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (!move || !e.target.dataset.day) return
    e.preventDefault()
    const to = addDays(focusDay, move)
    if (to < min) return
    setFocusDay(to)
    focusOn(to)
  }

  const first = toDate(month)
  const offset = (first.getDay() + 6) % 7
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: count }, (_, i) => addDays(month, i))

  return (
    <div className="bk-date" ref={ref} onKeyDown={onKeyDown}
      onBlur={(e) => { if (e.relatedTarget && !ref.current?.contains(e.relatedTarget)) setOpen(false) }}>
      <button type="button" id={id} ref={button} className={'bk-date__field' + (value ? '' : ' is-empty')} aria-haspopup="dialog" aria-expanded={open}
        aria-label={`${label}: ${value ? formatDate(value) : 'välj datum'}`} aria-invalid={!!invalid} aria-describedby={invalid ? describedBy : undefined} onClick={toggle}>
        {value ? fieldText(value) : placeholder}
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true"><path d="M2.5 4h13v11.5h-13zM2.5 7.5h13M6 2v3.5M12 2v3.5" /></svg>
      </button>
      {open && (
        <div className="bk-cal" role="dialog" aria-label={'Välj ' + label.toLowerCase()}>
          <div className="bk-cal__head">
            <p aria-live="polite">{cap(formatDate(month, false).split(' ').slice(1).join(' '))}</p>
            <div>
              <button type="button" aria-label="Föregående månad" disabled={month <= monthStart(min)} onClick={() => changeMonth(-1)}>‹</button>
              <button type="button" aria-label="Nästa månad" onClick={() => changeMonth(1)}>›</button>
            </div>
          </div>
          <div className="bk-cal__grid">
            {weekdays.map((w) => <span key={w} className="bk-cal__wd" aria-hidden="true">{w}</span>)}
            {days.map((d, i) => {
              const selected = d === value
              const edge = d === rangeStart || d === rangeEnd
              const between = rangeStart && rangeEnd && d > rangeStart && d < rangeEnd
              return (
                <button type="button" key={d} data-day={d} disabled={d < min} tabIndex={d === focusDay ? 0 : -1}
                  style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                  className={(selected || edge ? 'is-selected' : '') + (between ? ' is-between' : '') + (d === TODAY ? ' is-today' : '')}
                  aria-current={d === TODAY ? 'date' : undefined}
                  aria-label={formatDate(d)} aria-pressed={selected} onClick={() => pick(d)}>
                  {toDate(d).getDate()}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
