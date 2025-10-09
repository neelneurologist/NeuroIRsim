import Layout from "./Layout.jsx";
import Game from "./Game.jsx";
import Leaderboard from "./Leaderboard.jsx";
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

export default function Pages() {
  const location = useLocation();
  // If you need the current page name for Layout, you can derive it from location.hash or location.pathname when using HashRouter.
  // For now, keep it simple and render Layout without a currentPageName prop.
  return (
    <Layout>
      <Routes>
        {/* Renders at "#/" */}
        <Route index element={<Game />} />

        {/* Relative paths (no leading /) so HashRouter matches "#/Game" */}
        <Route path="Game" element={<Game />} />
        <Route path="Leaderboard" element={<Leaderboard />} />

        {/* Catch-all: go home */}
        <Route path="*" element={<Navigate to="." replace />} />
      </Routes>
    </Layout>
  );
}
