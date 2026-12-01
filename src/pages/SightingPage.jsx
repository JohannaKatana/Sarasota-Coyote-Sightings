import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import { getType, reportLabel, DEFAULT_PHOTO } from '../data/reportTypes.js';
import { confirmSighting, getSighting, getSightings, milesBetween, publicLocation } from '../data/sightingsService.js';
import { coyoteCount, formatDateTime } from '../utils/format.js';
import { ArrowLeft, Share } from '../components/Icons.jsx';
import { DAY } from '../hooks/useSightings.js';
import { headlineFor } from '../data/areas.js';

export default function SightingPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [sighting, setSighting] = useState(undefined);
  const [nearby, setNearby] = useState([]);
  const [shareMsg, setShareMsg] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getSighting(id), getSightings()]).then(([s, all]) => {
      if (!active) return;
      setSighting(s);
      if (s) {
        const cutoff = Date.now() - 30 * DAY;
        setNearby(
          all.filter((o) => o.id !== s.id && new Date(o.seenAt).getTime() >= cutoff && milesBetween(s, o) <= 0.5).slice(0, 5)
        );
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (sighting === undefined) return <div className="detail">Loading…</div>;
  if (sighting === null)
    return (
      <div className="detail">
        <h1>Report not found</h1>
        <p>
          It may have been removed. <Link to="/map">Back to the map</Link>
        </p>
      </div>
    );

  const type = getType(sighting.type);
  const pos = publicLocation(sighting);
  const pending = sighting.status === 'pending';

  async function onConfirm() {
    try {
      await confirmSighting(sighting.id);
      setSighting({ ...sighting, confirmations: sighting.confirmations + 1, confirmedByMe: true });
    } catch {
      setShareMsg('Try again');
    }
  }

  async function onShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Coyote sighting', url });
      } else {
        await navigator.clipboard.writeText(url);
        setShareMsg('Link copied');
        setTimeout(() => setShareMsg(''), 2000);
      }
    } catch {
      /* person closed the share sheet */
    }
  }

  return (
    <>
      <div className={`detail-hero${sighting.photo ? ' detail-hero--photo' : ''}`}>
        {sighting.photo ? (
          <>
            {/* Blurred copy fills the sides; the real photo is shown whole, never cropped */}
            <img className="detail-hero__backdrop" src={sighting.photo} alt="" aria-hidden="true" />
            <a href={sighting.photo} target="_blank" rel="noreferrer" className="detail-hero__full">
              <img
                src={sighting.photo}
                alt={`Photo of the coyote reported ${headlineFor(sighting.place || 'Sarasota County').toLowerCase()}`}
              />
            </a>
          </>
        ) : (
          <>
            <img src={DEFAULT_PHOTO} alt="A coyote (stock photo)" />
            <span className="detail-hero__label">Stock photo · no photo was submitted with this report</span>
          </>
        )}
      </div>

      <article className="detail">
        <Link to="/map" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <ArrowLeft /> Back to map
        </Link>

        {state?.justSubmitted && (
          <div className="callout callout--pending" role="status">
            <strong>Thanks! Your sighting was submitted.</strong> It will appear on the public map after a quick review.
            <br />
            <span style={{ fontSize: 14 }}>
              This site doesn’t notify any agency. If you’re concerned about an injured or unusually bold coyote, you may contact the FWC directly.
            </span>
          </div>
        )}

        <header>
          <div className="detail__badges">
            <span className={`badge badge--${type.tone}`}>{reportLabel(sighting)}</span>
            <span className="badge badge--neutral">{coyoteCount(sighting.count)}</span>
            {pending && <span className="badge badge--neutral">Pending review</span>}
          </div>
          <h1>{headlineFor(sighting.place || sighting.neighborhood || 'Sarasota County')}</h1>
          <div className="detail__when">{formatDateTime(sighting.seenAt)}</div>
        </header>

        {sighting.notes && <p className="detail__notes">{sighting.notes}</p>}

        <div className="detail__actions">
          <button className="btn btn--primary" style={{ flex: 1 }} onClick={onConfirm} disabled={sighting.confirmedByMe || pending}>
            {sighting.confirmedByMe ? 'Thanks for confirming' : 'I saw it too'} · {sighting.confirmations}
          </button>
          <button className="btn btn--outline" onClick={onShare} aria-label="Share this report">
            <Share /> {shareMsg || 'Share'}
          </button>
        </div>

        <section>
          <h2 style={{ fontSize: 20, marginBottom: 10 }}>Approximate location</h2>
          <div className="detail__map">
            <MapContainer key={sighting.id} center={[pos.lat, pos.lng]} zoom={15} scrollWheelZoom={false} style={{ height: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Circle center={[pos.lat, pos.lng]} radius={120} pathOptions={{ color: '#c07a45', fillColor: '#c07a45', fillOpacity: 0.25 }} />
            </MapContainer>
          </div>
          <p className="small-note">Shown as a circle about a block wide to protect the reporter’s privacy.</p>
        </section>

        <section>
          <h2 style={{ fontSize: 20, marginBottom: 10 }}>Other reports within ½ mile · last 30 days</h2>
          {nearby.length ? (
            <div className="nearby">
              {nearby.map((n) => {
                const t = getType(n.type);
                return (
                  <Link key={n.id} to={`/sighting/${n.id}`}>
                    <span>{formatDateTime(n.seenAt)}</span>
                    <span className={`badge badge--${t.tone}`}>{reportLabel(n)}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="small-note">No other reports nearby in the last 30 days.</p>
          )}
        </section>

        <div className="callout">
          <strong style={{ color: 'var(--color-text)' }}>Live nearby?</strong> Keep small pets leashed at dawn and dusk and
          bring pet food inside. <Link to="/living-with-coyotes">Coexisting with coyotes</Link>
        </div>

        <div className="detail__footer">
          <span>{sighting.anonymous || !sighting.reporterName ? 'Posted anonymously' : `Posted by ${sighting.reporterName}`}</span>
          <Link to={`/contact?report=${sighting.id}`}>Flag this report</Link>
        </div>
      </article>
    </>
  );
}
