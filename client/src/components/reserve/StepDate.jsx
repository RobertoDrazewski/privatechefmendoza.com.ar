import { useEffect, useMemo, useState } from 'react';
import { LIMITS, addDays, noticeDaysFor, seasonOf, toISO } from '@shared/constants.js';
import { useT } from '../../i18n/index.jsx';
import { api } from '../../lib/api.js';
import Icon from '../Icon.jsx';
import Calendar from './Calendar.jsx';

const pad = (n) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = ['00', '15', '30', '45'];

export default function StepDate({ b }) {
  const { t } = useT();
  const { s, dispatch } = b;
  const seasonal = s.format === 'menu' || s.format === 'grill';

  const [hh, mm] = (s.slot || ':').split(':');
  const setTime = (h, m) => dispatch({ type: 'patch', patch: { slot: `${h}:${m}` } });

  const notice = noticeDaysFor(s.persons);
  const { min, max } = useMemo(() => {
    const now = new Date();
    return {
      min: toISO(addDays(now, notice)),
      max: toISO(new Date(now.getFullYear(), now.getMonth() + LIMITS.monthsAhead, now.getDate())),
    };
  }, [notice]);

  const [cursor, setCursor] = useState(() => {
    const d = new Date(`${s.date || min}T00:00`);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [taken, setTaken] = useState({});
  const month = toISO(cursor).slice(0, 7);

  useEffect(() => {
    let live = true;
    api.availability(month).then((r) => live && setTaken(r.days)).catch(() => live && setTaken({}));
    return () => { live = false; };
  }, [month]);

  return (
    <>
      <h2>{t('date.title')}</h2>
      <p className="note">{t('date.min', { n: notice })}</p>
      <Calendar
        cursor={cursor} onCursor={setCursor} taken={taken} min={min} max={max} value={s.date}
        onPick={(date) => dispatch({ type: 'patch', patch: { date, slot: '', season: seasonOf(date) } })}
      />
      {s.date && seasonal && <p className="note">{t('date.seasonAuto', { season: t(`season.${s.season}`) })}</p>}
      {s.date ? (
        <div className="time-pick">
          <span className="ico"><Icon name="clock" /></span>
          <span className="tp-text">
            <h3>{t('date.time')}</h3>
            <small>{t('date.timeHint')}</small>
          </span>
          <span className="tp-sel">
            <select aria-label="HH" value={hh} onChange={(e) => setTime(e.target.value, mm || '00')}>
              <option value="" disabled>--</option>
              {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            <b>:</b>
            <select aria-label="MM" value={mm} onChange={(e) => setTime(hh || '20', e.target.value)}>
              <option value="" disabled>--</option>
              {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </span>
        </div>
      ) : (
        <p className="note">{t('date.pick')}</p>
      )}
    </>
  );
}
