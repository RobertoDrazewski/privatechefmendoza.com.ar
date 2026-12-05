import { useT } from '../../i18n/index.jsx';

const FIELDS = [
  ['name', 'text', 'name'], ['email', 'email', 'email'], ['phone', 'tel', 'tel'],
  ['address', 'text', 'street-address'], ['barrio', 'text', 'off'],
];

export default function StepDetails({ b }) {
  const { t } = useT();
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
      <label className="field">
        <span>{t('f.allergies')}</span>
        <textarea style={{ minHeight: 90 }} value={s.client.allergies} onChange={(e) => dispatch({ type: 'client', field: 'allergies', value: e.target.value })} />
      </label>
      <div className="fields">
        {checks.map((key) => (
          <label key={key} className="check">
            <input type="checkbox" checked={s.ok[key]} onChange={(e) => dispatch({ type: 'ok', field: key, value: e.target.checked })} />
            <span>{t(`ok.${key}`)}</span>
          </label>
        ))}
      </div>
    </>
  );
}
