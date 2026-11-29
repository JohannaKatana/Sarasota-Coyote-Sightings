import { useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import SightingPage from './pages/SightingPage.jsx';
import MapPage from './pages/MapPage.jsx';
import RecentPage from './pages/RecentPage.jsx';
import LivingPage from './pages/LivingPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import { isLive } from './data/supabaseClient.js';
import usePageMeta from './hooks/usePageMeta.js';

function ScrollToTop() {
  usePageMeta();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function NotFound() {
  return (
    <div className="prose">
      <h1>Page not found</h1>
      <p>
        <Link to="/">Go to the home page</Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      {!isLive && <div className="demo-banner">Preview version: the map shows sample reports until the database is connected.</div>}
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/sighting/:id" element={<SightingPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/recent" element={<RecentPage />} />
        <Route path="/living-with-coyotes" element={<LivingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
