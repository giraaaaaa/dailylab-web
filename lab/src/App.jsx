import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { pages } from './nav'

/* 실험마다 three.js·셰이더 무게가 달라 페이지 단위로 나눠 받는다(nav.jsx의 loadable: 한 번 받으면 곧바로 그려짐) */
const { sol: LabSol, prominence: LabProminence, shadow: LabShadow, sounding: LabSounding, index: Lab, lastBus: LabLastBus, tactile: LabTactile, horizon: LabHorizon, glass: LabGlass, spatial: LabSpatial, well: LabWell, mirror: LabMirror, radio: LabRadio, wallpaper: LabWallpaper } = pages

const page = (el) => <Suspense fallback={<main className="lab-loading" aria-busy="true" />}>{el}</Suspense>

export default function App() {
  return <Routes>
    <Route path="/sol" element={page(<LabSol />)} />
    <Route path="/prominence" element={page(<LabProminence />)} />
    <Route path="/shadow" element={page(<LabShadow />)} />
    <Route path="/sounding" element={page(<LabSounding />)} />
    <Route path="/last-bus" element={page(<LabLastBus />)} />
    <Route path="/tiles" element={page(<LabTactile key="tiles" mode="tiles" />)} />
    <Route path="/surface" element={page(<LabTactile key="surface" mode="surface" />)} />
    <Route path="/horizon" element={page(<LabHorizon />)} />
    <Route path="/glass" element={page(<LabGlass />)} />
    <Route path="/portal" element={page(<LabSpatial key="portal" mode="portal" />)} />
    <Route path="/city" element={page(<LabSpatial key="city" mode="city" />)} />
    <Route path="/well" element={page(<LabWell />)} />
    <Route path="/mirror" element={page(<LabMirror />)} />
    <Route path="/radio" element={page(<LabRadio />)} />
    <Route path="/wallpaper" element={page(<LabWallpaper />)} />
    <Route path="*" element={page(<Lab />)} />
  </Routes>
}
