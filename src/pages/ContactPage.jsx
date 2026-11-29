import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

// Messages are delivered by Web3Forms to the site owner's inbox. The access
// key only identifies that inbox; it's designed to be public, and the owner's
// email address never appears on the site. Set VITE_WEB3FORMS_KEY in Vercel.
const ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const [params] = useSearchParams();
  const reportId = params.get('report');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(reportId ? 'I’d like to flag this report because: ' : '');
  const [botcheck, setBotcheck] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email and message.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError('That email address doesn’t look right. Please check it.');
      return;
    }
    if (botcheck) return; // hidden field only bots fill in
    setError('');
    setStatus('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: reportId ? `Flagged report on Sarasota Coyote Sightings (${reportId})` : 'New message from Sarasota Coyote Sightings',
          from_name: 'Sarasota Coyote Sightings',
          name: name.trim(),
          email: email.trim(),
          replyto: email.trim(),
          message: message.trim(),
          ...(reportId ? { report: `${window.location.origin}/sighting/${reportId}` } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error();
      setStatus('sent');
    } catch {
      setStatus('idle');
      setError('Your message couldn’t be sent. Please check your connection and try again.');
    }
  }

  return (
    <div className="page-narrow">
      <h1 className="page-title">Contact us</h1>
      <p className="page-intro">
        Questions, suggestions, or a report that needs a second look? Send a message and we’ll get back to you.
      </p>

      {!ACCESS_KEY ? (
        <div className="callout">The contact form is coming soon.</div>
      ) : status === 'sent' ? (
        <div className="callout" role="status">
          <strong style={{ color: 'var(--color-text)' }}>Thanks, your message was sent!</strong> We’ll reply to the email
          you provided.
        </div>
      ) : (
        <form className="form" onSubmit={onSubmit} noValidate style={{ gap: 20 }}>
          {reportId && <div className="callout">You’re flagging a report. Tell us what looks wrong and we’ll review it.</div>}
          <label className="field">
            Name
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </label>
          <label className="field">
            Email
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </label>
          <label className="field">
            Message
            <textarea className="input" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} required />
          </label>
          {/* Spam trap: hidden from people, bots tend to tick it */}
          <input
            type="checkbox"
            name="botcheck"
            className="visually-hidden"
            tabIndex={-1}
            autoComplete="off"
            checked={botcheck}
            onChange={(e) => setBotcheck(e.target.checked)}
            aria-hidden="true"
          />
          {error && (
            <p className="error" role="alert" style={{ margin: 0 }}>
              {error}
            </p>
          )}
          <button type="submit" className="btn btn--accent btn--block" style={{ minHeight: 52 }} disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}
    </div>
  );
}
