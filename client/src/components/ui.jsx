import { useState } from 'react';
import { SEASONS } from '@shared/constants.js';
import { useT } from '../i18n/index.jsx';
import { IDX } from '@shared/ingredients.js';
import { ALLERGEN_ICON, ALLERGEN_SHORT } from '@shared/dishAllergens.js';
import Icon from './Icon.jsx';

/** Tarjeta con ícono a la izquierda y texto a la derecha. */
export function Card({ icon, title, children, as: Tag = 'div', ...rest }) {
  return (
    <Tag className="rc" {...rest}>
      <span className="ico"><Icon name={icon} /></span>
      <span>
        <h3>{title}</h3>
        {children}
      </span>
    </Tag>
  );
}

export function Counter({ value, onChange, min = 0, max = 99, label }) {
  return (
    <span className="counter" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="−">−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="+">+</button>
    </span>
  );
}

export function Stars({ value, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  if (!onChange) {
    return (
      <span className="stars" role="img" aria-label={`${value}/5`}>
        {stars.map((n) => <span key={n} className={n <= value ? '' : 'off'}><Icon name="star" filled /></span>)}
      </span>
    );
  }
  return (
    <span className="chips" role="radiogroup">
      {stars.map((n) => (
        <button key={n} type="button" className="chip" role="radio" aria-checked={n === value} aria-pressed={n <= value} onClick={() => onChange(n)} aria-label={`${n}`}>
          <Icon name="star" filled={n <= value} />
        </button>
      ))}
    </span>
  );
}

export function SeasonTabs({ value, onChange }) {
  const { t } = useT();
  return (
    <div className="tabs" role="group" aria-label={t('choose.season')}>
      {SEASONS.map((s) => (
        <button key={s} type="button" aria-pressed={s === value} onClick={() => onChange(s)}>{t(`season.${s}`)}</button>
      ))}
    </div>
  );
}

export const LINE_ICON = { vegano: 'sprout', vegetariano: 'leaf', carne: 'flame', pescado: 'fish' };
export const DESSERT_ICON = { vegano: 'sprout', lactosa: 'drop', gluten: 'wheat', full: 'cake' };

/** Foto de plato desde /dishes/<archivo>.jpg; si todavía no existe muestra un marcador elegante. */
export function DishPhoto({ file, alt, icon = 'hat' }) {
  const [ok, setOk] = useState(true);
  return (
    <span className="photo">
      {ok ? <img src={`/dishes/${file}.jpg`} alt={alt} loading="lazy" width="1200" height="900" onError={() => setOk(false)} /> : <span className="ph"><Icon name={icon} /></span>}
    </span>
  );
}

/** Alérgenos que contiene un plato, con su ícono. */
export function Allergens({ keys }) {
  const { t, lang } = useT();
  if (!keys?.length) return null;
  return (
    <div className="alg" role="list" aria-label={t('allergen.contains')}>
      <small>{t('allergen.contains')}</small>
      {keys.map((k) => <span key={k} role="listitem" className="alg-chip"><Icon name={ALLERGEN_ICON[k]} />{ALLERGEN_SHORT[k][IDX[lang]]}</span>)}
    </div>
  );
}
