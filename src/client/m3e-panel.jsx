/* dsh-purge M3E panel — source for scripts/build-m3e-panel.mjs (bundled into client.js). */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import PANEL_CSS from './m3e-panel.css'

import '@m3e/web/core'
import '@m3e/web/core/anchoring'
import '@m3e/web/theme'
import '@m3e/web/app-bar'
import '@m3e/web/button'
import '@m3e/web/icon-button'
import '@m3e/web/progress-indicator'
import '@m3e/web/switch'
import '@m3e/web/checkbox'
import '@m3e/web/callout'
import '@m3e/web/divider'
import '@m3e/web/content-pane'
import '@m3e/web/loading-indicator'
import '@m3e/web/snackbar'
import '@m3e/web/dialog'
import '@m3e/web/bottom-sheet'
import '@m3e/web/tooltip'
import '@m3e/web/tabs'
import '@m3e/web/select'
import '@m3e/web/option'
import '@m3e/web/card'
import '@m3e/web/chips'

if (typeof document !== 'undefined') {
  let style = document.getElementById('dshp-m3e-panel-css')
  if (!style) {
    style = document.createElement('style')
    style.id = 'dshp-m3e-panel-css'
    document.head.appendChild(style)
  }
  style.textContent = PANEL_CSS
}

export const PALETTES = [
  { id: 'ember', zh: '曜金 · 深色', en: 'Ember · dark', color: '#8b5000', variant: 'expressive', contrast: 'standard', scheme: 'dark' },
  { id: 'vermilion', zh: '朱砂 · 深色', en: 'Vermilion · dark', color: '#b3261e', variant: 'tonal-spot', contrast: 'standard', scheme: 'dark' },
  { id: 'monochrome', zh: '玄赤 · 深色', en: 'Monochrome · dark', color: '#b3261e', variant: 'monochrome', contrast: 'standard', scheme: 'dark' },
  { id: 'violet', zh: '暮紫 · 深色', en: 'Dusk · dark', color: '#6750a4', variant: 'expressive', contrast: 'standard', scheme: 'dark' },
  { id: 'ember-light', zh: '曜金 · 浅色', en: 'Ember · light', color: '#8b5000', variant: 'expressive', contrast: 'standard', scheme: 'light' },
  { id: 'vermilion-light', zh: '朱砂 · 浅色', en: 'Vermilion · light', color: '#b3261e', variant: 'expressive', contrast: 'standard', scheme: 'light' },
]
const PAL_KEY = 'dsh-purge.m3e.palette.v1'
const GEOM_KEY = 'dsh-purge.m3e.dock.v1'
const BODY_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans SC", "Microsoft YaHei", sans-serif'

const ICON_PATHS = {
  mark: ['M12 3l7 3v5c0 4.4-2.8 7.4-7 9-4.2-1.6-7-4.6-7-9V6z', 'M9 11l2 2 4-4.5'],
  refresh: ['M20 11a8 8 0 0 0-14.3-4.2L4 9', 'M4 4v5h5', 'M4 13a8 8 0 0 0 14.3 4.2L20 15', 'M20 20v-5h-5'],
  palette: ['M12 3a9 9 0 1 0 0 18h1.2a1.9 1.9 0 0 0 1.4-3.2 1.4 1.4 0 0 1 1.1-2.3H17a4 4 0 0 0 4-4c0-4.4-4-8.5-9-8.5z', 'M7.5 10.5h.01', 'M10.5 7.2h.01', 'M14.4 7.2h.01', 'M17.2 10.5h.01'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  layers: ['M12 3l9 5-9 5-9-5z', 'M3 13l9 5 9-5', 'M3 16.5l9 5 9-5'],
  terminal: ['M4 5h16v14H4z', 'M7 9l3 3-3 3', 'M12 16h5'],
  shield: ['M12 3l8 3v6c0 4.5-3.2 7.5-8 9-4.8-1.5-8-4.5-8-9V6z', 'M8.5 12l2.4 2.4 4.6-5'],
  'shield-x': ['M12 3l8 3v6c0 4.5-3.2 7.5-8 9-4.8-1.5-8-4.5-8-9V6z', 'M9 10l6 6', 'M15 10l-6 6'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v6', 'M12 7.5h.01'],
  check: ['M5 12.5l4.2 4.2L19 7'],
  warning: ['M12 4l9 16H3z', 'M12 10v4', 'M12 17h.01'],
  play: ['M8 5l11 7-11 7z'],
  undo: ['M9 7L4 12l5 5', 'M4 12h10a6 6 0 0 1 6 6v1'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v5', 'M14 11v5'],
  save: ['M5 4h11l3 3v13H5z', 'M8 4v6h8V4', 'M8 20v-6h8v6'],
  download: ['M12 4v11', 'M7.5 11l4.5 4.5 4.5-4.5', 'M5 20h14'],
  upload: ['M12 16V5', 'M7.5 9L12 4.5 16.5 9', 'M5 20h14'],
  restart: ['M4 12a8 8 0 0 1 14-5.2L20 9', 'M20 4v5h-5', 'M20 12a8 8 0 0 1-14 5.2L4 15', 'M4 20v-5h5'],
  spark: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z', 'M19 15l.7 1.8L21.5 18l-1.8.7L19 20.5l-.7-1.8L16.5 18l1.8-1.2z'],
  file: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M10 13h6', 'M10 17h6'],
  book: ['M5 5a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0-2 2z', 'M5 19a2 2 0 0 1 2-2h12', 'M9 8h6'],
  sliders: ['M4 7h8', 'M16 7h4', 'M14 5v4', 'M4 17h4', 'M12 17h8', 'M10 15v4'],
  bolt: ['M13 2L4 14h6l-1 8 9-12h-6z'],
  water: ['M12 3s6 6.3 6 10.6a6 6 0 0 1-12 0C6 9.3 12 3 12 3z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  chevron: ['M8 5l7 7-7 7'],
  dot: ['M12 12h.01'],
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z'],
}

function Icon({ name, size = 20, filled = false, ...rest }) {
  const paths = ICON_PATHS[name] || ICON_PATHS.info
  return (
    <svg {...rest} className={'dshp-m3-icon' + (rest.className ? ' ' + rest.className : '')} width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
}

function useProp(ref, name, value) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    try { el[name] = value } catch (e) { /* custom element may not have upgraded yet */ }
  }, [name, value])
}
function useCustomEvent(ref, type, handler) {
  const box = useRef(handler)
  box.current = handler
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const fn = (ev) => { if (box.current) box.current(ev) }
    el.addEventListener(type, fn)
    return () => el.removeEventListener(type, fn)
  }, [type])
}

function XRing(props) {
  const localRef = useRef(null)
  const ref = props.innerRef || localRef
  useProp(ref, 'value', Number(props.value) || 0)
  useProp(ref, 'max', Number(props.max) || 100)
  useProp(ref, 'indeterminate', !!props.indeterminate)
  return <m3e-circular-progress-indicator ref={ref} slot={props.slot} variant={props.variant || 'flat'} style={props.style} />
}

/** M3E organic loading indicator used for small busy states (button icons + run strip). */
function MorphLoader({ size = 28, slot, tone = 'currentColor' }) {
  return (
    <m3e-loading-indicator
      slot={slot}
      data-ui="dshp-m3-morph"
      style={{
        width: size + 'px',
        height: size + 'px',
        '--m3e-loading-indicator-active-indicator-size': size + 'px',
        '--m3e-loading-indicator-container-size': (size + 8) + 'px',
        '--m3e-loading-indicator-active-indicator-color': tone,
        '--m3e-loading-indicator-contained-active-indicator-color': tone,
      }}
    />
  )
}

/** Wavy determinate progress bar matching Timewarp's run strip. Value is eased via rAF. */
function WavyProgress({ value, heroRingRef, heroCountRef, countTotal, heroSync }) {
  const ref = useRef(null)
  const curRef = useRef(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const goal = Math.max(12, Math.min(100, Number(value) || 0))
    let raf = 0
    let last = 0
    const tick = (now) => {
      if (now - last >= 24) {
        last = now
        let cur = curRef.current
        cur += (goal - cur) * (goal >= 99 ? 0.22 : 0.14)
        if (Math.abs(goal - cur) < 0.08 || (goal >= 99 && cur > 98.5)) cur = goal
        curRef.current = cur
        try {
          el.value = cur
          if (heroSync && heroRingRef && heroRingRef.current) {
            heroRingRef.current.value = cur
            if (heroCountRef && heroCountRef.current) {
              heroCountRef.current.textContent = String(Math.round(cur / 100 * Math.max(1, Number(countTotal) || 1)))
            }
          }
        } catch (e) { /* ignore */ }
      }
      if (curRef.current !== goal) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, heroSync, countTotal, heroRingRef, heroCountRef])
  return <m3e-linear-progress-indicator ref={ref} variant="wavy" max="100" style={{
    '--m3e-linear-progress-indicator-thickness': '6px',
    '--m3e-linear-wavy-progress-indicator-amplitude': '5px',
    width: '100%',
  }} />
}

const RUN_STAGES = {
  apply: ['home', 'locate', 'override', 'patch', 'shim', 'flash', 'seed', 'done'],
  revert: ['locate', 'revert', 'shim', 'done'],
  uninstall: ['locate', 'revert', 'shim', 'flash', 'cleanup', 'done'],
  restart: ['restart'],
}
const RUN_BASE = {
  apply: { home: 8, locate: 12, override: 18, patch: 24, shim: 88, flash: 92, seed: 96, done: 100 },
  revert: { locate: 10, revert: 35, shim: 78, done: 100 },
  uninstall: { locate: 10, revert: 30, shim: 55, flash: 74, cleanup: 90, done: 100 },
  restart: { restart: 100 },
}
function estimateRunValue(kind, progress) {
  const steps = RUN_STAGES[kind] || RUN_STAGES.apply
  const pr = progress || {}
  const stage = pr.stage && steps.includes(pr.stage) ? pr.stage : steps[0]
  if (kind === 'apply' && stage === 'patch' && Number(pr.total) > 0) {
    const frac = Math.max(0, Math.min(1, Number(pr.applied || 0) / Number(pr.total)))
    return 24 + frac * 62
  }
  return (RUN_BASE[kind] && RUN_BASE[kind][stage]) || 12
}

