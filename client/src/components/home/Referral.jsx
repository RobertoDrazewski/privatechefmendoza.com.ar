import { useState } from 'react';
import { useT } from '../../i18n/index.jsx';
import Icon from '../Icon.jsx';

const CODE = /^[A-Z0-9]{8}$/;

export default function Referral() {
  const { t } = useT();
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const clean = code.trim().toUpperCase();
  const valid = CODE.test(clean);
  const link = `${window.location.origin}/reservar${valid ? `?ref=${clean}` : ''}`;
  const text = t('ref.share.msg', { link });

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* sin portapapeles */ }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ text, url: link }); return; } catch { /* cancelado */ } }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noreferrer');
  };

  return (
    <div className="duo-col" id="referral-block">
      <div className="sec-head">
        <h2>{t('ref.title')}</h2>
        <p className="lead">{t('ref.sub')}</p>
      </div>
      <div className="ref-block">
        {[['new', 'users'], ['old', 'star']].map(([key, icon]) => (
          <div key={key} className="feature-row">
            <span className="ico"><Icon name={icon} /></span>
            <span>
              <h3>{t(`ref.${key}.t`)}</h3>
              <p>{t(`ref.${key}.d`)}</p>
            </span>
          </div>
        ))}
        <div className="ref-share">
          <label className="field">
            <span>{t('ref.share.code')}</span>
            <input type="text" maxLength={8} autoCapitalize="characters" autoComplete="off" placeholder={t('ref.share.ph')} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </label>
          <div className="actions">
            <button type="button" className="btn gold sm" onClick={share}><Icon name="mail" />{t('ref.share.send')}</button>
            <button type="button" className="btn sm" onClick={copy}>{copied ? t('ref.share.copied') : t('ref.share.copy')}</button>
            <a className="btn sm" href="#contact">{t('ref.share.contact')}</a>
          </div>
          <p className="note">{t('ref.share.note')}</p>
        </div>
      </div>
    </div>
  );
}
