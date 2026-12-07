import { ALLERGENS } from '@shared/allergens.js';
import { IDX } from '@shared/ingredients.js';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';

const FIELDS = [
  ['name', 'text', 'name'], ['email', 'email', 'email'], ['phone', 'tel', 'tel'],
  ['address', 'text', 'street-address'], ['barrio', 'text', 'off'],
];

export default function StepDetails({ b }) {
  const { t, lang } = useT();
  const { s, dispatch } = b;
  const checks = [...(s.format === 'grill' ? ['grill'] : []), 'access', 'terms'];

  return (
    <>
      <h2>{t('details.title')}</h2>
      <div className="fields two">
        {FIELDS.map(([key, type, auto]) => (
          <label key={key} className="field">
            <span>{t(`f.${key}`)}</span>
            <input type={type} autoComplete={auto} value={s.client[key]} onChange={(e) => dispatch({ type: 'client', field: key, value: e.target.value })} />
          </label>
        ))}
      </div>
      <label className="field">
        <span>{t('f.referral')}</span>
        <input type="text" autoComplete="off" maxLength={8} placeholder={t('f.referral.ph')} value={s.client.referral} onChange={(e) => dispatch({ type: 'client', field: 'referral', value: e.target.value.toUpperCase() })} />
      </label>
      <div className="field" role="group" aria-labelledby="allergens-t">
        <span id="allergens-t">{t('allergens.t')}</span>
        <p className="note">{t('allergens.hint')}</p>
        <div className="chips">
          {ALLERGENS.map((a) => (
            <button key={a.key} type="button" className="chip" aria-pressed={(s.client.allergens || []).includes(a.key)} onClick={() => dispatch({ type: 'allergen', key: a.key })}>
              <Icon name={(s.client.allergens || []).includes(a.key) ? 'check' : 'leaf'} />{a.n[IDX[lang]]}
            </button>
          ))}
        </div>
        <p className="note">{t('allergens.promise')}</p>
        <p className="note"><strong>{t('allergens.check')}</strong></p>
      </div>
      <div className="fields">
        {checks.map((key) => (
          <label key={key} className="check">
            <input type="checkbox" checked={s.ok[key]} onChange={(e) => dispatch({ type: 'ok', field: key, value: e.target.checked })} />
            <span>
              {t(`ok.${key}`)}
              {key === 'terms' && <> <a href="/informacion#cancelacion" target="_blank" rel="noreferrer" className="info-link">{t('ok.terms.link')}</a></>}
            </span>
          </label>
        ))}
      </div>
    </>
  );
}
