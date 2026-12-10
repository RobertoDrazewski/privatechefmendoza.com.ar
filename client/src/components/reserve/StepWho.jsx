import { LIMITS } from '@shared/constants.js';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';
import { Counter } from '../ui.jsx';

export default function StepWho({ b, config }) {
  const { t } = useT();
  const { s, dispatch } = b;
  const { whatsapp, email } = config.contact || {};
  const set = (patch) => dispatch({ type: 'patch', patch });
  return (
    <>
      <h2>{t('step.who')}</h2>
      <div className="field">
        <span>{t('who.persons')}</span>
        <Counter value={s.persons} min={1} max={LIMITS.grillMax} label={t('who.persons')} onChange={(v) => dispatch({ type: 'persons', value: v })} />
        <p className="note">{t('who.rule', { menu: LIMITS.menuMax, italian: LIMITS.italianMax, grill: LIMITS.grillMax })}</p>
      </div>
      <label className="field">
        <span>{t('who.zone')}</span>
        <select value={s.zone} onChange={(e) => set({ zone: e.target.value })}>
          <option value="">{t('who.zone.ph')}</option>
          {config.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
        <p className="note">{t('who.zone.note')}</p>
      </label>

      <div className="field" role="group" aria-labelledby="utensils-t">
        <span id="utensils-t">{t('who.utensils.t')}</span>
        <p className="note">{t('who.utensils.d')}</p>
        <div className="chips">
          <button type="button" className="chip" aria-pressed={s.utensils === 'yes'} onClick={() => set({ utensils: 'yes' })}>
            <Icon name="check" />{t('who.utensils.yes')}
          </button>
          <button type="button" className="chip" aria-pressed={s.utensils === 'no'} onClick={() => set({ utensils: 'no' })}>
            {t('who.utensils.no')}
          </button>
        </div>
        {s.utensils === 'no' && (
          <div className="notice" role="alert">
            <p>{t('who.utensils.contact')}</p>
            {(whatsapp || email) && (
              <div className="chips">
                {whatsapp && <a className="btn sm" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">{t('who.contact.wa')}</a>}
                {email && <a className="btn sm" href={`mailto:${email}`}>{t('who.contact.mail')}</a>}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
