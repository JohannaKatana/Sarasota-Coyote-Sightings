import { useState } from 'react';
import ReportRow from '../components/ReportRow.jsx';
import useSightings, { byReported } from '../hooks/useSightings.js';

const PAGE = 10;

export default function RecentPage() {
  const { sightings, loading } = useSightings();
  const [shown, setShown] = useState(PAGE);

  return (
    <div className="page-narrow">
      <h1 className="page-title">Recent reports</h1>
      <p className="page-intro">The newest coyote sightings from around Sarasota County.</p>
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="card recent">
          {byReported(sightings).slice(0, shown).map((s) => (
            <ReportRow key={s.id} sighting={s} />
          ))}
          {shown < sightings.length && (
            <button className="btn btn--outline" style={{ marginTop: 12 }} onClick={() => setShown((n) => n + PAGE)}>
              Show more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
