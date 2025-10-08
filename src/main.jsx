// src/pages/index.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './Layout.jsx'
import Game from './Game.jsx'
import Leaderboard from './Leaderboard.jsx'

export default function Pages() {
  return (
    <Layout>
      <Routes>
        {/* REQUIRED: renders on "#/" (HashRouter) or "/" (BrowserRouter) */}
        <Route index element={<Game />} />

        {/* Example extra route(s) */}
        <Route path="leaderboard" element={<Leaderboard />} />

        {/* Catch-all: send unknown paths to the home (index) */}
        <Route path="*" element={<Navigate to="." replace />} />
      </Routes>
    </Layout>
  )
}
