import Layout from "./Layout.jsx";
import Game from "./Game";
import Leaderboard from "./Leaderboard";
import { Routes, Route, useLocation } from 'react-router-dom';

const PAGES = {
  Game: Game,
  Leaderboard: Leaderboard,
};

function _getCurrentPage(url) {
  if (url.endsWith('/')) {
    url = url.slice(0, -1);
  }
  let urlLastPart = url.split('/').pop();
  if (urlLastPart.includes('?')) {
    urlLastPart = urlLastPart.split('?')[0];
  }

  const pageName = Object.keys(PAGES).find(
    (page) => page.toLowerCase() === urlLastPart.toLowerCase()
  );
  return pageName || Object.keys(PAGES)[0];
}

function PagesContent() {
  const location = useLocation();
  const currentPage = _getCurrentPage(location.pathname);

  return (
    <Layout currentPageName={currentPage}>
      <Routes>
        {/* 👇 Default index route */}
        <Route index element={<Game />} />

        {/* 👇 Explicit routes */}
        <Route path="Game" element={<Game />} />
        <Route path="Leaderboard" element={<Leaderboard />} />

        {/* 👇 Catch-all redirect */}
        <Route path="*" element={<Game />} />
      </Routes>
    </Layout>
  );
}

export default function Pages() {
  // ✅ Don't wrap another Router here — HashRouter is already in main.jsx
  return <PagesContent />;
}
