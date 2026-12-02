import { useState } from 'react';
import { Link } from 'react-router-dom';
import SightingsMap from '../components/SightingsMap.jsx';
import ReportRow from '../components/ReportRow.jsx';
import SafetyBox from '../components/SafetyBox.jsx';
import { ArrowRight, MapPin, Calendar, Home, Clock } from '../components/Icons.jsx';
import useSightings, { withinDays } from '../hooks/useSightings.js';
import useFwcReports from '../hooks/useFwcReports.js';
import { withinDaysFwc } from '../data/fwcService.js';
import { timeAgo } from '../utils/format.js';

// Set to true to show the stat cards (total, recent, neighborhoods, last updated) again.
const SHOW_STATS = false;

const RANGES = [
  { label: '30 days', days: 30 },
  { label: 'All time', days: 0 },
];

const STEPS = [
  ['Drop a pin', 'Use your location or tap the map where you saw it. No account needed.'],
  ['Add when, what & a photo', 'Time, how many, behavior, and an optional photo.'],
  ['It shows on the map', 'After a quick review, your report joins the map. Neighbors can tap “I saw it too.”'],
];

export default function HomePage() {
  const { sightings } = useSightings();
  const fwcReports = useFwcReports();
  const [range, setRange] = useState(0);

  const recent30 = withinDays(sightings, 30);
  const neighborhoods = new Set(sightings.map((s) => s.neighborhood).filter(Boolean));
  const newest = sightings[0];
  const stats = [
    { icon: MapPin, value: sightings.length, label: 'Total sightings' },
    { icon: Calendar, value: recent30.length, label: 'Recent (30 days)' },
    { icon: Home, value: neighborhoods.size, label: 'Neighborhoods' },
    { icon: Clock, value: newest ? timeAgo(newest.createdAt) : '—', label: 'Last updated' },
  ];

  return (
    <>
      <section className="hero">
        <img className="hero__img" src="/images/hero-coyote.jpg" alt="A coyote standing in coastal Florida scrub at sunset" />
        <div className="hero__scrim" />
        <div className="container hero__content">
          <div className="hero__text">
            <h1>
              Have you seen
              <br />
              a coyote
              <br />
              in Sarasota?
            </h1>
            <p className="hero__tagline">Local Sightings. Shared Awareness.</p>
            <p className="hero__lead">Learn, share and stay informed about the local coyote population.</p>
            <div className="hero__actions">
              <Link to="/report" className="btn btn--primary">
                Report a Sighting <ArrowRight />
              </Link>
              <Link to="/map" className="btn btn--outline">
                Explore the Map
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {SHOW_STATS && (
        <div className="stats">
          {stats.map(({ icon: Icon, value, label }) => (
            <div className="stat" key={label}>
              <div className="stat__icon">
                <Icon />
              </div>
              <div>
                <div className="stat__value">{value}</div>
                <div className="stat__label">{label}</div>
              </div>
            </div>
          ))}
        </div>
        )}

        <section className="intro" aria-label="About coyotes in Sarasota">
          <p>
            Coyotes are part of the Sarasota landscape. You might spot one in a park, on a golf course, or at the edge of
            your neighborhood. Most want nothing to do with people. A little awareness helps everyone, including pets and
            wildlife, stay safe. This site gives you a simple way to share sightings and see what’s been reported nearby.
          </p>
        </section>

        <div className="map-and-list" style={{ marginTop: 28 }}>
          <section className="card map-card" aria-labelledby="map-title">
            <div className="map-card__head">
              <h2 id="map-title">Sightings Map</h2>
              <div className="chip-group" role="group" aria-label="Time range">
                {RANGES.map((r) => (
                  <button key={r.label} className="chip" aria-pressed={range === r.days} onClick={() => setRange(r.days)}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="map-card__map">
              <SightingsMap sightings={withinDays(sightings, range)} fwcReports={withinDaysFwc(fwcReports, range)} zoom={11} />
            </div>
          </section>

          <section className="card recent" aria-labelledby="recent-title">
            <div className="recent__head">
              <h2 id="recent-title">Recent Reports</h2>
              <Link to="/recent">View All →</Link>
            </div>
            {sightings.slice(0, 4).map((s) => (
              <ReportRow key={s.id} sighting={s} />
            ))}
          </section>
        </div>

        <section className="section" aria-labelledby="how-title">
          <h2 className="section__title" id="how-title" style={{ marginBottom: 20 }}>
            How reporting works
          </h2>
          <div className="steps">
            {STEPS.map(([title, text], i) => (
              <div className="card step" key={title}>
                <div className="step__num">{i + 1}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <SafetyBox />
      </div>
    </>
  );
}
