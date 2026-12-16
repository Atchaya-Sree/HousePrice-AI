import { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Info, MapPinned } from 'lucide-react';
import './ResultCard.css';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function useCountUp(target, duration = 1600) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !Number.isFinite(target)) {
      setValue(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    setValue(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

export default function ResultCard({ result }) {
  const dollars = Number(result.predicted_value_dollars);
  const raw = Number(result.predicted_value);
  const animated = useCountUp(dollars);

  return (
    <article className="rc" aria-live="polite">
      <div className="rc__badge">
        <CheckCircle2 size={18} /> Prediction successful
      </div>

      <p className="rc__eyebrow">Estimated District Median House Value</p>
      <div className="rc__value">{usd.format(Math.round(animated))}</div>

      <div className="rc__meta">
        <div className="rc__chip">
          <Cpu size={18} />
          <div>
            <span>Original model prediction</span>
            <strong>{raw.toFixed(4)}</strong>
            <small>(units of $100,000)</small>
          </div>
        </div>
        <div className="rc__chip">
          <MapPinned size={18} />
          <div>
            <span>Scope</span>
            <strong>California district</strong>
            <small>median-level estimate</small>
          </div>
        </div>
      </div>

      <div className="rc__note">
        <Info size={18} />
        <p>
          This is a <b>California district-level median house value estimate</b> from a model trained on
          the California Housing dataset. It is <b>not</b> the exact market value of an individual property.
        </p>
      </div>
    </article>
  );
}