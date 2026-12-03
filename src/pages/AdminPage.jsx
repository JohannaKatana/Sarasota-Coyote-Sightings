import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isLive } from '../data/supabaseClient.js';
import { adminDelete, adminListReports, adminReplacePhoto, adminSetStatus, resizePhoto } from '../data/sightingsService.js';
import { getType, reportLabel } from '../data/reportTypes.js';
import { coyoteCount, formatDateTime, timeAgo } from '../utils/format.js';

const TABS = [
  { id: 'pending', label: 'Waiting for review' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

function SignIn() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: true },
    });
    if (err) setError(err.message);
    else setSent(true);
  }

  if (sent)
    return (
      <div className="callout">
        <strong>Check your email.</strong> We sent a sign-in link to {email}. Open it on this device to get to the review page.
      </div>
    );

  return (
    <form className="form" onSubmit={onSubmit} style={{ gap: 16 }}>
      <label className="field">
        Admin email
        <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn btn--primary btn--block" type="submit">
        Email me a sign-in link
      </button>
    </form>
  );
}

function ReportCard({ s, tab, onChange }) {
  const [busy, setBusy] = useState(false);
  const photoInput = useRef(null);
  const type = getType(s.type);

  async function act(fn) {
    setBusy(true);
    try {
      await fn();
      onChange();
    } catch (err) {
      alert(`That didn’t work: ${err.message}`);
      setBusy(false);
    }
  }

  return (
    <article className="card admin-card">
      {s.photo ? (
        <a href={s.photo} target="_blank" rel="noreferrer">
          <img src={s.photo} alt="Submitted photo" className="admin-card__photo" />
        </a>
      ) : (
        <div className="admin-card__photo admin-card__photo--empty">No photo</div>
      )}
      <div className="admin-card__body">
        <div className="detail__badges" style={{ marginBottom: 0 }}>
          <span className={`badge badge--${type.tone}`}>{reportLabel(s)}</span>
          <span className="badge badge--neutral">{coyoteCount(s.count)}</span>
        </div>
        <h2 style={{ fontSize: 22 }}>{s.neighborhood || 'No neighborhood given'}</h2>
        <div className="report-row__meta">
          Seen {formatDateTime(s.seenAt)} · submitted {timeAgo(s.createdAt)}
        </div>
        {s.notes && <p style={{ margin: 0 }}>{s.notes}</p>}
        <div className="report-row__meta">
          <a href={`https://www.google.com/maps?q=${s.lat},${s.lng}`} target="_blank" rel="noreferrer">
            Exact spot on Google Maps
          </a>
          {' · '}
          {s.anonymous ? 'Anonymous' : `Name: ${s.reporterName || '—'}`}
          {s.email && (
            <>
              {' · '}
              <a href={`mailto:${s.email}`}>{s.email}</a>
            </>
          )}
          {tab === 'approved' && ` · ${s.confirmations} “saw it too”`}
        </div>
        <div className="admin-card__actions">
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) act(async () => adminReplacePhoto(s, await resizePhoto(file)));
            }}
          />
          <button className="btn btn--outline" disabled={busy} onClick={() => photoInput.current?.click()}>
            {s.photo ? 'Replace photo' : 'Add photo'}
          </button>
          {s.photo && (
            <button
              className="btn btn--outline"
              disabled={busy}
              onClick={() => window.confirm('Remove this photo? The report will show the stock photo instead.') && act(() => adminReplacePhoto(s, null))}
            >
              Remove photo
            </button>
          )}
          {tab !== 'approved' && (
            <button className="btn btn--primary" disabled={busy} onClick={() => act(() => adminSetStatus(s.id, 'approved'))}>
              Approve
            </button>
          )}
          {tab !== 'rejected' && (
            <button className="btn btn--outline" disabled={busy} onClick={() => act(() => adminSetStatus(s.id, 'rejected'))}>
              {tab === 'approved' ? 'Hide from map' : 'Reject'}
            </button>
          )}
          {tab === 'approved' && (
            <Link className="btn btn--outline" to={`/sighting/${s.id}`}>
              View
            </Link>
          )}
          {tab === 'rejected' && (
            <button
              className="btn btn--outline-danger"
              disabled={busy}
              onClick={() => window.confirm('Delete this report and its photo for good?') && act(() => adminDelete(s))}
            >
              Delete forever
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function ReviewQueue({ email }) {
  const [tab, setTab] = useState('pending');
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    adminListReports(tab)
      .then(setReports)
      .catch((err) => setError(err.message));
  }, [tab]);

  useEffect(() => {
    setReports(null);
    load();
  }, [load]);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <span className="report-row__meta">Signed in as {email}</span>
        <button className="chip" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </div>
      <div className="segmented" role="group" aria-label="Report status" style={{ marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {!reports && !error && <p>Loading…</p>}
      {reports && reports.length === 0 && <p className="page-intro">Nothing here right now.</p>}
      <div className="admin-list">
        {reports?.map((s) => (
          <ReportCard key={s.id} s={s} tab={tab} onChange={load} />
        ))}
      </div>
    </>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => {
    if (!isLive) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      return;
    }
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(!!data));
  }, [session]);

  let content;
  if (!isLive) {
    content = <div className="callout">The database isn’t connected yet, so there’s nothing to review. Once Supabase is set up, reports will show up here.</div>;
  } else if (session === undefined) {
    content = <p>Loading…</p>;
  } else if (!session) {
    content = <SignIn />;
  } else if (isAdmin === null) {
    content = <p>Checking access…</p>;
  } else if (!isAdmin) {
    content = (
      <div className="callout">
        {session.user.email} isn’t on the admin list.{' '}
        <button className="chip" onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </div>
    );
  } else {
    content = <ReviewQueue email={session.user.email} />;
  }

  return (
    <div className="page-narrow" style={{ maxWidth: 860 }}>
      <h1 className="page-title">Review reports</h1>
      <p className="page-intro">Approve sightings before they appear on the public map.</p>
      {content}
    </div>
  );
}
