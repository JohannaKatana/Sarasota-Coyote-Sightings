import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { BEHAVIORS, COUNT_OPTIONS, getBehavior } from '../data/reportTypes.js';
import { addSighting, resizePhoto } from '../data/sightingsService.js';
import { geocodeAddress } from '../data/geocode.js';
import { loadAreas, loadCounties, areaForPoint, isOutsideSarasota, isInManatee, OTHER_AREA, NEAR_SARASOTA, MANATEE } from '../data/areas.js';
import { pinIcon, SARASOTA_CENTER } from '../components/SightingsMap.jsx';
import { Camera, Crosshair } from '../components/Icons.jsx';

const pad = (n) => String(n).padStart(2, '0');
function nowParts() {
  const d = new Date();
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

function ClickToPlace({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
  }, [position, map]);
  return null;
}

export default function ReportPage() {
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [position, setPosition] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [locating, setLocating] = useState(false);
  const [{ date, time }, setWhen] = useState(nowParts);
  const [behavior, setBehavior] = useState('walking');
  const [count, setCount] = useState('1');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [searching, setSearching] = useState(false);
  const [addressMsg, setAddressMsg] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Your browser can’t share its location. Tap the map instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPosition(p);
        setFlyTarget(p);
        setLocating(false);
        setError('');
      },
      () => {
        setLocating(false);
        setError('We couldn’t get your location. Tap the map where you saw the coyote.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function findAddress() {
    const q = address.trim();
    if (!q) {
      setAddressMsg('Type an address first.');
      return;
    }
    setSearching(true);
    setAddressMsg('');
    try {
      const hit = await geocodeAddress(q);
      if (!hit) {
        setAddressMsg('We couldn’t find that address. Try adding the city (e.g. “Sarasota”), or tap the map instead.');
      } else {
        const p = { lat: hit.lat, lng: hit.lng };
        setPosition(p);
        setFlyTarget(p);
        if (!neighborhood.trim() && hit.neighborhood) setNeighborhood(hit.neighborhood);
        setError('');
        setAddressMsg('Pin dropped at that address. Drag it if you need to adjust.');
      }
    } catch (err) {
      setAddressMsg(err.message);
    } finally {
      setSearching(false);
    }
  }

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setPhoto(await resizePhoto(file));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!position) {
      setError('Please tap the map (or use your location) to show where you saw it.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email so we can follow up if needed. It’s never shown publicly.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('That email address doesn’t look right. Please check it.');
      return;
    }
    setSaving(true);
    setError('');
    const seenAt = new Date(`${date}T${time || '12:00'}`).toISOString();
    // No neighborhood typed? Name it after the area the pin falls in.
    let place = neighborhood.trim();
    if (!place) {
      const [areas, counties] = await Promise.all([loadAreas(), loadCounties()]);
      const area = areas.length ? areaForPoint(areas, position.lat, position.lng) : OTHER_AREA;
      if (area !== OTHER_AREA) place = area;
      else if (isInManatee(counties, position.lat, position.lng)) place = MANATEE;
      else place = isOutsideSarasota(areas, counties, position.lat, position.lng) ? NEAR_SARASOTA : 'Sarasota County';
    }
    let saved;
    try {
      saved = await addSighting({
      lat: position.lat,
      lng: position.lng,
      neighborhood: place,
      seenAt,
      type: getBehavior(behavior).type,
      behavior,
      count,
      notes: notes.trim(),
      photo,
      anonymous: true, // every report is anonymous
      reporterName: '',
      email: email.trim(),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
      return;
    }
    navigate(`/sighting/${saved.id}`, { state: { justSubmitted: true } });
  }

  return (
    <div className="page-narrow">
      <h1 className="page-title">Report a coyote sighting in Sarasota</h1>
      <p className="page-intro">Help document coyote activity across Sarasota County.</p>
      <p className="small-note" style={{ margin: '-16px 0 28px' }}>
        This site doesn’t notify any agency. If you’re concerned about an injured or unusually bold coyote, you may contact the FWC directly.
      </p>

      <form className="form" onSubmit={onSubmit} noValidate>
        <fieldset className="fieldset">
          <legend>1. Where did you see it?</legend>
          <p className="picker-hint picker-hint--top">
            {position ? (
              'Pin placed. Drag it or tap again to adjust.'
            ) : (
              <>
                Tap the map where you saw the coyote.
                <br />
                Pinch the map, or use the + and - buttons to zoom in and out.
              </>
            )}
          </p>
          <div className="picker-map">
            <MapContainer center={SARASOTA_CENTER} zoom={12} style={{ height: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <ClickToPlace onPick={setPosition} />
              {flyTarget && <FlyTo position={flyTarget} />}
              {position && (
                <Marker
                  position={[position.lat, position.lng]}
                  icon={pinIcon('new')}
                  draggable
                  eventHandlers={{ dragend: (e) => setPosition(e.target.getLatLng()) }}
                />
              )}
            </MapContainer>
          </div>
          <label className="field" style={{ marginTop: 14 }} htmlFor="address-input">
            Or enter an address:
          </label>
          <div className="address-row">
            <input
              id="address-input"
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  findAddress();
                }
              }}
              placeholder="Street address and city, e.g. 1500 S Orange Ave, Sarasota"
              autoComplete="street-address"
            />
            <button type="button" className="btn btn--primary" onClick={findAddress} disabled={searching}>
              {searching ? 'Finding…' : 'Find'}
            </button>
          </div>
          {addressMsg && (
            <p className="picker-hint" role="status" style={{ margin: '8px 0 0' }}>
              {addressMsg}
            </p>
          )}
          <button type="button" className="btn btn--outline btn--block" style={{ marginTop: 12 }} onClick={useMyLocation} disabled={locating}>
            <Crosshair /> {locating ? 'Finding you…' : 'Use my current location'}
          </button>
          <label className="field" style={{ marginTop: 14 }}>
            <span>
              Neighborhood or nearest street <span className="optional">(optional)</span>
            </span>
            <input className="input" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} placeholder="e.g. Laurel Park, or S Orange Ave & Morrill St" />
          </label>
        </fieldset>

        <fieldset className="fieldset">
          <legend>2. When?</legend>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="field">
              Date
              <input className="input" type="date" value={date} onChange={(e) => setWhen((w) => ({ ...w, date: e.target.value }))} required />
            </label>
            <label className="field">
              Time
              <input className="input" type="time" value={time} onChange={(e) => setWhen((w) => ({ ...w, time: e.target.value }))} />
            </label>
          </div>
        </fieldset>

        <div className="fieldset">
          <label className="field-title" htmlFor="type-select" style={{ display: 'block' }}>
            3. The coyote I saw was:
          </label>
          <select id="type-select" className="input" value={behavior} onChange={(e) => setBehavior(e.target.value)}>
            {BEHAVIORS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div className="fieldset">
          <label className="field-title" htmlFor="count-select" style={{ display: 'block' }}>
            4. How many coyotes?
          </label>
          <select id="count-select" className="input" value={count} onChange={(e) => setCount(e.target.value)}>
            {COUNT_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="fieldset">
          <legend>
            Add a photo <span className="optional">(optional)</span>
          </legend>
          <input ref={fileInput} type="file" accept="image/*" className="visually-hidden" onChange={onPhoto} id="photo-input" />
          {photo ? (
            <div className="photo-preview">
              <img src={photo} alt="Your photo" />
              <button type="button" className="btn btn--outline" onClick={() => setPhoto(null)}>
                Remove
              </button>
            </div>
          ) : (
            <button type="button" className="dropzone" onClick={() => fileInput.current?.click()}>
              <Camera />
              <strong>Take or upload a photo</strong>
              <span className="dropzone__sub">Location data is stripped from your photo before it’s saved.</span>
            </button>
          )}
          <p className="small-note">
            Photos may be used by local news outlets or wildlife agencies. Your name and email are never shared.
          </p>
        </fieldset>

        <label className="field">
          <span className="field-title" style={{ marginBottom: 0 }}>
            Anything else?
          </span>
          <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Crossed the road toward the golf course, looked healthy" />
        </label>

        <div className="privacy-box">
          <label className="field">
            <span>
              Email <span className="optional">(required, never shown publicly)</span>
            </span>
            <input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <small style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            All reports are posted anonymously.
          </small>
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--accent btn--block" style={{ minHeight: 56, fontSize: 18 }} disabled={saving}>
          {saving ? 'Saving…' : 'Submit sighting'}
        </button>
        <p className="form-note">
          Exact spots are rounded to about a block on the public map.
        </p>
      </form>
    </div>
  );
}
