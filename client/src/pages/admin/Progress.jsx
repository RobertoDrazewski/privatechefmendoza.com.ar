import { useEffect, useState } from 'react';

// Barra de avance para trabajos de la IA: no se sabe el momento exacto, así que se estima por tiempo
// (sube rápido al principio, se frena cerca del final y se completa recién cuando llega el resultado).
export default function Progress({ active, seconds = 60, label = 'Generando la imagen' }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) { setT(0); return undefined; }
    const t0 = Date.now();
    const id = setInterval(() => setT((Date.now() - t0) / 1000), 250);
    return () => clearInterval(id);
  }, [active]);
  if (!active) return null;
  const pct = Math.min(96, Math.round(96 * (1 - Math.exp(-t / (seconds * 0.55)))));
  const left = Math.max(0, Math.round(seconds - t));
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
      <div className="progress-top"><span>{label}</span><b>{pct}%</b></div>
      <div className="progress-track"><i style={{ width: `${pct}%` }} /></div>
      <small>{left > 0 ? `Faltan unos ${left} s aproximadamente` : 'Terminando los últimos detalles…'}</small>
    </div>
  );
}
