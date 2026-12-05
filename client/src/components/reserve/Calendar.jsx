import { seasonOf, toISO } from '@shared/constants.js';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';

/** Calendario controlado: el padre aporta mes, disponibilidad y límites. */
export default function Calendar({ cursor, onCursor, taken, value, onPick, min, max, season }) {
  const { lang } = useT();
  const fmt = (opts, d) => new Intl.DateTimeFormat(lang, opts).format(d);
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7; // semana desde el lunes
  const weekdays = Array.from({ length: 7 }, (_, i) => fmt({ weekday: 'narrow' }, new Date(2024, 0, 1 + i)));
  const move = (n) => onCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" onClick={() => move(-1)} disabled={toISO(first).slice(0, 7) <= min.slice(0, 7)} aria-label="‹"><Icon name="left" /></button>
        <span>{fmt({ month: 'long', year: 'numeric' }, first)}</span>
        <button type="button" onClick={() => move(1)} disabled={toISO(first).slice(0, 7) >= max.slice(0, 7)} aria-label="›"><Icon name="right" /></button>
      </div>
      <div className="cal-grid">
        {weekdays.map((w, i) => <span key={i} className="wd">{w}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`o${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = toISO(new Date(cursor.getFullYear(), cursor.getMonth(), i + 1));
          const full = (taken[iso] || []).length > 0;
          const off = iso < min || iso > max || full || (season && seasonOf(iso) !== season);
          return (
            <button key={iso} type="button" className={full ? 'full' : ''} disabled={off} aria-pressed={iso === value} onClick={() => onPick(iso)}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
