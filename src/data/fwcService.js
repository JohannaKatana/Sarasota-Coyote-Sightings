// Coyote incident reports from the Florida Fish and Wildlife Conservation
// Commission (FWC), shown as a separate "FWC report" layer on the maps.
// Source: FWC Fish and Wildlife Research Institute, "Coyote Incidents" map service.
// FWC asks that it be credited as the data source.
//
// The browser asks FWC directly. If FWC's server ever refuses that, it falls
// back to our own copy at /api/fwc-coyotes (see api/fwc-coyotes.js).

const FWC_URL = 'https://gis.myfwc.com/mapping/rest/services/Projects_FWC/Coyote_Incidents/MapServer/0/query';

// FWC record types that aren't coyote encounters (questions to FWC staff).
const SKIP = new Set(['Regulations Questions', 'Species Information']);

export function fwcQueryUrl() {
  const params = new URLSearchParams({
    where: "County='Sarasota'",
    outFields: 'IncidentID,Report_Date,City,Nature_of_Incident,Latitude,Longitude',
    returnGeometry: 'false',
    orderByFields: 'Report_Date DESC',
    resultRecordCount: '2000',
    f: 'json',
  });
  return `${FWC_URL}?${params}`;
}

/** Turns FWC's raw records into the simple shape the maps use (past year only). */
export function simplifyFwc(json, days = 365) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return (json.features || [])
    .map(({ attributes: a }) => a)
    .filter((a) => a && a.Latitude && a.Longitude && a.Report_Date >= cutoff && !SKIP.has(a.Nature_of_Incident))
    .map((a) => ({
      id: `fwc-${a.IncidentID}`,
      source: 'fwc',
      // Rounded to about a block, like community reports
      lat: Math.round(a.Latitude * 1000) / 1000,
      lng: Math.round(a.Longitude * 1000) / 1000,
      reportDate: new Date(a.Report_Date).toISOString().slice(0, 10), // date only
      city: a.City || '',
      nature: a.Nature_of_Incident || 'Coyote report',
    }));
}

let cache = null;

export function getFwcReports() {
  if (!cache) {
    cache = fetch(fwcQueryUrl())
      .then((r) => {
        if (!r.ok) throw new Error('FWC ' + r.status);
        return r.json();
      })
      .then((json) => {
        if (json.error) throw new Error('FWC error');
        return simplifyFwc(json);
      })
      .catch(() =>
        fetch('/api/fwc-coyotes')
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => [])
      )
      .then((list) => (Array.isArray(list) ? list : []));
  }
  return cache;
}

/** "Dec 6, 2025" from "2025-12-06" without time-zone shifts. */
export function formatFwcDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function withinDaysFwc(list, days) {
  if (!days) return list;
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return list.filter((r) => r.reportDate >= cutoff);
}
