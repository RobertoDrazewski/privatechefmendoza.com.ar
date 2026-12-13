import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Reserve from './pages/Reserve.jsx';
import Booking from './pages/Booking.jsx';
import Review from './pages/Review.jsx';
import Info from './pages/Info.jsx';
import Admin from './pages/Admin.jsx';
import ChatWidget from './components/ChatWidget.jsx';

// Navega a #seccion al cambiar de ruta o de hash; sin hash vuelve arriba.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  // El panel de administración va aparte: sin cabecera ni pie públicos.
  if (useLocation().pathname.startsWith('/admin')) return <Admin />;
  return (
    <>
      <ScrollManager />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reservar" element={<Reserve />} />
        <Route path="/reserva/:code" element={<Booking />} />
        <Route path="/resena" element={<Review />} />
        <Route path="/informacion" element={<Info />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
      <ChatWidget />
    </>
  );
}
