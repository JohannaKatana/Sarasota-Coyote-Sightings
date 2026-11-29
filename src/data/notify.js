// Emails the site owner when a new report comes in, using the same
// Web3Forms key as the contact form (VITE_WEB3FORMS_KEY). The owner's
// address never appears on the site. If anything fails, the report itself
// is already saved, so the visitor never sees an error.
import { getBehavior, getType } from './reportTypes.js';

const KEY = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();

export function notifyNewReport(report) {
  if (!KEY) return;
  const site = window.location.origin;
  const what = getBehavior(report.behavior)?.label ?? getType(report.type).short;
  const when = new Date(report.seenAt).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const lines = [
    `A new coyote report is waiting for review.`,
    ``,
    `Where: ${report.neighborhood || 'Sarasota County'}`,
    `When: ${when}`,
    `The coyote was: ${what}`,
    `How many: ${report.count}`,
    report.notes ? `Notes: ${report.notes}` : null,
    report.photoUrl ? `Photo: ${report.photoUrl}` : `Photo: none`,
    `Exact spot: https://www.google.com/maps?q=${report.lat},${report.lng}`,
    `Reporter email: ${report.email || '(none)'}`,
    ``,
    `Review it here: ${site}/admin`,
  ].filter((l) => l !== null);

  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: KEY,
      subject: `New coyote report: ${what} – ${report.neighborhood || 'Sarasota County'}`,
      from_name: 'Sarasota Coyote Sightings',
      name: 'New report',
      message: lines.join('\n'),
    }),
    keepalive: true,
  }).catch(() => {});
}
