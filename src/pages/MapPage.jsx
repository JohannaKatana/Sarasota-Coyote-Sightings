import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SightingsMap from '../components/SightingsMap.jsx';
import useSightings, { withinDays } from '../hooks/useSightings.js';
import { LEGEND, getType } from '../data/reportTypes.js';
import { loadAreas, areaForPoint, OTHER_AREA } from '../data/areas.js';

const RANGES = [
  { label: '7 days', days: 7 },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
  { label: 'All time', days: 0 },
];

const HOURS = ['12a', '2', '4', '6a', '8', '10', '12p', '2', '4', '6p', '8', '10'];

export default function MapPage() {
  const { sightings } = useSightings();
  const [view, setView] = useState('pins');
  const [range, setRange] = useState(0);
  const [tones, setTones] = useState(() => new Set(LEGEND.map((l) => l.tone)));
  const [area, setArea] = useState('');
  const [photosOnly, setPhotosOnly] = useState(false);

  const [areas, setAreas] = useState([]);
  useEffect(() => {
    loadAreas().then(setAreas);
  }, []);

  // Which area each report's pin falls inside
  const areaOf = useMemo(() => {
    const map = new Map();
    if (areas.length) sightings.forEach((s) => map.set(s.id, areaForPoint(areas, s.lat, s.lng)));
    return map;
  }, [areas, sightings]);

  const filtered = withinDays(sightings, range).filter(
    (s) => tones.has(getType(s.type).tone) && (!area || areaOf.get(s.id) === area) && (!photosOnly || s.photo)
  );

  // Reports grouped into 2-hour blocks of the day
  const buckets = Array(12).fill(0);
  filtered.forEach((s) => (buckets[Math.floor(new Date(s.seenAt).getHours() / 2)] += 1));
  const max = Math.max(1, ...buckets);
  const peak = Math.max(...buckets);

  function toggleTone(tone) {
    setTones((prev) => {
      const next = new Set(prev);
      next.has(tone) ? next.delete(tone) : next.add(tone);
      return next;
    });
  }

  return (
    <div className="explorer">
      <aside className="explorer__sidebar" aria-label="Map filters">
        <h1 style={{ fontSize: 28 }}>Sarasota Coyote Sightings Map</h1>

        <div>
          <p className="filter-title">Map view</p>
          <div className="segmented" role="group" aria-label="Map view">
            <button aria-pressed={view === 'pins'} onClick={() => setView('pins')}>
              Pins
            </button>
            <button aria-pressed={view === 'heat'} onClick={() => setView('heat')}>
              Heatmap
            </button>
          </div>
        </div>

        <fieldset className="fieldset">
          <legend className="filter-title">Report type</legend>
          {LEGEND.map((l) => (
            <label className="checkbox" key={l.tone}>
              <input type="checkbox" checked={tones.has(l.tone)} onChange={() => toggleTone(l.tone)} />
              <span className={`legend__dot dot--${l.tone}`} />
              {l.label}
            </label>
          ))}
        </fieldset>

        <label className="field">
          <span className="filter-title" style={{ margin: 0 }}>
            Select areas
          </span>
          <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">All of Sarasota County</option>
            {areas.map((a) => (
              <option key={a.name}>{a.name}</option>
            ))}
            {areas.length > 0 && <option>{OTHER_AREA}</option>}
          </select>
        </label>

        <div>
          <p className="filter-title">Date range</p>
          <div className="chip-group">
            {RANGES.map((r) => (
              <button key={r.label} className="chip" aria-pressed={range === r.days} onClick={() => setRange(r.days)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <label className="checkbox">
          <input type="checkbox" checked={photosOnly} onChange={(e) => setPhotosOnly(e.target.checked)} />
          Only reports with photos
        </label>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Link to="/report" className="btn btn--accent btn--block">
            + Report a sighting
          </Link>
        </div>
      </aside>

      <main className="explorer__main">
        <div className="explorer__map">
          <SightingsMap sightings={filtered} view={view} zoom={12} />
          <div className="result-count" role="status">
            <strong>{filtered.length}</strong> {filtered.length === 1 ? 'report matches' : 'reports match'} your filters
          </div>
        </div>
        <div className="time-chart">
          <div>
            <div className="time-chart__title">When are they seen?</div>
            <div className="time-chart__sub">Reports by time of day</div>
          </div>
          <div className="time-chart__bars" role="img" aria-label="Bar chart of reports by time of day">
            {buckets.map((n, i) => (
              <div className="time-chart__bar" key={i} title={`${n} report${n === 1 ? '' : 's'}`}>
                <div className={`time-chart__fill${n && n === peak ? ' time-chart__fill--peak' : ''}`} style={{ height: `${(n / max) * 70}px` }} />
                {HOURS[i]}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
