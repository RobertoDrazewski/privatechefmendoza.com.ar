import { useEffect, useState } from 'react';
import { admin } from '../../lib/adminApi.js';
import { pushDisable, pushEnable, pushState, setBadge } from '../../lib/push.js';

const HINT = {
  unsupported: 'Este navegador no permite avisos. En iPhone, primero instalá la app desde Compartir y Agregar a inicio.',
  blocked: 'Los avisos están bloqueados. Permitilos desde los ajustes del navegador para este sitio.',
};

export default function PushToggle() {
  const [state, setState] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    pushState().then((s) => {
      setState(s);
      if (s === 'on') admin.pushPending().then((r) => setBadge(r.pending)).catch(() => {});
    }).catch(() => setState('unsupported'));
  }, []);

  if (!state) return null;
  const toggle = async () => {
    setMsg('');
    try { setState(state === 'on' ? await pushDisable() : await pushEnable()); } catch { setMsg('No se pudo cambiar. Probá de nuevo.'); }
  };
  const test = async () => {
    setMsg('');
    try { const { sent } = await admin.pushTest(); setMsg(sent ? 'Aviso enviado. Tiene que llegar en unos segundos.' : 'No hay dispositivos con avisos activos.'); } catch { setMsg('No se pudo enviar el aviso.'); }
  };
  return (
    <>
      {(state === 'on' || state === 'off') && <button className="btn sm" onClick={toggle}>{state === 'on' ? 'Desactivar avisos' : 'Activar avisos'}</button>}
      {state === 'on' && <button className="btn sm" onClick={test}>Probar aviso</button>}
      {(HINT[state] || msg) && <p className="muted push-note" role="status">{HINT[state] || msg}</p>}
    </>
  );
}
