import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, GeoJSON } from 'react-leaflet';
import { loadCounties } from '../data/areas.js';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { getType, LEGEND, reportLabel, DEFAULT_PHOTO } from '../data/reportTypes.js';
import { publicLocation } from '../data/sightingsService.js';
import { coyoteCount, timeAgo } from '../utils/format.js';
import { formatFwcDate } from '../data/fwcService.js';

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

const HEAT_COLOR = { sighting: '#c07a45', pet: '#6d4a8c', bold: '#7a2e22', sick: '#8a8f86', fwc: '#2f6690' };

// Which report types the map legend lists. Add 'pet', 'bold' or 'sick' to show them again.
const LEGEND_TONES = ['sighting', 'pet'];

function LegendPin({ tone }) {
  return (
    <svg className={`legend__pin pin--${tone}`} width="16" height="21" viewBox="0 0 24 32" aria-hidden="true">
      <path d="M12 31s10-11 10-19A10 10 0 0 0 2 12c0 8 10 19 10 19z" fill="currentColor" stroke="#fff" strokeWidth="2" />
      <circle cx="12" cy="12" r="3.8" fill="#fff" />
    </svg>
  );
}

// Dashed outline of Sarasota County (US Census boundary). Display only.
function CountyOutline() {
  const [county, setCounty] = useState(null);
  useEffect(() => {
    loadCounties().then((list) => setCounty(list.find((c) => c.name === 'Sarasota County') ?? null));
  }, []);
  if (!county) return null;
  return (
    <GeoJSON
      data={{ type: 'Feature', geometry: county.geometry, properties: {} }}
      interactive={false}
      style={{ color: '#384437', weight: 2.5, opacity: 0.85, dashArray: '8 6', fill: false }}
    />
  );
}

export function Legend({ showFwc = false }) {
  return (
    <div className="legend" aria-label="Map legend">
      {LEGEND.filter((l) => LEGEND_TONES.includes(l.tone)).map((l) => (
        <div className="legend__item" key={l.tone}>
          <LegendPin tone={l.tone} />
          {l.label}
        </div>
      ))}
      <div className="legend__item">
        <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
          <line x1="0" y1="5" x2="16" y2="5" stroke="#384437" strokeWidth="2.5" strokeDasharray="4 3" />
        </svg>
        Sarasota County line
      </div>
      {showFwc && (
        <div className="legend__item">
          <LegendPin tone="fwc" />
          FWC report
        </div>
      )}
    </div>
  );
}

/**
 * Map of sightings. view = 'pins' (one marker each) or 'heat'
 * (soft overlapping circles that show where reports cluster).
 */
export default function SightingsMap({ sightings, fwcReports = [], view = 'pins', zoom = 12, center = SARASOTA_CENTER, showLegend = true }) {
  return (
    <>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CountyOutline />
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
                  <img src={s.photo || DEFAULT_PHOTO} alt="" />
                  <span>
                    <span className="popup__place">{s.place || s.neighborhood || 'Sarasota County'}</span>
                    <br />
                    <span className="popup__meta">
                      {timeAgo(s.seenAt)} · {coyoteCount(s.count)}
                    </span>
                    <br />
                    <span className={`badge badge--${type.tone}`}>{s.status === 'pending' ? 'Pending review' : reportLabel(s)}</span>
                  </span>
                </Link>
              </Popup>
            </Marker>
          );
        })}
        {fwcReports.map((r) =>
          view === 'heat' ? (
            <CircleMarker
              key={r.id}
              center={[r.lat, r.lng]}
              radius={28}
              pathOptions={{ stroke: false, fillColor: HEAT_COLOR.fwc, fillOpacity: 0.28 }}
            />
          ) : (
            <Marker key={r.id} position={[r.lat, r.lng]} icon={pinIcon('fwc')}>
              <Popup>
                <span className="popup__place">{r.city || 'Sarasota County'}</span>
                <br />
                <span className="popup__meta">
                  {formatFwcDate(r.reportDate)} · {r.nature}
                </span>
                <br />
                <span className="badge badge--fwc">FWC report</span>
                <br />
                <span className="popup__meta">Source: Florida Fish and Wildlife Conservation Commission</span>
              </Popup>
            </Marker>
          )
        )}
      </MapContainer>
      {showLegend && <Legend showFwc={fwcReports.length > 0} />}
    </>
  );
}
