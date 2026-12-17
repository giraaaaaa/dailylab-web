import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'

// 전시장과 실험 방은 같은 room-media 전환 이름을 사용한다.
// React.lazy 대신: 한 번 받아 둔 페이지는 다음부터 곧바로(동기로) 그려진다
export function loadable(load) {
  let mod = null
  let pending = null
  const preload = () => (pending ??= load().then((m) => { mod = m; return m }))
  function Loadable(props) {
    if (!mod) throw preload()
    const Page = mod.default
    return <Page {...props} />
  }
  Loadable.preload = preload
  return Loadable
}

export const pages = {
  sol: loadable(() => import('./pages/LabSol')),
  prominence: loadable(() => import('./pages/LabProminence')),
  shadow: loadable(() => import('./pages/LabShadow')),
  sounding: loadable(() => import('./pages/LabSounding')),
  lastBus: loadable(() => import('./pages/LabLastBus')),
  index: loadable(() => import('./pages/Lab')),
  tactile: loadable(() => import('./pages/LabTactile')),
  horizon: loadable(() => import('./pages/LabHorizon')),
  glass: loadable(() => import('./pages/LabGlass')),
  spatial: loadable(() => import('./pages/LabSpatial')),
  well: loadable(() => import('./pages/LabWell')),
  mirror: loadable(() => import('./pages/LabMirror')),
  radio: loadable(() => import('./pages/LabRadio')),
  wallpaper: loadable(() => import('./pages/LabWallpaper')),
}
const pageOf = { '/sol': pages.sol, '/prominence': pages.prominence, '/shadow': pages.shadow, '/sounding': pages.sounding, '/last-bus': pages.lastBus, '/tiles': pages.tactile, '/surface': pages.tactile, '/horizon': pages.horizon, '/glass': pages.glass, '/portal': pages.spatial, '/city': pages.spatial, '/well': pages.well, '/mirror': pages.mirror, '/radio': pages.radio, '/wallpaper': pages.wallpaper }
export const preloadPath = (to) => (pageOf[to] ?? pages.index).preload()

export function useMorph() {
  const navigate = useNavigate()
  return useCallback(async (to, { state } = {}) => {
    await preloadPath(to)
    const go = () => navigate(to, { state })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) { go(); return }
    const vt = document.startViewTransition(() => flushSync(go))
    vt.finished.catch(() => {})
  }, [navigate])
}

// 새 탭·수정키 클릭은 브라우저 기본 동작 그대로, 그냥 누르면 전환과 함께 이동
export function MorphLink({ to, state, onClick, ...rest }) {
  const morph = useMorph()
  return <Link to={to} state={state} {...rest}
    onPointerEnter={() => preloadPath(to)} onFocus={() => preloadPath(to)}
    onClick={(e) => {
      onClick?.(e)
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      morph(to, { state })
    }} />
}