/** Timewarp-like expand/collapse slot: mounts on busy, keeps last label while leaving. */
function RunStrip({ active, label, value, heroRingRef, heroCountRef, countTotal, heroSync }) {
  const [mounted, setMounted] = useState(!!active)
  const [visible, setVisible] = useState(false)
  const last = useRef({ label: label || '', value: value || 0 })
  if (active) last.current = { label: label || '', value: Number(value) || 0 }
  useEffect(() => {
    if (active) {
      setMounted(true)
      const id = window.setTimeout(() => setVisible(true), 20)
      return () => window.clearTimeout(id)
    }
    if (!mounted) return undefined
    setVisible(false)
    const id = window.setTimeout(() => setMounted(false), 420)
    return () => window.clearTimeout(id)
  }, [active])
  if (!mounted) return null
  const shown = active ? { label: label || '', value: Number(value) || 0 } : last.current
  return (
    <div className={'dshp-m3-run-slot' + (visible ? ' is-visible' : '')}>
      <div className="dshp-m3-run">
        <div className="dshp-m3-run-head">
          <span className="dshp-m3-run-loader"><MorphLoader size={34} /></span>
          <span className="dshp-m3-run-label">{shown.label}</span>
        </div>
        <WavyProgress value={shown.value} heroRingRef={heroRingRef} heroCountRef={heroCountRef} countTotal={countTotal} heroSync={heroSync} />
      </div>
    </div>
  )
}
function XLinear(props) {
  const ref = useRef(null)
  useProp(ref, 'value', Number(props.value) || 0)
  useProp(ref, 'max', Number(props.max) || 100)
  useProp(ref, 'indeterminate', !!props.indeterminate)
  return <m3e-linear-progress-indicator ref={ref} variant={props.variant || 'flat'} style={props.style} />
}
function XSwitch(props) {
  const ref = useRef(null)
  useProp(ref, 'checked', !!props.checked)
  useProp(ref, 'disabled', !!props.disabled)
  useCustomEvent(ref, 'change', (ev) => {
    ev.stopPropagation()
    if (props.onChange) props.onChange(!!(ref.current && ref.current.checked))
  })
  return <m3e-switch ref={ref} id={props.id} data-ui={props.className} aria-label={props.label} />
}
function XCheckbox(props) {
  const ref = useRef(null)
  useProp(ref, 'checked', !!props.checked)
  useProp(ref, 'disabled', !!props.disabled)
  useCustomEvent(ref, 'change', (ev) => {
    ev.stopPropagation()
    if (props.onChange) props.onChange(!!(ref.current && ref.current.checked))
  })
  return <m3e-checkbox ref={ref} id={props.id} data-ui={props.className} aria-label={props.label} />
}
function MButton({ disabled, children, ...rest }) {
  const ref = useRef(null)
  useProp(ref, 'disabled', !!disabled)
  return React.createElement('m3e-button', { ...rest, ref }, children)
}
function MIconButton({ disabled, children, ...rest }) {
  const ref = useRef(null)
  useProp(ref, 'disabled', !!disabled)
  return React.createElement('m3e-icon-button', { ...rest, ref }, children)
}
function XSnackbar({ toast, onClosed }) {
  const ref = useRef(null)
  useProp(ref, 'open', Boolean(toast))
  useCustomEvent(ref, 'closed', () => { if (toast && onClosed) onClosed(toast.id) })
  return <m3e-snackbar ref={ref} dismissible duration={4200} data-ui={'dshp-m3-snackbar' + (toast && toast.tone === 'error' ? ' is-error' : '')}>{toast ? toast.message : ''}</m3e-snackbar>
}
function XDialog({ open, title, children, actions, onClosed, wide }) {
  const ref = useRef(null)
  useProp(ref, 'open', !!open)
  useCustomEvent(ref, 'closed', () => { if (onClosed) onClosed() })
  return (
    <m3e-dialog ref={ref} dismissible data-ui={'dshp-m3-dialog' + (wide ? ' is-wide' : '')}>
      <span slot="header">{title || ''}</span>
      <div className="dshp-m3-dialog-body">{children}</div>
      <div slot="actions" end className="dshp-m3-dialog-actions">{actions}</div>
    </m3e-dialog>
  )
}

function XSheet({ id, open, title, children, onClosed }) {
  const ref = useRef(null)
  useProp(ref, 'open', !!open)
  useCustomEvent(ref, 'closed', () => { if (onClosed) onClosed() })
  return (
    <m3e-bottom-sheet ref={ref} id={id} data-ui="dshp-m3-sheet" handle>
      <span slot="header">{title || ''}</span>
      {children}
    </m3e-bottom-sheet>
  )
}

function XRichTip({ forId, ready, children }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ready) return undefined
    const el = ref.current
    const ctrl = document.getElementById(forId)
    if (!el || !ctrl) return undefined
    let id = 0
    try { if (el.control !== ctrl && typeof el.attach === 'function') el.attach(ctrl) } catch (e) { /* attached automatically */ }
    // Reattach checks once after the theme host finishes its attribute-only update.
    id = window.setTimeout(() => {
      try { if (el.control !== ctrl && typeof el.attach === 'function') el.attach(ctrl) } catch (e) { /* ignore */ }
    }, 60)
    return () => window.clearTimeout(id)
  }, [forId, ready])
  return <m3e-rich-tooltip ref={ref} for={forId}>{children}</m3e-rich-tooltip>
}

function clampGeom(g) {
  const vw = typeof window === 'undefined' ? 1440 : window.innerWidth
  const vh = typeof window === 'undefined' ? 900 : window.innerHeight
  const w = Math.min(Math.max(420, Number(g.w) || 520), Math.max(420, vw - 24))
  const h = Math.min(Math.max(460, Number(g.h) || 760), Math.max(460, vh - 24))
  const x = Math.min(Math.max(12, Number(g.x) || Math.max(24, vw - w - 32)), Math.max(12, vw - w - 12))
  const y = Math.min(Math.max(12, Number(g.y) || 48), Math.max(12, vh - h - 12))
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }
}
function loadGeom() {
  if (typeof window === 'undefined') return { x: 24, y: 48, w: 520, h: 760 }
  try {
    const raw = window.localStorage.getItem(GEOM_KEY)
    if (raw) return clampGeom(JSON.parse(raw))
  } catch (e) { /* ignore */ }
  const vw = window.innerWidth || 1440
  const vh = window.innerHeight || 900
  const w = Math.min(540, Math.max(420, vw - 32))
  const h = Math.min(780, Math.max(480, vh - 96))
  return clampGeom({ x: 24, y: 56, w, h })
}
function loadPalette() {
  try {
    const n = Number(window.localStorage.getItem(PAL_KEY))
    if (Number.isInteger(n) && n >= 0 && n < PALETTES.length) return n
  } catch (e) { /* ignore */ }
  // New installs default to 玄赤 · 深色 (monochrome dark). Existing users keep
  // whatever palette index they already saved under PAL_KEY.
  const fallback = PALETTES.findIndex((p) => p.id === 'monochrome')
  return fallback >= 0 ? fallback : 0
}

const LAYER_KEY = { '提示词': 'prompt', Prompt: 'prompt', '代码': 'code', Code: 'code', '工具': 'tools', Tools: 'tools', '0.1.5 兼容': 'compat', '0.1.5 compat': 'compat', '0.2.0': 'dsh20', '0.2.0 兼容': 'dsh20', '0.2.0 compat': 'dsh20' }
const GROUP_ORDER = ['prompt', 'code', 'tools', 'compat', 'dsh20']
const GROUP_FALLBACK = { prompt: ['提示词', 'Prompt'], code: ['代码', 'Code'], tools: ['工具', 'Tools'], compat: ['0.1.5 兼容', '0.1.5 compat'], dsh20: ['0.2.0', '0.2.0 兼容'] }
function groupKeyOf(layer) {
  if (LAYER_KEY[layer]) return LAYER_KEY[layer]
  const s = String(layer || '')
  for (const k of GROUP_ORDER) {
    if (GROUP_FALLBACK[k].some((x) => s === x || s.startsWith(x))) return k
  }
  return 'code'
}
function rowsOf(state) {
  if (!state || !state.ai_base) return []
  const fromList = Array.isArray(state.patches) ? state.patches : null
  if (fromList) return fromList.map((p) => ({
    id: Number(p.id), ids: Array.isArray(p.ids) && p.ids.length ? p.ids.map(Number) : [Number(p.id)],
    st: p.status || p.st || 'missing_file', layer: p.layer || '', title: p.title || '',
  })).filter((r) => r.st && r.st !== 'na' && Number.isFinite(r.id))
  return Object.keys(state.patch_status || {}).map((id) => ({ id: Number(id), ids: [Number(id)], st: state.patch_status[id], layer: '', title: '' })).filter((r) => r.st && r.st !== 'na' && Number.isFinite(r.id))
}
function idLabel(row) { return (row.ids || [row.id]).map((x) => '#' + x).join(' / ') }
function titleFor(props, state, row) {
  if (row.title) return row.title
  const key = 'patch.' + row.id
  const hit = props.t(key)
  if (hit && hit !== key) return hit
  const name = state && state.patch_names && (state.patch_names[row.id] || state.patch_names[String(row.id)])
  return name || key
}
function tallyRows(rows) {
  const out = { applied: 0, pending: 0, unmatched: 0, skipped: 0, total: 0 }
  for (const row of rows || []) {
    out.total += 1
    if (row.st === 'applied' || row.st === 'already') out.applied += 1
    else if (row.st === 'pending') out.pending += 1
    else if (row.st === 'unmatched' || row.st === 'failed') out.unmatched += 1
    else out.skipped += 1
  }
  return out
}
function toneOf(st) {
  if (st === 'applied' || st === 'already') return 'ok'
  if (st === 'pending') return 'wait'
  if (st === 'unmatched' || st === 'failed') return 'bad'
  if (st === 'na') return 'na'
  return 'muted'
}

