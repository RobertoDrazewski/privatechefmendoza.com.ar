import { useCallback, useEffect, useState } from 'react';

/** Carga datos del panel y permite recargarlos tras una acción. */
export function useLoad(fn) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => fn().then(setData).catch((e) => setError(e.message)), [fn]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

/** Estado de guardado con mensaje: idle | saving | ok | error */
export function useSave() {
  const [state, setState] = useState('');
  const run = async (fn) => {
    setState('saving');
    try { await fn(); setState('ok'); setTimeout(() => setState(''), 2500); } catch (e) { setState('error'); throw e; }
  };
  return [state, run];
}

export const SaveNote = ({ state }) => (
  <span className={state === 'error' ? 'err' : 'mute'} role="status">
    {state === 'saving' && 'Guardando…'}{state === 'ok' && 'Guardado ✓'}{state === 'error' && 'No se pudo guardar. Revisá los datos.'}
  </span>
);
