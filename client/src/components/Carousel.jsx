import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '../i18n/index.jsx';

/** Un elemento por vez, con botones y puntos. Sin `always`, en pantallas grandes es una grilla. */
export default function Carousel({ className = '', always = false, children }) {
  const { t } = useT();
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const items = Children.toArray(children);

  const step = () => {
    const el = track.current;
    const [a, b] = el ? [el.children[0], el.children[1]] : [];
    return a && b ? b.offsetLeft - a.offsetLeft : el?.clientWidth || 1;
  };
  const onScroll = useCallback(() => {
    const el = track.current;
    if (el) setIndex(Math.min(items.length - 1, Math.max(0, Math.round(el.scrollLeft / step()))));
  }, [items.length]);
  useEffect(() => { track.current?.scrollTo({ left: 0 }); setIndex(0); }, [items.length]);

  const go = (i) => track.current?.scrollTo({ left: Math.min(items.length - 1, Math.max(0, i)) * step(), behavior: 'smooth' });

  return (
    <div className={`car${always ? ' on' : ''}`}>
      <div ref={track} className={`car-track ${className}`} onScroll={onScroll}>{children}</div>
      {items.length > 1 && (
        <div className="car-ctl">
          <button type="button" className="car-btn" aria-label={t('car.prev')} onClick={() => go(index - 1)} disabled={index === 0}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <span className="car-dots" aria-hidden="true">
            {items.map((_, i) => <i key={i} className={i === index ? 'on' : ''} />)}
          </span>
          <button type="button" className="car-btn" aria-label={t('car.next')} onClick={() => go(index + 1)} disabled={index === items.length - 1}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
