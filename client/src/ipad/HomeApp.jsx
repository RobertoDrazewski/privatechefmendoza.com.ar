import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { useT } from '../i18n/index.jsx';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Home from '../pages/Home.jsx';
import Info from '../pages/Info.jsx';

// Navega a #seccion al cambiar de ruta o de hash; sin hash vuelve arriba.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const el = hash ? document.getElementById(hash.slice(1)) : null;
    if (el) el.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const TEXT = {
  es: ['Reservas en línea', 'Esta versión para iPad es para mostrar la web. La reserva en línea se completa desde otro dispositivo.', 'Volver al inicio'],
  en: ['Online booking', 'This iPad version is for showing the site. Online booking is completed from another device.', 'Back to home'],
  it: ['Prenotazioni online', 'Questa versione per iPad serve a mostrare il sito. La prenotazione online si completa da un altro dispositivo.', 'Torna alla home'],
};

function Soon() {
  const { lang } = useT();
  const [title, text, back] = TEXT[lang] || TEXT.es;
  return (
    <main className="narrow info">
      <header className="info-head"><h1>{title}</h1><p className="lead">{text}</p></header>
      <Link className="btn gold" to="/">{back}</Link>
    </main>
  );
}

function ToAdmin() {
  useEffect(() => { window.location.replace('/ipad/'); }, []);
  return null;
}

export default function HomeApp() {
  return (
    <>
      <ScrollManager />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/informacion" element={<Info />} />
        <Route path="/admin" element={<ToAdmin />} />
        <Route path="/reservar" element={<Soon />} />
        <Route path="/reserva/:code" element={<Soon />} />
        <Route path="/resena" element={<Soon />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </>
  );
}