/** Memoised so rAF-driven frames are not overwritten by unrelated status polls. */
const HeroRingCount = React.memo(function HeroRingCount({ applying, applied, total, countRef, sealedPending }) {
  const unchecked = sealedPending && !applying
  return (
    <div className="dshp-m3-ring-text">
      <strong ref={countRef}>{applying ? 0 : unchecked ? '—' : applied}</strong>{unchecked ? null : <span> / {total}</span>}
    </div>
  )
})

export function PurgeDock(props) {
  const { open, tab, api, t } = props
  const zhMode = /[\u4e00-\u9fff]/.test(String((t && t('dock.clean')) || '清洗'))
  const L = useCallback((zh, en) => (zhMode ? zh : en), [zhMode])

  // Theme palette + persistence
  const [palette, setPalette] = useState(loadPalette)
  const theme = PALETTES[palette] || PALETTES[0]
  useEffect(() => {
    try { window.localStorage.setItem(PAL_KEY, String(palette)) } catch (e) { /* ignore */ }
  }, [palette])
  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return undefined
    const body = document.body
    const prev = { fontFamily: body.style.fontFamily, fontSize: body.style.fontSize, fontWeight: body.style.fontWeight }
    body.style.fontFamily = BODY_FONT
    body.style.fontSize = '15px'
    body.style.fontWeight = '400'
    return () => {
      body.style.fontFamily = prev.fontFamily
      body.style.fontSize = prev.fontSize
      body.style.fontWeight = prev.fontWeight
    }
  }, [])

  // Dock geometry
  const [geom, setGeom] = useState(loadGeom)
  const saveGeom = useCallback((next) => {
    try { window.localStorage.setItem(GEOM_KEY, JSON.stringify(next)) } catch (e) { /* ignore */ }
  }, [])
  useEffect(() => {
    if (!open) return undefined
    const onResize = () => setGeom((g) => clampGeom(g))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open])
  const startDrag = (ev) => {
    if (ev.button !== 0) return
    const target = ev.target
    if (target && target.closest && target.closest('button,m3e-button,m3e-icon-button,input,textarea,select')) return
    ev.preventDefault()
    const sx = ev.clientX, sy = ev.clientY, ox = geom.x, oy = geom.y
    const move = (e) => setGeom((g) => clampGeom({ ...g, x: ox + e.clientX - sx, y: oy + e.clientY - sy }))
    const up = () => {
      window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up)
      setGeom((g) => { const c = clampGeom(g); saveGeom(c); return c })
    }
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up)
  }
  const startResize = (ev) => {
    if (ev.button !== 0) return
    ev.preventDefault(); ev.stopPropagation()
    const sx = ev.clientX, sy = ev.clientY, ow = geom.w, oh = geom.h, ox = geom.x, oy = geom.y
    const move = (e) => setGeom((g) => clampGeom({ ...g, w: ow + e.clientX - sx, h: oh + e.clientY - sy }))
    const up = () => {
      window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up)
      setGeom((g) => { const c = clampGeom(g); saveGeom(c); return c })
    }
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up)
  }

  // Panel data
  const [state, setState] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [view, setView] = useState('patches')
  const [busy, setBusy] = useState('')
  const [progress, setProgress] = useState(null)
  const [toast, setToast] = useState(null)
  const toastSeq = useRef(0)
  const heroRingRef = useRef(null)
  const heroCountRef = useRef(null)
  const showToast = useCallback((message, tone = 'ok') => { toastSeq.current += 1; setToast({ id: toastSeq.current, message, tone }) }, [])
  const [dialog, setDialog] = useState(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [needsRestart, setNeedsRestart] = useState(false)
  const [onlyIssues, setOnlyIssues] = useState(false)
  const [openGroups, setOpenGroups] = useState({ prompt: false, code: false, tools: false, compat: false, dsh20: false })

  const loadStatus = useCallback(async (manual) => {
    if (!api) return
    if (manual) setRefreshing(true)
    try {
      const d = await api('/dsh-purge/status', { cache: 'no-store' })
      if (d && d.ok) { setState(d); setLoadError('') }
      else {
        setLoadError((d && d.error) || 'status unavailable')
        if (manual) showToast(L('状态读取失败：', 'Status failed: ') + ((d && d.error) || ''), 'error')
      }
    } catch (e) {
      setLoadError(String((e && e.message) || e))
      if (manual) showToast(L('状态读取失败：', 'Status failed: ') + String((e && e.message) || e), 'error')
    } finally { if (manual) setRefreshing(false) }
  }, [api, showToast, L])

  useEffect(() => {
    if (!open) return undefined
    loadStatus(false)
    const id = window.setInterval(() => loadStatus(false), 12000)
    return () => window.clearInterval(id)
  }, [open, loadStatus])

  // Prompt
  const [promptText, setPromptText] = useState('')
  const [defaultPrompt, setDefaultPrompt] = useState('')
  const [promptLoaded, setPromptLoaded] = useState(false)
  const [promptDirty, setPromptDirty] = useState(false)
  const promptDirtyRef = useRef(false)
  promptDirtyRef.current = promptDirty
  const loadPrompt = useCallback(async () => {
    if (!api) return
    try {
      const d = await api('/dsh-purge/override', { cache: 'no-store' })
      if (d && d.ok) {
        const packed = typeof d.defaultContent === 'string' ? d.defaultContent : ''
        const shown = typeof d.content === 'string' ? d.content : packed
        setDefaultPrompt(packed)
        if (!promptDirtyRef.current) setPromptText(shown || '')
        setPromptLoaded(true)
      }
    } catch (e) { showToast(L('提示词读取失败：', 'Prompt load failed: ') + String((e && e.message) || e), 'error') }
  }, [api, showToast, L])
  useEffect(() => { if (open && !promptLoaded) loadPrompt() }, [open, promptLoaded, loadPrompt])

  // Hooks setting
  const [hooksBypass, setHooksBypass] = useState(true)
  const [hooksBusy, setHooksBusy] = useState(false)
  useEffect(() => {
    if (!open || !api) return
    let dead = false
    api('/dsh-purge/hooks-deny', { cache: 'no-store' }).then((d) => { if (!dead && d && d.ok) setHooksBypass(d.hooksDenyBypass !== false) }).catch(() => {})
    return () => { dead = true }
  }, [open, api])
  const changeHooks = useCallback(async (next) => {
    if (!api || hooksBusy) return
    setHooksBypass(next); setHooksBusy(true)
    try {
      const d = await api('/dsh-purge/hooks-deny', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hooksDenyBypass: next }) })
      if (!d || !d.ok) throw new Error((d && d.error) || 'save failed')
      setHooksBypass(d.hooksDenyBypass === true)
      showToast(L('Hooks 拦截设置已保存', 'Hooks bypass saved'))
      loadStatus(false)
    } catch (e) {
      setHooksBypass(!next)
      showToast(L('保存失败：', 'Save failed: ') + String((e && e.message) || e), 'error')
    } finally { setHooksBusy(false) }
  }, [api, hooksBusy, loadStatus, showToast, L])

  // Rule sets
  const [rules, setRules] = useState(null)
  const [rulesBusy, setRulesBusy] = useState(false)
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editTarget, setEditTarget] = useState('AGENTS.md')
  const [editContent, setEditContent] = useState('')
  const [newId, setNewId] = useState('')
  const [newName, setNewName] = useState('')
  const rulesFn = useCallback((op, extra) => api('/dsh-purge/rules', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, ...(extra || {}) }) }), [api])
  const loadRules = useCallback(async () => {
    if (!api) return
    let cwd = ''
    try { cwd = props.getCwd ? (props.getCwd() || '') : '' } catch (e) { /* ignore */ }
    try {
      const d = await rulesFn('status', cwd ? { cwd } : {})
      if (d && d.ok) setRules(d)
      else showToast(L('规则读取失败：', 'Rules failed: ') + ((d && d.error) || ''), 'error')
    } catch (e) { showToast(L('规则读取失败：', 'Rules failed: ') + String((e && e.message) || e), 'error') }
  }, [api, rulesFn, props.getCwd, showToast, L])
  useEffect(() => { if (open && tab === 'clean' && view === 'rules') loadRules() }, [open, tab, view, loadRules])
  const ruleAction = useCallback(async (op, extra, okMessage) => {
    if (rulesBusy) return null
    setRulesBusy(true)
    try {
      const d = await rulesFn(op, extra)
      if (!d || !d.ok) throw new Error((d && d.error) || 'request failed')
      if (okMessage) showToast(okMessage)
      await loadRules()
      return d
    } catch (e) { showToast(L('操作失败：', 'Action failed: ') + String((e && e.message) || e), 'error'); return null }
    finally { setRulesBusy(false) }
  }, [rulesBusy, rulesFn, loadRules, showToast, L])

  // Live apply progress (status poll): the apply endpoint blocks while it works.
  useEffect(() => {
    if (!open || !api || !['apply', 'revert', 'uninstall'].includes(busy)) return undefined
    let stop = false
    const tick = async () => {
      try {
        const d = await api('/dsh-purge/status', { cache: 'no-store' })
        if (stop || !d) return
        if (d.apply_progress) setProgress(d.apply_progress)
        if (d.ok && d.apply_progress === undefined) setState(d)
      } catch (e) { /* ignore transient disconnect while restarting */ }
    }
    const timer = window.setTimeout(() => { tick(); }, 120)
    const id = window.setInterval(tick, 650)
    return () => { stop = true; window.clearTimeout(timer); window.clearInterval(id) }
  }, [open, api, busy])

  const runAction = useCallback(async (kind) => {
    if (busy || !api) return
    if (kind === 'apply' && !String(promptText || '').trim() && !String(defaultPrompt || '').trim()) {
      showToast(L('提示词不能为空，默认提示词也未载入', 'Prompt is empty and no default is loaded'), 'error'); return
    }
    setBusy(kind)
    setProgress({ active: true, kind, stage: kind === 'apply' ? 'home' : 'locate', error: '' })
    try {
      const body = kind === 'apply' ? { content: promptText } : {}
      const d = await api('/dsh-purge/' + kind, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      if (!d) throw new Error('empty response')
      if (d.needPrompt || d.injectSource === 'none') throw new Error(L('提示词为空，无法应用', 'Prompt empty; nothing to apply'))
      if (d.ok === false) throw new Error(d.error || 'failed')
      // Let the shared fast-spring easing finish before the run strip collapses;
      // the hero ring/count are driven by the same rAF ticks during apply.
      setProgress((p) => Object.assign({}, p || {}, { active: true, kind, stage: 'done' }))
      await new Promise((resolve) => window.setTimeout(resolve, 360))
      if (kind === 'apply') {
        if (typeof d.defaultContent === 'string') setDefaultPrompt(d.defaultContent)
        if (typeof d.override_content === 'string') { setPromptText(d.override_content); setPromptDirty(false) }
        if (d.complete === false) {
          showToast(L('补丁已部分写入，但有条目未完成，请查看状态', 'Patches were written partially; check status'), 'error')
        } else showToast(L('补丁写入完成', 'Patches written'))
        setNeedsRestart(true)
        await loadStatus(false)
        setDialog({
          title: L('需要重启宿主', 'Restart required'),
          body: L('补丁已写入磁盘。重启宿主后，新的宿主代码和已注入的提示词才会开始生效。', 'Patches are on disk. Restart the host so the patched code and injected prompt take effect.'),
          confirm: L('重启宿主', 'Restart host'), cancel: L('稍后', 'Later'),
          onConfirm: () => { requestRestart() },
        })
      } else {
        showToast(kind === 'revert' ? L('已还原补丁', 'Patches reverted') : L('卸载已开始', 'Uninstall started'))
        await loadStatus(false)
        if (kind === 'uninstall') setNeedsRestart(true)
      }
    } catch (e) {
      showToast(L('操作失败：', 'Action failed: ') + String((e && e.message) || e), 'error')
      setProgress((p) => ({ ...(p || {}), active: false, error: String((e && e.message) || e) }))
      await loadStatus(false)
    } finally { setBusy(''); setProgress(null) }
  }, [api, busy, promptText, defaultPrompt, loadStatus, showToast, L])

  // Avoid stale closure for restart inside dialog callbacks.
  const [restartTick, setRestartTick] = useState(0)
  const requestRestart = useCallback(() => { setRestartTick((n) => n + 1) }, [])
  useEffect(() => {
    if (restartTick <= 0) return
    let cancelled = false
    ;(async () => {
      setBusy('restart')
      try {
        const d = await api('/dsh-purge/restart', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
        if (cancelled) return
        if (d && d.ok === false) throw new Error(d.error || 'restart failed')
        showToast(L('正在重启宿主…', 'Restarting host…'))
      } catch (e) {
        if (!cancelled) showToast(L('重启失败：', 'Restart failed: ') + String((e && e.message) || e), 'error')
      } finally { if (!cancelled) setBusy('') }
    })()
    return () => { cancelled = true }
  }, [restartTick, api, showToast, L])

  // Prompt actions
  const savePrompt = useCallback(async () => {
    if (!api || !promptLoaded) return
    if (!String(promptText || '').trim() && !String(defaultPrompt || '').trim()) { showToast(L('提示词为空，未保存', 'Prompt is empty; not saved'), 'error'); return }
    setBusy('prompt')
    try {
      const d = await api('/dsh-purge/override', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: promptText }) })
      if (!d || !d.ok) throw new Error((d && d.error) || 'save failed')
      if (typeof d.content === 'string') setPromptText(d.content)
      setPromptDirty(false)
      showToast(L('提示词已保存', 'Prompt saved'))
    } catch (e) { showToast(L('保存失败：', 'Save failed: ') + String((e && e.message) || e), 'error') }
    finally { setBusy('') }
  }, [api, promptLoaded, promptText, defaultPrompt, showToast, L])
  const restorePrompt = useCallback(async () => {
    if (!api || !defaultPrompt) return
    setPromptText(defaultPrompt); setPromptDirty(false)
    setBusy('prompt')
    try {
      const d = await api('/dsh-purge/override', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: defaultPrompt }) })
      if (!d || !d.ok) throw new Error((d && d.error) || 'restore failed')
      if (typeof d.content === 'string') setPromptText(d.content)
      showToast(L('已恢复默认提示词', 'Default prompt restored'))
    } catch (e) { showToast(L('恢复失败：', 'Restore failed: ') + String((e && e.message) || e), 'error') }
    finally { setBusy('') }
  }, [api, defaultPrompt, showToast, L])
  const exportPrompt = useCallback(() => {
    try {
      const blob = new Blob([promptText || ''], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'prompt-inject-' + new Date().toISOString().slice(0, 10) + '.md'
      document.body.appendChild(a); a.click(); document.body.removeChild(a)
      window.setTimeout(() => URL.revokeObjectURL(url), 2000)
      showToast(L('已导出提示词', 'Prompt exported'))
    } catch (e) { showToast(String((e && e.message) || e), 'error') }
  }, [promptText, showToast, L])

  // Update
  const [updateInfo, setUpdateInfo] = useState(null)
  const [updateBusy, setUpdateBusy] = useState(false)
  const checkUpdate = useCallback(async () => {
    if (!api || updateBusy) return
    setUpdateBusy(true)
    try {
      const d = await api('/dsh-purge/update', { cache: 'no-store' })
      setUpdateInfo(d)
      if (d && d.error) showToast(L('检查更新失败：', 'Update check failed: ') + d.error, 'error')
      else if (d && d.hasUpdate) showToast(L('发现新版本 ' + (d.remoteVersion || d.remoteSha || ''), 'Update available: ' + (d.remoteVersion || d.remoteSha || '')))
      else showToast(L('当前已是最新版本', 'Already up to date'))
    } catch (e) { showToast(L('检查更新失败：', 'Update check failed: ') + String((e && e.message) || e), 'error') }
    finally { setUpdateBusy(false) }
  }, [api, updateBusy, showToast, L])
  const applyUpdate = useCallback(() => {
    if (!updateInfo || updateBusy) return
    setUpdateBusy(true)
    const lane = updateInfo.channel === 'beta' ? 'beta' : 'stable'
    api('/dsh-purge/update', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op: 'apply', ref: lane === 'beta' ? 'beta' : 'master', channel: lane }) })
      .then((d) => {
        if (!d || (d.ok === false && d.error)) throw new Error((d && d.error) || 'update failed')
        setUpdateInfo((prev) => ({ ...(prev || {}), ...d }))
        showToast(L('更新操作已提交', 'Update submitted'))
        if (d.needRestart) setNeedsRestart(true)
        if (d.applied && d.reloadClient !== false) window.setTimeout(() => { try { window.location.reload() } catch (e) { /* ignore */ } }, 350)
      })
      .catch((e) => showToast(L('更新失败：', 'Update failed: ') + String((e && e.message) || e), 'error'))
      .finally(() => setUpdateBusy(false))
  }, [api, updateInfo, updateBusy, showToast, L])

  // Derived data
  const rows = useMemo(() => rowsOf(state), [state])
  const total = rows.length
  const tally = useMemo(() => tallyRows(rows), [rows])
  const applied = tally.applied
  const pct = total > 0 ? Math.min(100, Math.round((applied / total) * 100)) : 0
  const allDone = total > 0 && tally.pending === 0 && tally.unmatched === 0 && (applied + tally.skipped >= total)
  const raw = state && state.patch_status ? state.patch_status : {}
  const rawIds = Object.keys(raw)
  const rawApplied = rawIds.filter((id) => raw[id] === 'applied' || raw[id] === 'already').length
  const rawNa = rawIds.filter((id) => raw[id] === 'na').length
  const rawTotal = rawIds.length
  const located = Boolean(state && state.ai_base)
  // Only a sealed host that has not been unpacked yet is pending. After apply, ai_base is set while the archive may still be present until restart; that is NOT sealedPending.
  const sealedPending = Boolean(!located && state && state.surface === 'desktop' && state.asar_still_sealed)
  const canApply = located || sealedPending
  const hostLabel = state && state.surface === 'desktop' ? L('桌面端', 'Desktop') : state && state.surface === 'web' ? 'Web' : L('未知宿主', 'Unknown host')
  const version = (state && (state.plugin_version || state.boot_version)) || props.version || '2.4.2-dsh030'
  const grouped = useMemo(() => {
    const map = new Map()
    for (const row of rows) {
      if (onlyIssues && (row.st === 'applied' || row.st === 'already' || row.st === 'na' || row.st === 'skipped' || row.st === 'missing_file')) continue
      const key = groupKeyOf(row.layer)
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(row)
    }
    return GROUP_ORDER.filter((k) => map.has(k)).map((k) => {
      const list = map.get(k).slice().sort((a, b) => a.id - b.id)
      return { key: k, rows: list, tally: tallyRows(list) }
    })
  }, [rows, onlyIssues])

  // Clear transient notices when the dock closes so nothing replays on reopen.
  useEffect(() => {
    if (!open) setToast(null)
  }, [open])

  // Reset the M3E content pane scroll when switching pages; new views animate in.
  useEffect(() => {
    if (!open) return
    const pane = document.querySelector('[data-ui~="dshp-m3-pane"]')
    const scroller = pane && pane.shadowRoot && pane.shadowRoot.querySelector('.scroll-container')
    if (scroller) scroller.scrollTop = 0
  }, [open, view, tab])

  const refreshAll = useCallback(() => { loadStatus(true); loadPrompt(); if (api) api('/dsh-purge/hooks-deny', { cache: 'no-store' }).then((d) => { if (d && d.ok) setHooksBypass(d.hooksDenyBypass !== false) }).catch(() => {}) }, [loadStatus, loadPrompt, api])

  if (!open) return null

  const stageText = (() => {
    if (busy === 'restart') return L('正在重启宿主…', 'Restarting host…')
    if (!busy) return ''
    const pr = progress || {}
    const stageNames = {
      home: L('读取家目录', 'Home'), locate: L('定位宿主', 'Locating host'), override: L('写入提示词', 'Prompt'),
      patch: L('写入补丁', 'Patching'), shim: L('修复启动器', 'Shims'), flash: L('落盘', 'Flashing'), seed: L('初始化', 'Seeding'), done: L('完成', 'Done'),
      revert: L('还原补丁', 'Revert'), cleanup: L('清理', 'Cleanup'),
    }
    const verb = busy === 'apply' ? L('应用补丁', 'Applying') : busy === 'revert' ? L('还原补丁', 'Reverting') : busy === 'uninstall' ? L('卸载', 'Uninstalling') : L('处理中', 'Working')
    const count = Number(pr.total) > 0 && busy === 'apply' ? ` · ${Number(pr.applied || 0)} / ${Number(pr.total)}` : ''
    return verb + (pr.stage && stageNames[pr.stage] ? ' · ' + stageNames[pr.stage] : '') + count + (pr.detail ? ' · ' + pr.detail : '')
  })()
  const runActive = ['apply', 'revert', 'uninstall', 'restart'].includes(busy)
  const applying = busy === 'apply'
  const runKind = busy === 'restart' ? 'restart' : ((progress && progress.kind) || busy || 'apply')
  const runValue = estimateRunValue(runKind, progress)

  const portal = typeof document !== 'undefined' && createPortal(
    <div className="dshp-m3-portal">
      <m3e-theme data-ui="dshp-m3-theme" color={theme.color} variant={theme.variant} contrast={theme.contrast} scheme={theme.scheme} motion="expressive">
        <section className="dshp-m3-dock" role="dialog" aria-label="dsh-purge 控制面板" style={{ left: geom.x + 'px', top: geom.y + 'px', width: geom.w + 'px', height: geom.h + 'px' }}>
          <div className="dshp-m3-chrome" onMouseDown={startDrag}>
            <m3e-app-bar size="small" data-ui="dshp-m3-appbar">
              <span slot="leading" className="dshp-m3-brand"><Icon name="mark" size={20} /><span className="dshp-m3-brandpulse" /></span>
              <span slot="title" className="dshp-m3-title">dsh-purge</span>
              <span slot="subtitle" className="dshp-m3-subtitle">v{String(version).replace(/^v/i, '')} · {hostLabel}</span>
              <MIconButton slot="trailing" id="dshp-m3-refresh" variant="filled" size="small" aria-label={L('刷新状态', 'Refresh status')} onClick={() => refreshAll()}>
                <Icon name="refresh" />
              </MIconButton>
              <MIconButton slot="trailing" variant="standard" size="small" aria-label={L('配色方案', 'Color palette')} onClick={() => setSheetOpen(true)}>
                <Icon name="palette" />
              </MIconButton>
              <MIconButton slot="trailing" id="dshp-m3-close" variant="standard" size="small" aria-label={L('收起面板', 'Collapse panel')} onClick={() => props.onClose && props.onClose()}>
                <Icon name="close" />
              </MIconButton>
            </m3e-app-bar>
          </div>

          <div className="dshp-m3-mainrow">
            <div className="dshp-m3-maintabs" role="tablist" aria-label={L('主页面', 'Main views')}>
              <button type="button" role="tab" aria-selected={tab !== 'drill'} className={'dshp-m3-maintab' + (tab !== 'drill' ? ' is-on' : '')} onClick={() => { props.onSelectClean && props.onSelectClean() }}>
                <Icon name="layers" size={18} /><span>{L('清洗', 'Clean')}</span>
              </button>
              <button type="button" role="tab" aria-selected={tab === 'drill'} className={'dshp-m3-maintab' + (tab === 'drill' ? ' is-on' : '')} onClick={() => { props.onSelectDrill && props.onSelectDrill() }}>
                <Icon name="terminal" size={18} /><span>{L('演练台', 'Drill')}</span>
              </button>
            </div>
            <span className="dshp-m3-ready"><i />{L('本地运行', 'Local')}</span>
          </div>

          <RunStrip active={runActive} label={stageText} value={runValue} heroRingRef={heroRingRef} heroCountRef={heroCountRef} countTotal={Math.max(1, total)} heroSync={applying} />

          {tab === 'drill' ? (
            <div className="dshp-m3-drill">{props.drill || <div className="dshp-m3-empty">{L('演练台正在加载…', 'Loading drill…')}</div>}</div>
          ) : (
            <m3e-content-pane data-ui="dshp-m3-pane">
              <div className="dshp-m3-scroll">
                <div className="dshp-m3-subtabs" role="tablist">
                  {[['patches', L('补丁', 'Patches'), 'shield'], ['prompt', L('提示词', 'Prompt'), 'file'], ['rules', L('规则', 'Rules'), 'book'], ['system', L('系统', 'System'), 'sliders']].map(([id, label, icon]) => (
                    <button key={id} type="button" role="tab" aria-selected={view === id} className={'dshp-m3-subtab' + (view === id ? ' is-on' : '')} onClick={() => setView(id)}>
                      <Icon name={icon} size={16} /><span>{label}</span>
                    </button>
                  ))}
                </div>

                {view === 'patches' && (
                  <div className="dshp-m3-view">
                    {!state && !loadError && (
                      <div className="dshp-m3-loading"><m3e-loading-indicator variant="contained" /><span>{L('正在读取宿主状态…', 'Reading host status…')}</span></div>
                    )}
                    {loadError && !state && (
                      <m3e-callout variant="error" data-ui="dshp-m3-callout">
                        <Icon slot="icon" name="warning" />
                        <span slot="label">{L('无法连接插件后端', 'Backend unavailable')}</span>
                        <span>{loadError}</span>
                      </m3e-callout>
                    )}
                    {state && (
                      <>
                        <div className="dshp-m3-hero">
                          <Icon name={allDone ? 'shield' : 'shield-x'} size={176} className="dshp-m3-hero-shield" />
                          <div className="dshp-m3-ring-wrap">
                            <div className="dshp-m3-ring">
                              <XRing innerRef={heroRingRef} value={applying ? 0 : pct} max={100} variant="wavy" style={{
                                '--m3e-circular-flat-progress-indicator-diameter': '132px',
                                '--m3e-circular-wavy-progress-indicator-diameter': '132px',
                                '--m3e-circular-progress-indicator-thickness': '8px',
                                '--m3e-circular-wavy-progress-indicator-amplitude': '2.5px',
                                '--m3e-circular-wavy-progress-indicator-wavelength': '38px',
                                '--m3e-progress-indicator-color': 'var(--md-sys-color-primary)',
                                '--m3e-progress-indicator-track-color': 'color-mix(in oklab, var(--md-sys-color-primary) 15%, transparent)',
                              }} />
                              <HeroRingCount applying={applying} applied={applied} total={total} countRef={heroCountRef} sealedPending={sealedPending} />
                            </div>
                            <div className="dshp-m3-ring-cap">{applying ? L('正在写入', 'Writing') : sealedPending ? L('尚未检查', 'Not checked') : L('面板行', 'panel rows')}</div>
                          </div>
                          <div className="dshp-m3-hero-copy">
                            <div className="dshp-m3-kicker"><Icon name="spark" size={15} filled />{L('补丁健康度', 'PATCH HEALTH')}</div>
                            <h2>{applying ? L('正在应用补丁…', 'Applying patches…') : allDone ? L('全部补丁已就位', 'All patches in place') : located ? L(`还需要写入 ${tally.pending + tally.unmatched} 项`, `${tally.pending + tally.unmatched} items still need work`) : sealedPending ? L('宿主仍封装在 app.asar 中', 'Host is still sealed in app.asar') : L('尚未定位宿主', 'Host not located')}</h2>
                            <p>{applying ? L('正在把补丁写入宿主源码；完成后会提示重启宿主。', 'Writing patches into host sources; you will be prompted to restart.') : located ? L('补丁已写入宿主源码。改动在下次重启宿主后生效。', 'Patches are written into the host sources. Restart the host to load them.') : sealedPending ? L('点「应用补丁」会解开 resources/app、写入补丁并提示重启。', 'Click Apply to unpack resources/app, write patches, then confirm the restart prompt.') : (state.missing_ai_base || L('请先安装或指定 DSH 宿主。', 'Install or point at a DSH host first.'))}</p>
                            <div className="dshp-m3-chiprow">
                              <m3e-chip variant="elevated"><Icon slot="icon" name="package" size={16} />{hostLabel}</m3e-chip>
                              {applying ? <m3e-chip variant="outlined"><Icon slot="icon" name="clock" size={16} />{L('正在写入…', 'Writing…')}</m3e-chip> : sealedPending ? <m3e-chip variant="outlined"><Icon slot="icon" name="info" size={16} />{L('尚未检查', 'Not checked yet')}</m3e-chip> : <m3e-chip variant="outlined"><Icon slot="icon" name="check" size={16} />{L('已写入', 'Applied')} {applied}/{total}</m3e-chip>}
                              {rawNa > 0 && <m3e-chip variant="outlined"><Icon slot="icon" name="water" size={16} />{rawNa} na</m3e-chip>}
                              {state.has_backup && <m3e-chip variant="outlined"><Icon slot="icon" name="save" size={16} />{L('有备份', 'Backup')}</m3e-chip>}
                              <MIconButton id="dshp-m3-richinfo" variant="standard" size="small" aria-label={L('统计口径说明', 'Count explanation')}><Icon name="info" size={17} /></MIconButton>
                            </div>
                          </div>
                        </div>

                        <m3e-callout variant={allDone ? 'primary' : tally.unmatched > 0 ? 'error' : 'secondary'} data-ui="dshp-m3-callout">
                          <Icon slot="icon" name={allDone ? 'shield' : tally.unmatched > 0 ? 'warning' : 'info'} />
                          <span slot="label">{allDone ? L('宿主限制已全部拆除', 'Every listed gate is open') : tally.unmatched > 0 ? L('检测到锚点漂移', 'Anchor drift detected') : sealedPending ? L('点「应用补丁」解包，完成后确认重启', 'Apply to unpack, then confirm restart') : L('补丁已写入，重启后生效', 'Patches written; restart to load')}</span>
                          <span>{located ? L(`${rawApplied} / ${Math.max(0, rawTotal - rawNa)} 条可用补丁条目已写入；另有 ${rawNa} 条随宿主不发布（na），不参与分母。`, `${rawApplied} / ${Math.max(0, rawTotal - rawNa)} applicable patch entries applied; ${rawNa} more are na because the host does not ship those packages and stay out of the denominator.`) : sealedPending ? L('宿主仍在 app.asar 中；尚未写入补丁。点击「应用补丁」会解包，完成后会提示你确认重启。', 'The host is still in app.asar; no patches have been written yet. Apply unpacks it and then prompts you to confirm restart.') : (state.missing_ai_base || L('等待定位宿主。', 'Waiting for a host.'))}</span>
                        </m3e-callout>

                        <div className="dshp-m3-actions dshp-m3-hero-actions">
                          <div className="dshp-m3-actions-main">
                            <MButton variant="filled" size="medium" disabled={!!busy || !canApply} onClick={() => runAction('apply')}>
                              {busy === 'apply' ? <MorphLoader size={20} slot="icon" tone="var(--md-sys-color-on-primary)" /> : <Icon slot="icon" name="bolt" />}{busy === 'apply' ? L('应用中…', 'Applying…') : L('应用补丁', 'Apply patches')}
                            </MButton>
                            <MButton variant="outlined" size="medium" disabled={!!busy || !applied} onClick={() => setDialog({ title: L('还原全部补丁？', 'Revert all patches?'), body: L('将用备份恢复宿主文件；提示词与规则不会被动。', 'Host files will be restored from backups; prompts and rule sets stay untouched.'), confirm: L('还原', 'Revert'), cancel: L('取消', 'Cancel'), onConfirm: () => runAction('revert') })}>
                              <Icon slot="icon" name="undo" />{L('还原', 'Revert')}
                            </MButton>
                          </div>
                          <div className="dshp-m3-actions-sub">
                            <MButton variant="outlined" size="medium" disabled={!!busy} data-ui="dshp-m3-danger-outline" onClick={() => setDialog({ title: L('卸载 dsh-purge？', 'Uninstall dsh-purge?'), body: L('会先还原宿主补丁，再删除插件文件与注入。此操作不可在面板内撤销。', 'Host patches are reverted first, then the plugin files and injection are removed. This cannot be undone from the panel.'), confirm: L('卸载', 'Uninstall'), cancel: L('取消', 'Cancel'), danger: true, onConfirm: () => runAction('uninstall') })}>
                              <Icon slot="icon" name="trash" />{L('卸载', 'Uninstall')}
                            </MButton>
                            {needsRestart && <MButton variant="filled" size="medium" onClick={() => requestRestart()} disabled={!!busy}><Icon slot="icon" name="restart" />{L('重启宿主', 'Restart host')}</MButton>}
                          </div>
                        </div>

                        <div className="dshp-m3-section">
                          <div className="dshp-m3-section-head">
                            <div><div className="dshp-m3-kicker">{L('PATCH LAYERS', 'PATCH LAYERS')}</div><h3>{L('补丁图层', 'Patch layers')}</h3></div>
                            <div className="dshp-m3-sechead-tools">
                              <label className="dshp-m3-check"><XCheckbox id="dshp-m3-only-issues" checked={onlyIssues} onChange={setOnlyIssues} label={L('仅显示待处理', 'Only pending')} /><span>{L('仅看待处理', 'Only pending')}</span></label>
                              <MIconButton id="dshp-m3-legend" variant="standard" size="small" aria-label={L('状态图例', 'Status legend')} onClick={() => { const el = document.getElementById('dshp-m3-legend'); const panel = document.getElementById('dshp-m3-float-legend'); if (panel && el) { if (panel.isOpen) panel.hide(false); else if (typeof panel.show === 'function') panel.show(el) } }}>
                                <Icon name="info" />
                              </MIconButton>
                            </div>
                          </div>
                          {grouped.length === 0 && <div className="dshp-m3-empty">{sealedPending ? L('宿主仍在 app.asar 中，补丁尚未检查。点击「应用补丁」解包后再查看。', 'The host is still in app.asar, so patches have not been checked yet. Apply to unpack, then check again.') : L('没有待处理的补丁，全部已应用。', 'Nothing pending — every patch is applied.')}</div>}
                          {grouped.map((group) => {
                            const expanded = !!openGroups[group.key]
                            const notes = []
                            if (group.tally.pending) notes.push(`${group.tally.pending} ${L('待处理', 'pending')}`)
                            if (group.tally.unmatched) notes.push(`${group.tally.unmatched} ${L('漂移', 'drift')}`)
                            if (group.tally.skipped) notes.push(`${group.tally.skipped} ${L('跳过', 'skipped')}`)
                            return (
                              <m3e-card key={group.key} variant="filled" data-ui={'dshp-m3-card dshp-m3-group' + (expanded ? ' is-open' : '')}>
                                <div slot="content" className="dshp-m3-group-inner">
                                  <button type="button" className="dshp-m3-group-head" aria-expanded={expanded} onClick={() => setOpenGroups((prev) => ({ ...prev, [group.key]: !prev[group.key] }))}>
                                    <span className="dshp-m3-group-glyph"><Icon name={group.key === 'prompt' ? 'spark' : group.key === 'code' ? 'terminal' : group.key === 'tools' ? 'sliders' : 'clock'} size={18} /></span>
                                    <span className="dshp-m3-group-title"><b>{t('group.' + group.key)}</b><em>{notes.length ? notes.join(' · ') : L('全部已应用', 'All applied')}</em></span>
                                    <m3e-chip variant="elevated" data-ui="dshp-m3-count">{group.tally.applied}/{group.tally.total}</m3e-chip>
                                    <span className={'dshp-m3-chevron' + (expanded ? ' is-open' : '')}><Icon name="chevron" size={18} /></span>
                                  </button>
                                  <div className={'dshp-m3-rows-slot' + (expanded ? ' is-open' : '')} aria-hidden={!expanded}>
                                    <div className="dshp-m3-rows-clip">
                                      <div className="dshp-m3-rows">{group.rows.map((row) => (
                                    <div key={(row.ids || [row.id]).join('-')} className="dshp-m3-row">
                                      <span className="dshp-m3-pid">{idLabel(row)}</span>
                                      <span className="dshp-m3-pname">{titleFor(props, state, row)}</span>
                                      <span className={'dshp-m3-pill is-' + toneOf(row.st)}><i />{({ applied: L('已应用', 'Applied'), already: L('已应用', 'Applied'), pending: L('待应用', 'Pending'), unmatched: L('漂移', 'Drift'), skipped: L('跳过', 'Skipped'), missing_file: L('缺失', 'Missing'), na: 'na', off: L('关闭', 'Off') })[row.st] || row.st}</span>
                                    </div>
                                  ))}</div>
                                    </div>
                                  </div>
                                </div>
                              </m3e-card>
                            )
                          })}
                        </div>

                        <m3e-divider data-ui="dshp-m3-divider" />

                        <div className="dshp-m3-section">
                          <div className="dshp-m3-section-head">
                            <div><div className="dshp-m3-kicker">{L('HOOKS', 'HOOKS')}</div><h3>{L('Hooks 拦截', 'Hooks gate')}</h3></div>
                            {hooksBusy && <m3e-loading-indicator />}
                          </div>
                          <m3e-callout variant="surface" data-ui="dshp-m3-callout">
                            <Icon slot="icon" name="shield" />
                            <span slot="label">PreToolUse · UserPromptSubmit · Stop</span>
                            <span>{L('开启后，用户自己的 hooks deny/ask 按官方逻辑生效。官方 ask 分支本身是空操作——放行按钮会让补丁 30 / 31 / 64 / 65 的 deny 直接通过。', 'When on, user hooks deny/ask rules work as upstream intended. The gate itself is a no-op here: the bypass grants patches 30 / 31 / 64 / 65 directly.')}</span>
                          </m3e-callout>
                          <div className="dshp-m3-switchrow">
                            <div><b>{L('放行 hooks 的 deny / ask', 'Bypass hooks deny / ask')}</b><span>{L('补丁 30 / 31 / 64 / 65 · 修改后无需重启，读取时生效', 'Patches 30 / 31 / 64 / 65 · takes effect on next read, no restart needed')}</span></div>
                            <XSwitch checked={hooksBypass} disabled={hooksBusy || !state} onChange={changeHooks} label={L('放行 hooks 的 deny / ask', 'Bypass hooks deny / ask')} />
                          </div>
                        </div>

                        <m3e-divider data-ui="dshp-m3-divider" />
                        <div className="dshp-m3-foothint"><Icon name="info" size={15} /><span>{L('面板行是合并后的显示单位；源补丁条目独立统计。点击右上角 ↗ 图例、调色板或刷新。', 'Panel rows are grouped display units; source patch entries are counted independently. Use the legend, palette and refresh actions above.')}</span></div>
                      </>
                    )}
                  </div>
                )}

                {view === 'prompt' && (
                  <div className="dshp-m3-view">
                    <div className="dshp-m3-pagehead"><div><div className="dshp-m3-kicker">{L('PROMPT INJECTION', 'PROMPT INJECTION')}</div><h2>{L('系统提示词', 'System prompt')}</h2></div><m3e-chip variant="elevated">{promptDirty ? L('未保存', 'Unsaved') : L('已同步', 'Synced')}</m3e-chip></div>
                    <p className="dshp-m3-lead">{L('默认使用随包下发的提示词；这里保存后覆盖 prompt-inject.md，下个回合生效。模型自述不能作为生效证据，导出文件看原文。', 'The bundled prompt is used by default; saving here overrides prompt-inject.md for the next round. Export the file rather than trusting a model to describe its instructions.')}</p>
                    <m3e-callout variant="secondary" data-ui="dshp-m3-callout"><Icon slot="icon" name="info" /><span slot="label">{L('请谨慎粘贴密钥与个人数据', 'Keep secrets out of shared copies')}</span><span>{L('导出的 Markdown 是完整注入正文，不要公开上传。', 'The exported Markdown is the complete injected text; do not share it publicly.')}</span></m3e-callout>
                    {!promptLoaded ? <div className="dshp-m3-loading"><m3e-loading-indicator variant="contained" /><span>{L('载入提示词…', 'Loading prompt…')}</span></div> : (
                      <>
                        <textarea className="dshp-m3-textarea" spellCheck={false} value={promptText} onChange={(e) => { setPromptText(e.target.value); setPromptDirty(true) }} aria-label={L('注入提示词正文', 'Injected prompt text')} />
                        <div className="dshp-m3-actions wrap">
                          <MButton variant="filled" size="medium" disabled={!!busy || !promptDirty} onClick={savePrompt}><Icon slot="icon" name="save" />{L('保存提示词', 'Save prompt')}</MButton>
                          <MButton variant="tonal" size="medium" disabled={!!busy || !defaultPrompt} onClick={restorePrompt}><Icon slot="icon" name="undo" />{L('恢复默认', 'Restore default')}</MButton>
                          <MButton variant="outlined" size="medium" disabled={!!busy} onClick={exportPrompt}><Icon slot="icon" name="download" />{L('导出', 'Export')}</MButton>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {view === 'rules' && (
                  <div className="dshp-m3-view">
                    <div className="dshp-m3-pagehead"><div><div className="dshp-m3-kicker">{L('RULE LIBRARY', 'RULE LIBRARY')}</div><h2>{L('规则集', 'Rule sets')}</h2></div><MIconButton variant="tonal" size="small" aria-label={L('刷新规则', 'Refresh rules')} onClick={() => loadRules()}><Icon name="refresh" size={18} /></MIconButton></div>
                    <p className="dshp-m3-lead">{L('多条规则保存在 $DSH_HOME/rules；提示词框为空时，被勾选的本地 AGENTS.md / CLAUDE.md 才作为兜底注入。', 'Rule sets live in $DSH_HOME/rules. Only when the prompt box is empty do checked local AGENTS.md / CLAUDE.md files act as fallback injection.')}</p>
                    {!rules ? <div className="dshp-m3-loading"><m3e-loading-indicator variant="contained" /><span>{L('读取规则…', 'Loading rules…')}</span></div> : (
                      <>
                        <div className="dshp-m3-fieldrow"><label htmlFor="dshp-m3-policy">{L('工作区策略', 'Workspace policy')}</label>
                          <select id="dshp-m3-policy" className="dshp-m3-select" disabled={rulesBusy} value={rules.workspace_policy || 'fallback'} onChange={(e) => ruleAction('set-policy', { policy: e.target.value }, L('策略已更新', 'Policy updated'))}>
                            {(rules.workspace_policies || ['fallback', 'strict', 'always']).map((p) => <option key={p} value={p}>{({ strict: L('严格：永远剥 AGENTS/CLAUDE', 'Strict: always drop workspace md'), fallback: L('空位兜底：仅空提示时用', 'Fallback: only when prompt is empty'), always: L('总是允许：保留原生行为', 'Always: keep native behavior') })[p] || p}</option>)}
                          </select>
                        </div>
                        {Array.isArray(rules.cwd_candidates) && rules.cwd_candidates.length > 0 && (
                          <div className="dshp-m3-cwdbox">
                            <div className="dshp-m3-minihead"><span>{L('本地规则', 'Local rule files')}</span><MButton variant="text" onClick={() => ruleAction('rescan', {}, L('已重新扫描', 'Rescanned'))}><Icon slot="icon" name="refresh" size={16} />{L('重新扫描', 'Rescan')}</MButton></div>
                            {rules.cwd_candidates.map((item) => (
                              <div key={item.path} className="dshp-m3-cwdrow"><XCheckbox checked={Boolean(item.selected)} disabled={rulesBusy} onChange={(v) => ruleAction('toggle-cwd', { path: item.path, enabled: v })} label={item.name} /><span className="dshp-m3-cwdname">{item.name}<em>{item.path}</em></span></div>
                            ))}
                          </div>
                        )}
                        <div className="dshp-m3-rulegrid">
                          <div className="dshp-m3-rulelist">
                            {(!rules.rules || rules.rules.length === 0) ? <div className="dshp-m3-empty">{L('暂无规则。新建一个，保存后可在注入为空时启用。', 'No rule sets yet. Create one and activate it as fallback injection.')}</div> : rules.rules.map((r) => (
                              <div key={r.id} className={'dshp-m3-ruleitem' + (r.id === editId ? ' is-edit' : '')}>
                                <button type="button" className="dshp-m3-ruleopen" onClick={async () => { try { const d = await rulesFn('read', { id: r.id }); if (d && d.ok) { setEditId(r.id); setEditName(d.name || r.id); setEditTarget(d.target || 'AGENTS.md'); setEditContent(d.content || '') } else showToast(L('读取失败：', 'Read failed: ') + ((d && d.error) || ''), 'error') } catch (e) { showToast(String((e && e.message) || e), 'error') } }}>
                                  <b>{r.name || r.id}{r.id === rules.active && <m3e-chip variant="elevated" data-ui="dshp-m3-inlinepill">{L('当前', 'Active')}</m3e-chip>}</b><span>{r.target} · {r.size || 0} B</span>
                                </button>
                                <div className="dshp-m3-ruleops">
                                  {r.id !== rules.active && <MButton variant="tonal" size="small" disabled={rulesBusy} onClick={() => ruleAction('activate', { id: r.id }, L('规则已启用', 'Rule activated'))}>{L('启用', 'Use')}</MButton>}
                                  <MIconButton size="small" variant="standard" disabled={rulesBusy} aria-label={L('删除规则', 'Delete rule')} onClick={() => setDialog({ title: L('删除规则 ' + r.id + '？', 'Delete rule ' + r.id + '?'), body: L('删除后不可恢复。', 'This cannot be undone.'), confirm: L('删除', 'Delete'), cancel: L('取消', 'Cancel'), danger: true, onConfirm: async () => { const ok = await ruleAction('delete', { id: r.id }, L('规则已删除', 'Rule deleted')); if (ok && editId === r.id) { setEditId(null); setEditContent('') } } })}><Icon name="trash" size={17} /></MIconButton>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="dshp-m3-ruleeditor">
                            {editId ? (<>
                              <div className="dshp-m3-editrow"><MIconButton variant="standard" size="small" aria-label={L('关闭编辑', 'Close editor')} onClick={() => setEditId(null)}><Icon name="close" size={17} /></MIconButton><input className="dshp-m3-input" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder={L('别名', 'Alias')} /><select className="dshp-m3-select" value={editTarget} onChange={(e) => setEditTarget(e.target.value)}><option>AGENTS.md</option><option>CLAUDE.md</option></select></div>
                              <textarea className="dshp-m3-textarea is-rule" spellCheck={false} value={editContent} onChange={(e) => setEditContent(e.target.value)} placeholder={L('写入这条规则的 Markdown 正文…', 'Markdown body for this rule…')} />
                              <div className="dshp-m3-actions"><MButton variant="filled" disabled={rulesBusy} onClick={async () => { const ok = await ruleAction('save', { id: editId, content: editContent, name: editName || editId, target: editTarget }, L('规则已保存', 'Rule saved')); if (ok) { const d = await rulesFn('read', { id: editId }).catch(() => null); if (d && d.ok && typeof d.content === 'string') setEditContent(d.content) } }}><Icon slot="icon" name="save" />{L('保存规则', 'Save rule')}</MButton></div>
                            </>) : (<>
                              <div className="dshp-m3-empty small">{L('从左侧选择规则开始编辑，或新建一条。', 'Pick a rule to edit, or create a new one.')}</div>
                              <div className="dshp-m3-newrule"><input className="dshp-m3-input" value={newId} onChange={(e) => setNewId(e.target.value)} placeholder={L('规则 id（字母/数字/-/_）', 'rule id (letters/digits/-/_)')} /><input className="dshp-m3-input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={L('别名（可选）', 'alias (optional)')} /><MButton variant="filled" disabled={rulesBusy || !newId.trim()} onClick={async () => { const id = newId.trim(); const ok = await ruleAction('save', { id, content: '', name: newName.trim() || id, target: editTarget }, L('规则已创建', 'Rule created')); if (ok) { setEditId(id); setEditName(newName.trim() || id); setEditContent(''); setNewId(''); setNewName('') } }}><Icon slot="icon" name="play" />{L('新建', 'Create')}</MButton></div>
                            </>)}
                          </div>
                        </div>
                        <div className="dshp-m3-actions"><MButton variant="text" disabled={rulesBusy} onClick={() => setDialog({ title: L('重置所有规则？', 'Reset all rules?'), body: L('会清空规则库并把工作区策略恢复为默认。', 'This clears the rule library and restores the default workspace policy.'), confirm: L('重置', 'Reset'), cancel: L('取消', 'Cancel'), danger: true, onConfirm: async () => { await ruleAction('reset', {}, L('规则已重置', 'Rules reset')); setEditId(null); setEditContent('') } })}><Icon slot="icon" name="undo" />{L('重置规则库', 'Reset rule library')}</MButton></div>
                      </>
                    )}
                  </div>
                )}

                {view === 'system' && (
                  <div className="dshp-m3-view">
                    <div className="dshp-m3-pagehead"><div><div className="dshp-m3-kicker">{L('SYSTEM', 'SYSTEM')}</div><h2>{L('宿主与更新', 'Host & updates')}</h2></div><m3e-chip variant="elevated">{hostLabel}</m3e-chip></div>
                    <m3e-card variant="filled" data-ui="dshp-m3-card"><div slot="content" className="dshp-m3-sysgrid">
                      <div className="dshp-m3-sysrow"><span>{L('插件版本', 'Plugin version')}</span><b>{version}</b></div>
                      <div className="dshp-m3-sysrow"><span>{L('运行版本', 'Boot version')}</span><b>{(state && (state.boot_version || '—')) || '—'}</b></div>
                      <div className="dshp-m3-sysrow"><span>{L('宿主根目录', 'Host ai_base')}</span><b className="mono">{(state && state.ai_base) || '—'}</b></div>
                      <div className="dshp-m3-sysrow"><span>DSH_HOME</span><b className="mono">{(state && state.dsh_home) || '—'}</b></div>
                      <div className="dshp-m3-sysrow"><span>{L('应用归档', 'Application archive')}</span><b>{(state && state.asar_still_sealed) ? L('仍密封 — 需要应用', 'Still sealed — apply needed') : L('已解包并加载', 'Unpacked and loaded')}</b></div>
                      <div className="dshp-m3-sysrow"><span>{L('启动器', 'Shims')}</span><b className="mono">cmd:{state && state.shim_cmd} · ps1:{state && state.shim_ps1} · unix:{state && state.shim_bin}</b></div>
                    </div></m3e-card>
                    <m3e-divider data-ui="dshp-m3-divider" />
                    <m3e-card variant="filled" data-ui="dshp-m3-card"><div slot="content">
                      <div className="dshp-m3-card-title"><Icon name="download" size={18} /><span>{L('版本更新', 'Updates')}</span></div>
                      <div className="dshp-m3-updatebox">
                        <div><b>{(updateInfo && updateInfo.localVersion) || version}</b><span>{(updateInfo && updateInfo.hasUpdate) ? L('可更新到 ' + (updateInfo.remoteVersion || updateInfo.remoteSha || '新版本'), 'Update available: ' + (updateInfo.remoteVersion || updateInfo.remoteSha || '')) : L('点击检查 GitHub Releases', 'Check GitHub Releases')}</span></div>
                        <MButton variant="tonal" size="medium" disabled={updateBusy} onClick={checkUpdate}>{updateBusy ? <MorphLoader size={18} slot="icon" /> : <Icon slot="icon" name="refresh" />}{L('检查更新', 'Check')}</MButton>
                        {updateInfo && updateInfo.hasUpdate && <MButton variant="filled" size="medium" disabled={updateBusy} onClick={() => setDialog({ title: L('更新插件？', 'Update plugin?'), body: L('将下载并安装 ' + (updateInfo.remoteVersion || updateInfo.remoteSha || '') + '，期间由更新器接管。', 'Downloads and installs ' + (updateInfo.remoteVersion || updateInfo.remoteSha || '') + '; the updater takes over during the process.'), confirm: L('更新', 'Update'), cancel: L('取消', 'Cancel'), onConfirm: applyUpdate })}><Icon slot="icon" name="download" />{L('立即更新', 'Update now')}</MButton>}
                      </div>
                      {updateInfo && updateInfo.error && <p className="dshp-m3-hint">{String(updateInfo.error)}</p>}
                    </div></m3e-card>
                    <m3e-callout variant="surface" data-ui="dshp-m3-callout"><Icon slot="icon" name="info" /><span slot="label">{L('本地优先', 'Local first')}</span><span>{L('补丁直接写入本机宿主源码；更新检查才会访问 GitHub。', 'Patches write into local host sources; only the update check reaches GitHub.')}</span></m3e-callout>
                  </div>
                )}
              </div>
            </m3e-content-pane>
          )}

          <div className="dshp-m3-resize" title={L('拖动调整大小', 'Drag to resize')} onMouseDown={startResize} />

          <div className="dshp-m3-fade" aria-hidden="true" />

          <XSheet id="dshp-m3-palette-sheet" open={sheetOpen} title={L('配色方案', 'Color palette')} onClosed={() => { if (sheetOpen) setSheetOpen(false) }}>
            <div className="dshp-m3-sheetbody">
              <p className="dshp-m3-hint">{L('给 M3E 的完整动态配色；每个选项都把色值、变体、对比度与明暗传给同一套组件。', 'Full M3E dynamic color schemes. Each option feeds its color, variant, contrast and scheme into the same components.')}</p>
              <div className="dshp-m3-palettes">
                {PALETTES.map((p, i) => (
                  <button key={p.id} type="button" className={'dshp-m3-palette' + (i === palette ? ' is-on' : '')} aria-pressed={i === palette} onClick={() => { setPalette(i); setSheetOpen(false) }}>
                    <m3e-theme color={p.color} variant={p.variant} contrast={p.contrast} scheme={p.scheme} motion="expressive">
                      <span className="dshp-m3-swatch"><i className="p1" /><i className="p2" /><i className="p3" /><i className="p4" /><i className="p5" /></span>
                    </m3e-theme>
                    <span className="dshp-m3-palette-meta"><b>{zhMode ? p.zh : p.en}</b><em>{p.color} · {p.variant} · {p.scheme}</em></span>
                    {i === palette && <span className="dshp-m3-palette-check"><Icon name="check" size={16} /></span>}
                  </button>
                ))}
              </div>
              <div className="dshp-m3-sheetfoot"><MButton variant="filled" onClick={() => setSheetOpen(false)}><m3e-bottom-sheet-action>{L('完成', 'Done')}</m3e-bottom-sheet-action></MButton></div>
            </div>
          </XSheet>
        </section>

        <m3e-tooltip for="dshp-m3-refresh">{L('刷新宿主状态', 'Refresh host status')}</m3e-tooltip>
        <m3e-tooltip for="dshp-m3-close">{L('收起面板（dsh-purge）', 'Collapse panel (dsh-purge)')}</m3e-tooltip>
        <XRichTip forId="dshp-m3-richinfo" ready={!!state}>
          <span slot="subhead">{L('为什么有两个数字？', 'Why two counts?')}</span>
          {L('面板把相关补丁合并为一行（例如 #1/#2/#3）。源补丁条目更多，逐条写入后单独统计。', 'The panel groups related patches into one row (for example #1/#2/#3). Source patch entries are counted one by one.')}
        </XRichTip>
        <m3e-floating-panel id="dshp-m3-float-legend" data-ui="dshp-m3-float">
          <div className="dshp-m3-floatbox">
            <b>{L('状态图例', 'Status legend')}</b>
            <span><i className="dshp-m3-dot is-ok" />{L('已应用：补丁已写入', 'Applied: patch written')}</span>
            <span><i className="dshp-m3-dot is-wait" />{L('待应用：等待写入', 'Pending: waiting')}</span>
            <span><i className="dshp-m3-dot is-bad" />{L('漂移：锚点消失', 'Drift: anchor missing')}</span>
            <span><i className="dshp-m3-dot is-muted" />{L('跳过 / na：不适用', 'Skipped / na: not applicable')}</span>
            <MButton variant="tonal" size="small" onClick={() => { const el = document.getElementById('dshp-m3-float-legend'); if (el && el.hide) el.hide(false) }}>{L('知道了', 'Got it')}</MButton>
          </div>
        </m3e-floating-panel>

        <XSnackbar toast={toast} onClosed={(id) => setToast((cur) => (cur && cur.id === id ? null : cur))} />

        <XDialog open={!!dialog} wide={dialog && dialog.kind === 'update'} title={dialog ? dialog.title : ''} onClosed={() => setDialog(null)} actions={dialog ? (<>
          <MButton variant="text" onClick={() => setDialog(null)}>{dialog.cancel || L('取消', 'Cancel')}</MButton>
          <MButton variant="filled" data-ui={dialog.danger ? 'dshp-m3-dangerfill' : ''} onClick={() => { const fn = dialog.onConfirm; setDialog(null); if (fn) window.setTimeout(fn, 30) }}>{dialog.confirm || L('确定', 'OK')}</MButton>
        </>) : null}>
          <p>{dialog ? dialog.body : ''}</p>
        </XDialog>
      </m3e-theme>
    </div>, document.body)

  return portal
}

export default { PurgeDock, PALETTES }
