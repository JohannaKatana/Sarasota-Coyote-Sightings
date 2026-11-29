import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { getType, LEGEND } from '../data/reportTypes.js';
import { publicLocation } from '../data/sightingsService.js';
import { coyoteCount, timeAgo } from '../utils/format.js';

export const SARASOTA_CENTER = [27.315, -82.545];

const PIN_SVG =
  '<svg width="28" height="36" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31s10-11 10-19A10 10 0 0 0 2 12c0 8 10 19 10 19z" fill="currentColor" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.8" fill="#fff"/></svg>';

const iconCache = {};
export function pinIcon(tone) {
  if (!iconCache[tone]) {
    iconCache[tone] = L.divIcon({
      className: `pin pin--${tone}`,
      html: PIN_SVG,
      iconSize: [28, 36],
      iconAnchor: [14, 35],
      popupAnchor: [0, -30],
    });
  }
  return iconCache[tone];
}

const HEAT_COLOR = { sighting: '#c07a45', pet: '#2f6690', bold: '#7a2e22', sick: '#8a8f86' };

// Which report types the map legend lists. Add 'pet', 'bold' or 'sick' to show them again.
const LEGEND_TONES = ['sighting'];

function LegendPin({ tone }) {
  return (
    <svg className={`legend__pin pin--${tone}`} width="16" height="21" viewBox="0 0 24 32" aria-hidden="true">
      <path d="M12 31s10-11 10-19A10 10 0 0 0 2 12c0 8 10 19 10 19z" fill="currentColor" stroke="#fff" strokeWidth="2" />
      <circle cx="12" cy="12" r="3.8" fill="#fff" />
    </svg>
  );
}

export function Legend() {
  return (
    <div className="legend" aria-label="Map legend">
      {LEGEND.filter((l) => LEGEND_TONES.includes(l.tone)).map((l) => (
        <div className="legend__item" key={l.tone}>
          <LegendPin tone={l.tone} />
          {l.label}
        </div>
      ))}
    </div>
  );
}

/**
 * Map of sightings. view = 'pins' (one marker each) or 'heat'
 * (soft overlapping circles that show where reports cluster).
 */
export default function SightingsMap({ sightings, view = 'pins', zoom = 12, center = SARASOTA_CENTER, showLegend = true }) {
  return (
    <>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {sightings.map((s) => {
          const pos = publicLocation(s);
          const type = getType(s.type);
          if (view === 'heat') {
            return (
              <CircleMarker
                key={s.id}
                center={[pos.lat, pos.lng]}
                radius={28}
                pathOptions={{ stroke: false, fillColor: HEAT_COLOR[type.tone], fillOpacity: 0.28 }}
              />
            );
          }
          return (
            <Marker key={s.id} position={[pos.lat, pos.lng]} icon={pinIcon(s.status === 'pending' ? 'new' : type.tone)}>
              <Popup>
                <Link to={`/sighting/${s.id}`} className="popup">
                  {s.photo && <img src={s.photo} alt="" />}
                  <span>
                    <span className="popup__place">{s.neighborhood || 'Unnamed spot'}</span>
                    <br />
                    <span className="popup__meta">
                      {timeAgo(s.seenAt)} · {coyoteCount(s.count)}
                    </span>
                    <br />
                    <span className={`badge badge--${type.tone}`}>{s.status === 'pending' ? 'Pending review' : type.short}</span>
                  </span>
                </Link>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      {showLegend && <Legend />}
    </>
  );
}
