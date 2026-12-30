import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import PEOPLE from './contributors.js';
import CREATOR from './creator.js';
import { playNotes } from './sound.js';

let prompt;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
export function Install() {
  const [done, setDone] = useState(window.matchMedia('(display-mode: standalone)').matches);
  const install = async () => {
    if (!prompt) return window.alert('To install: open your browser menu and choose “Install app” or “Add to Home screen”. On iPhone, tap Share first.');
    prompt.prompt();
    if ((await prompt.userChoice).outcome === 'accepted') setDone(true);
    prompt = null;
  };
  return done ? null : <button className="install" onClick={install}><Download size={16} /> Install</button>;
}
export function sound(...notes) {
  playNotes(...notes);
}
export function Stats() {
  const [s, setS] = useState();
  useEffect(() => {
    const load = () => fetch('/api/stats').then(r => r.ok && r.json()).then(d => d && setS(d)).catch(() => {});
    load(); const t = setInterval(load, 10000); return () => clearInterval(t);
  }, []);
  return s ? <div className="stats"><span><b>{s.games}</b> games played</span><span><i /> <b>{s.online}</b> players online</span></div> : null;
}

export function Feedback() {
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState(false);
  const [sending, setSending] = useState(false);

  const send = e => {
    e.preventDefault();
    if (message.trim().length < 5) {
      setErr(true);
      setNote('Please write at least 5 characters.');
      return;
    }
    setSending(true);
    setNote('');
    fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message.trim(), contact: contact.trim() }),
    })
      .then(r => {
        if (!r.ok) throw new Error();
        setMessage('');
        setContact('');
        setErr(false);
        setNote('Thanks for your feedback! We really appreciate it.');
      })
      .catch(() => {
        setErr(true);
        setNote('Could not send right now. Please try again later.');
      })
      .finally(() => setSending(false));
  };

  return (
    <section className="feedback-page">
      <div className="feedback-head">
        <span className="hero-eyebrow">Community</span>
        <h2>Send Feedback</h2>
        <p className="muted-sm">Found a bug, missing your university, or have an idea to make UniChess BD better? Let us know directly.</p>
      </div>
      <form className="feedback-form" onSubmit={send}>
        <label>
          Your message
          <textarea
            aria-label="Your feedback"
            placeholder="What should we improve or add?"
            maxLength={1000}
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={5}
          />
          <small className="char-count">{message.length}/1000</small>
        </label>
        <label>
          Email or phone <span className="opt">(optional)</span>
          <input
            aria-label="Contact (optional)"
            placeholder="So we can follow up if needed"
            value={contact}
            onChange={e => setContact(e.target.value)}
          />
        </label>
        <div className="feedback-actions">
          <button type="submit" className="db-play-btn" style={{ width: 'auto', padding: '11px 26px' }} disabled={sending}>
            {sending ? 'Sending…' : 'Send feedback'}
          </button>
          {note && <span className={err ? 'fb-note err' : 'fb-note ok'} role="status">{note}</span>}
        </div>
      </form>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="db-footer">
      <div className="people">{PEOPLE.map(p => <a key={p.github} href={`https://github.com/${p.github}`} target="_blank" rel="noreferrer"><img src={`https://github.com/${p.github}.png?size=104`} alt="" /><b>{p.github}</b><small>{p.role}</small></a>)}</div>
      <div className="db-footer-left">
        Built by <b>{CREATOR.name}</b> · University Chess Bangladesh
      </div>
      <div className="db-footer-links">
        <a href={`mailto:${CREATOR.email}`}>{CREATOR.email}</a>
        <a href={CREATOR.facebook} target="_blank" rel="noreferrer">Facebook</a>
        <a href={CREATOR.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </div>
    </footer>
  );
}
