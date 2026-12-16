
import { useState } from 'react';
import {
  Wallet, CalendarClock, DoorOpen, BedDouble, Users, User, Compass, MapPin,
  Sparkles, Loader2, AlertTriangle, Wand2,
} from 'lucide-react';
import './PredictionForm.css';

// Local development + deployed backend support
const API_URL = `${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')}/predict`;

const FIELDS = [
  { name: 'MedInc', label: 'Median Income', icon: Wallet, hint: 'Block-group median income, in tens of thousands of USD (e.g. 8.3 = $83,000).', placeholder: '8.3252' },
  { name: 'HouseAge', label: 'House Age', icon: CalendarClock, hint: 'Median age of houses in the district, in years.', placeholder: '41' },
  { name: 'AveRooms', label: 'Average Rooms', icon: DoorOpen, hint: 'Average number of rooms per household.', placeholder: '6.98' },
  { name: 'AveBedrms', label: 'Average Bedrooms', icon: BedDouble, hint: 'Average number of bedrooms per household.', placeholder: '1.02' },
  { name: 'Population', label: 'Population', icon: Users, hint: 'Number of residents in the block group.', placeholder: '322' },
  { name: 'AveOccup', label: 'Average Occupancy', icon: User, hint: 'Average number of household members.', placeholder: '2.55' },
  { name: 'Latitude', label: 'Latitude', icon: Compass, hint: 'North–south position within California (about 32.5 to 42.0).', placeholder: '37.88' },
  { name: 'Longitude', label: 'Longitude', icon: MapPin, hint: 'East–west position within California (about -124.4 to -114.3).', placeholder: '-122.23' },
];

const SAMPLE = {
  MedInc: '8.3252',
  HouseAge: '41',
  AveRooms: '6.984127',
  AveBedrms: '1.023810',
  Population: '322',
  AveOccup: '2.555556',
  Latitude: '37.88',
  Longitude: '-122.23',
};

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.name, '']));

export default function PredictionForm({ onResult }) {
  const [values, setValues] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {};

    for (const { name, label } of FIELDS) {
      const num = Number(values[name]);

      if (values[name].trim() === '' || !Number.isFinite(num)) {
        setError(`Please enter a valid number for "${label}".`);
        return;
      }

      payload[name] = num;
    }

    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server responded with status ${res.status}.`);
      }

      const data = await res.json();

      if (
        typeof data.predicted_value !== 'number' ||
        typeof data.predicted_value_dollars !== 'number'
      ) {
        throw new Error('Unexpected response from the prediction server.');
      }

      onResult(data);

    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Could not connect to the prediction server. Please check the backend URL and CORS settings.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="pf" onSubmit={handleSubmit} noValidate>
      <div className="pf__top">
        <div>
          <h3>District Details</h3>
          <p>Enter the 8 California Housing features used by the model.</p>
        </div>

        <button
          type="button"
          className="pf__sample"
          onClick={() => setValues(SAMPLE)}
          disabled={loading}
        >
          <Wand2 size={16} /> Fill sample inputs
        </button>
      </div>

      <div className="pf__grid">
        {FIELDS.map(({ name, label, icon: Icon, hint, placeholder }) => (
          <label className="pf__field" key={name} htmlFor={name}>
            <span className="pf__label">
              {label} <code>{name}</code>
            </span>

            <span className="pf__control">
              <Icon size={18} className="pf__icon" />
              <input
                id={name}
                name={name}
                type="number"
                inputMode="decimal"
                step="any"
                value={values[name]}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={loading}
                required
              />
            </span>

            <span className="pf__hint">{hint}</span>
          </label>
        ))}
      </div>

      {error && (
        <div className="pf__error" role="alert">
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      <button
        type="submit"
        className={`pf__submit ${loading ? 'is-loading' : ''}`}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 size={20} className="pf__spin" />
            Analyzing district data…
          </>
        ) : (
          <>
            <Sparkles size={20} /> Predict House Value
          </>
        )}
      </button>
    </form>
  );
}
