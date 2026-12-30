import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import Play, { Badge, LobbyBoard } from './Play.jsx';
import { Stats, Footer, Feedback, Install } from './Extras.jsx';
import Tournaments from './Tournaments.jsx';
import Admin from './Admin.jsx';
import Profile from './Profile.jsx';
import History from './History.jsx';
import Banner from './Banner.jsx';
import { Podium } from './Podium.jsx';
import { Friends } from './Social.jsx';
import { isSfxMuted, setSfxMuted } from './sound.js';

// Vercel only forwards polling; Render uses a faster WebSocket
const socket = io({ ...(location.hostname.endsWith('vercel.app') && { addTrailingSlash: false, transports: ['polling'] }), autoConnect: false });
const call = async (url, body) => {
  const r = await fetch('/api' + url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Request failed. Try again shortly.');
  return data;
};

const IconMenu = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="7" y2="7"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="17" y2="17"/></svg>;
const IconClose = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>;
const IconBuilding = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>;
const IconTrophy = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>;
const IconSearch = () => <svg className="lb-search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const IconVolOn = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>;
const IconVolOff = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>;
const IconChat = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;

const kindOf = n => /university/i.test(n) ? 'University' : /polytechnic/i.test(n) ? 'Polytechnic' : /medical college/i.test(n) ? 'Medical College' : /college/i.test(n) ? 'College' : /school/i.test(n) ? 'School' : 'University';
const KINDS = ['University', 'College', 'Medical College', 'Polytechnic', 'School'];
const others = {
  'Medical College': ['Dhaka Medical College', 'Sir Salimullah Medical College', 'Shaheed Suhrawardy Medical College', 'Chittagong Medical College', 'Rajshahi Medical College', 'Mymensingh Medical College', 'Sher-e-Bangla Medical College', 'Rangpur Medical College'],
  Polytechnic: ['Dhaka Polytechnic Institute', 'Chittagong Polytechnic Institute', 'Rajshahi Polytechnic Institute', 'Khulna Polytechnic Institute', 'Tangail Polytechnic Institute', 'Mymensingh Polytechnic Institute', 'Bogura Polytechnic Institute', 'Barishal Polytechnic Institute'],
  College: ['Notre Dame College', 'Dhaka College', 'Holy Cross College', 'Viqarunnisa Noon School and College', 'Rajuk Uttara Model College', 'Adamjee Cantonment College', 'Chittagong College', 'Rajshahi College'],
  School: ['Ideal School and College', 'Motijheel Government Boys High School', 'St. Joseph Higher Secondary School', 'Rajshahi Collegiate School', 'Chittagong Collegiate School', 'Mymensingh Zilla School', 'Bindubashini Government Boys High School']
};

function Board({ full }) {
  const [period, setPeriod] = useState('season');
  const [uni, setUni] = useState('');
  const [kind, setKind] = useState('University');
  const [tab, setTab] = useState('unis');
  const [q, setQ] = useState('');
  const [d, setD] = useState();
  const [champs, setChamps] = useState([]);
  useEffect(() => { if (full) call('/champions').then(setChamps).catch(() => {}); }, [full]);
  useEffect(() => {
    const load = () => call(`/leaderboard?period=${period}&uni=${encodeURIComponent(uni)}`).then(setD).catch(() => {});
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [period, uni]);

  const rankBadge = i => {
    const cls = i === 0 ? 'rank r1' : i === 1 ? 'rank r2' : i === 2 ? 'rank r3' : 'rank';
    return <span className={cls}>{i + 1}</span>;
  };

  const renderTable = (rows, isUni, offset = 0) => {
    if (!rows?.length) return null;
    return (
      <div className="table-wrap">
        <table className="lb-table">
          <thead>
            <tr>
              <th className="col-rank">#</th>
              <th>{isUni ? 'Institution' : 'Player'}</th>
              <th className="col-num">Pts</th>
              <th className="col-num">Win %</th>
              {isUni && <th className="col-num">Active</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r._id}
                className={isUni ? 'clickable' : ''}
                onClick={isUni ? () => { setUni(r._id); setTab('players'); } : undefined}
                title={isUni ? `Show top players from ${r._id}` : undefined}
              >
                <td className="col-rank">{rankBadge(i + offset)}</td>
                <td>
                  <div className="name-cell">
                    {isUni ? (
                      <>
                        <Badge name={r._id} />
                        <span>{r._id}</span>
                      </>
                    ) : (
                      <>
                        <span className="lb-avatar-fallback">{String(r._id).slice(0, 1).toUpperCase()}</span>
                        <div className="player-name-stack">
                          <span className="player-uname">{r._id}{r._id === 'Sakib' && ' 🛡️ Admin'}</span>
                        </div>
                      </>
                    )}
                  </div>
                </td>
                <td className="col-num"><b>{r.points}</b></td>
                <td className="col-num">{r.games ? Math.round(100 * r.wins / r.games) : 0}%</td>
                {isUni && <td className="col-num">{r.members.length}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderBoard = (rows, isUni) => {
    if (!rows?.length) {
      return <p className="lb-empty">{isUni ? `No ${kind.toLowerCase()} games yet. Be the first!` : 'No players ranked yet for this filter.'}</p>;
    }
    return (
      <>
        <Podium rows={rows.slice(0, 3)} isUni={isUni} onPick={setUni} />
        {renderTable(rows.slice(3), isUni, 3)}
      </>
    );
  };

  const uniRows = d ? d.unis.filter(r => kindOf(r._id) === kind && r.points >= 5) : [];
  const playerRows = d ? (full ? d.players : d.players.slice(0, 10)).filter(r => !q.trim() || r._id.toLowerCase().includes(q.trim().toLowerCase())) : [];

  return (
    <section className="lb-card">
      <div className="lb-head">
        <div>
          <h2>Leaderboard</h2>
          <p className="lb-sub">Switch tabs to view campus or individual rankings. Click an institution to filter its players.</p>
        </div>
        <div className="pill-switch" role="group" aria-label="Time period">
          {[['season', 'This season'], ['week', 'Last 7 days'], ['all', 'All time']].map(([p, label]) => (
            <button key={p} className={p === period ? 'on' : ''} onClick={() => setPeriod(p)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="lb-tabs" role="tablist" aria-label="Ranking type">
        <button role="tab" aria-selected={tab === 'unis'} className={tab === 'unis' ? 'tab-btn on' : 'tab-btn'} onClick={() => setTab('unis')}>
          <IconBuilding /><span>Institutions</span>
        </button>
        <button role="tab" aria-selected={tab === 'players'} className={tab === 'players' ? 'tab-btn on' : 'tab-btn'} onClick={() => setTab('players')}>
          <IconTrophy /><span>Top players</span>
        </button>
        {tab === 'players' && uni && (
          <button className="filter-chip" onClick={() => setUni('')}>
            {uni} ✕
          </button>
        )}
      </div>

      {!d ? (
        <p className="lb-empty">Loading leaderboard…</p>
      ) : tab === 'unis' ? (
        <>
          <div className="kind-pills">
            {KINDS.map(k => (
              <button key={k} className={k === kind ? 'on' : ''} onClick={() => setKind(k)}>
                {k}
              </button>
            ))}
          </div>
          {renderBoard(full ? uniRows : uniRows.slice(0, 10), true)}
        </>
      ) : (
        <>
          <div className="lb-search-row">
            <IconSearch />
            <input
              type="search"
              className="lb-search"
              aria-label="Search player"
              placeholder="Search player name…"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
            {q && (
              <button type="button" className="lb-clear" onClick={() => setQ('')} aria-label="Clear search">
                ✕
              </button>
            )}
          </div>
          {renderBoard(playerRows, false)}
        </>
      )}

      {full && champs.length > 0 && (
        <div className="lb-champs">
          <h3>Past champions</h3>
          {champs.map(c => <p key={c._id}>🏆 {c._id}: <b>{c.uni}</b> ({c.points} points)</p>)}
        </div>
      )}
    </section>
  );
}

const popular = ['University of Dhaka', 'BUET', 'University of Rajshahi', 'University of Chittagong', 'Jahangirnagar University', 'Mawlana Bhashani Science and Technology University', 'Shahjalal University of Science and Technology', 'Khulna University', 'Jagannath University', 'National University'];

function Google({ clientId, onNeed, compact }) {
  const box = useRef(), [err, setErr] = useState('');
  useEffect(() => {
    const draw = () => {
      window.google.accounts.id.initialize({ client_id: clientId, callback: r => call('/google', { credential: r.credential }).then(d => d.needUniversity ? onNeed(r.credential) : location.reload()).catch(e => setErr(e.message)) });
      window.google.accounts.id.renderButton(box.current, { theme: 'filled_black', shape: 'pill', text: 'continue_with' });
    };
    if (window.google) return draw();
    const s = Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client', onload: draw });
    document.head.append(s);
  }, [clientId]);
  return (
    <div className={compact ? 'google google-banner' : 'google'}>
      <p>Sign in with your email to review your games and save your ratings (optional).</p>
      <div ref={box} className="google-btn" />
      {err && <p role="alert">{err}</p>}
    </div>
  );
}

function JoinModal({ unis, done, clientId, close }) {
  const [cred, setCred] = useState('');
  const [kind, setKind] = useState('University');
  const [q, setQ] = useState('');
  const [uni, setUni] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const all = kind === 'University' ? unis : others[kind];
  const found = all.filter(u => u.toLowerCase().includes(q.toLowerCase()));
  const typed = q.trim();
  const shown = q ? found.slice(0, 8) : kind === 'University' ? popular : all;
  if (typed.length >= 4 && new RegExp(kind, 'i').test(typed) && kindOf(typed) === kind && !found.includes(typed)) {
    shown.push(typed);
  }

  const submit = e => {
    e.preventDefault();
    if (!uni) {
      setErr('Please select your institute first.');
      return;
    }
    setBusy(true);
    setErr('');
    const req = cred
      ? call('/google', { credential: cred, university: uni, username: name }).then(() => location.reload())
      : call('/join', { university: uni, username: name }).then(done);
    req.catch(x => setErr(x.message)).finally(() => setBusy(false));
  };

  return (
    <div className="auth-overlay" role="dialog" aria-modal="true" aria-label="Sign in or join UniChess BD" onClick={close}>
      <form className="auth-modal" onSubmit={submit} onClick={e => e.stopPropagation()}>
        <button type="button" className="auth-close" onClick={close} aria-label="Close and keep browsing">✕</button>
        <div className="auth-head">
          <img className="db-brand-logo" src="/logo.png" alt="" />
          <div>
            <h2>Welcome to UniChess BD</h2>
            <p>Select your institute &amp; name to play, or sign in to your existing account.</p>
          </div>
        </div>

        {clientId && !cred && (
          <>
            <div className="auth-login-box">
              <span className="auth-login-label">Already have an account?</span>
              <Google clientId={clientId} onNeed={setCred} />
            </div>
            <div className="auth-divider"><span>OR CREATE NEW PLAYER</span></div>
          </>
        )}

        {cred && (
          <p className="auth-info" role="status">
            We couldn’t detect your campus from that email. Choose your institute below to finish signing in.
          </p>
        )}

        <div className="kind-pills">
          {KINDS.map(k => (
            <button type="button" key={k} className={k === kind ? 'on' : ''} onClick={() => { setKind(k); setQ(''); setUni(''); }}>
              {k}
            </button>
          ))}
        </div>

        <input
          aria-label="Search institute"
          placeholder={`Search or type your ${kind.toLowerCase()} name…`}
          value={q}
          onChange={e => setQ(e.target.value)}
        />

        <div className="auth-picks">
          {shown.map(u => (
            <button type="button" key={u} className={u === uni ? 'auth-pick on' : 'auth-pick'} onClick={() => setUni(u)}>
              <Badge name={u} />
              <span>{u}</span>
            </button>
          ))}
        </div>

        <label className="auth-name-label">
          Player name <span className="opt">(optional, 3–16 chars)</span>
          <input maxLength={16} placeholder="e.g. Shifat" value={name} onChange={e => setName(e.target.value)} />
        </label>

        {err && <p className="auth-err" role="alert">{err}</p>}

        <button className="db-play-btn" disabled={!uni || busy}>
          {busy ? 'Joining…' : uni ? `Continue with ${uni.split(' ')[0]}` : 'Select your institute to continue'}
        </button>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [page, setPage] = useState('Play');
  const [unis, setUnis] = useState([]);
  const [game, setGame] = useState(null);
  const [clientId, setClientId] = useState(null);
  const [stats, setStats] = useState(null);
  const [topUnis, setTopUnis] = useState([]);
  const [sfxMuted, setSfxMutedState] = useState(() => isSfxMuted());
  const [menuOpen, setMenuOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(() => location.search.includes('c='));
  const [fbOpen, setFbOpen] = useState(false), [profTab, setProfTab] = useState('Overview');

  const toggleSfx = () => {
    const next = !sfxMuted;
    setSfxMutedState(next);
    setSfxMuted(next);
  };

  const refresh = () => call('/me').then(setUser).catch(() => {}).finally(() => setCheckedAuth(true));

  useEffect(() => {
    refresh();
    call('/config').then(c => setClientId(c.googleClientId)).catch(() => {});
    call('/universities').then(setUnis).catch(() => {});
    const loadMeta = () => {
      fetch('/api/stats').then(r => r.ok && r.json()).then(d => d && setStats(d)).catch(() => {});
      call('/leaderboard?period=season').then(d => d?.unis && setTopUnis(d.unis)).catch(() => {});
    };
    loadMeta();
    const t = setInterval(loadMeta, 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!user?._id) return;
    socket.on('game', g => { setGame(g); if (!g.over) setPage('Play'); });
    socket.on('board', refresh);
    socket.on('nogame', () => setGame(g => (g?.over ? g : null)));
    const code = new URLSearchParams(location.search).get('c');
    if (code) socket.once('connect', () => { socket.emit('accept', code); history.replaceState(null, '', '/'); });
    socket.on('challenged', c => window.confirm(`${c.name} challenges you (${c.tc}). Play?`) && socket.emit('accept', c.code));
    socket.on('notice', m => window.alert(m));
    socket.connect();
    return () => { socket.off(); socket.disconnect(); setGame(null); };
  }, [user?._id]);

  const navItems = ['Play', 'Leaderboard', 'Tournaments', ...(user ? ['Profile'] : []), ...(user?.email === 'st25013@mbstu.ac.bd' ? ['Analytics'] : [])];
  const goPage = p => { setPage(p); setMenuOpen(false); window.scrollTo(0, 0); };

  return <>
    <nav className="db-nav">
      <button className="db-brand" onClick={() => goPage('Play')}>
        <img className="db-brand-logo" src="/logo.png" alt="University Chess Bangladesh" />
        <b>UniChess</b>
        <span className="db-brand-bd">BD</span>
      </button>

      <div className="db-nav-links">
        {navItems.map(p => (
          <button key={p} className={p === page ? 'db-nav-btn on' : 'db-nav-btn'} onClick={() => goPage(p)}>
            {p}
          </button>
        ))}
      </div>

      <div className="db-nav-right">
        {user && (
          <button className="db-campus-pill" onClick={() => goPage('Profile')} title={user.university}>
            <i />
            <span className="db-cp-name">{user.university.split(' ')[0]}</span>
            <span className="db-cp-sep">|</span>
            <b>{user.ratings?.blitz ?? 1200}</b>
          </button>
        )}
        {!user && checkedAuth && <button className="db-nav-btn on" onClick={() => setJoinOpen(true)}>Join / Sign in</button>}
        <div className="db-install-desktop"><Install /></div>
        <button
          className={'db-sfx-btn' + (sfxMuted ? ' muted' : '')}
          onClick={toggleSfx}
          title={sfxMuted ? 'Unmute sounds' : 'Mute sounds'}
          aria-label={sfxMuted ? 'Unmute sounds' : 'Mute sounds'}
        >
          {sfxMuted ? <IconVolOff /> : <IconVolOn />}
        </button>
        {user?.avatar && (
          <img className="navpic db-avatar-desktop" src={user.avatar} alt="Your profile" title={user.username} referrerPolicy="no-referrer" onClick={() => goPage('Profile')} />
        )}
        <button
          className="db-menu-toggle"
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <IconClose /> : <IconMenu />}
        </button>
      </div>
    </nav>

    {menuOpen && (
      <div className="mob-backdrop" onClick={() => setMenuOpen(false)}>
        <aside className="mob-drawer" onClick={e => e.stopPropagation()} aria-label="Mobile menu">
          {user && (
            <button className="mob-user-card" onClick={() => goPage('Profile')}>
              {user.avatar ? (
                <img className="lb-avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />
              ) : (
                <Badge name={user.university} />
              )}
              <div className="mob-user-meta">
                <b>{user.username}</b>
                <small>{user.university} · Blitz {user.ratings?.blitz ?? 1200}</small>
              </div>
            </button>
          )}
          <div className="mob-links">
            {navItems.map(p => (
              <button
                key={p}
                className={p === page ? 'mob-link on' : 'mob-link'}
                onClick={() => goPage(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="mob-footer">
            <Install />
          </div>
        </aside>
      </div>
    )}

    <Banner socket={socket} playing={!!game} />

    <main className={page === 'Play' && !game ? 'db-main' : ''}>
      {page === 'Play' && (
        game ? (
          <Play
            socket={socket}
            game={game}
            user={user}
            clear={() => setGame(null)}
            sfxMuted={sfxMuted}
            onToggleSfx={toggleSfx}
          />
        ) : (
          <>
            <header className="hero"><div><h1>Your campus is on the board.</h1><p>Win games, earn points, take your university to number one.</p></div><img className="tile" src="/logo.png" alt="" /></header>
            <Stats />
            <div className="db-home">
              <div className="db-home-board">
                <LobbyBoard />
              </div>
              <div className="db-home-side">
                {user ? (
                  <Play
                    socket={socket}
                    game={game}
                    user={user}
                    clear={() => setGame(null)}
                    stats={stats}
                    
                    onOpenLeaderboard={() => setPage('Leaderboard')}
                    sfxMuted={sfxMuted}
                    onToggleSfx={toggleSfx}
                  />
                ) : (
                  <div className="db-panel">
                    <h1 className="db-title">Play Campus Chess</h1>
                    <p className="db-tagline">Every match moves your university up the board. Browse the rankings freely — join when you are ready to play.</p>
                    <button className="db-play-btn" onClick={() => setJoinOpen(true)}>Choose your campus to play</button>
                  </div>
                )}
              </div>
            </div>

            {clientId && user && !user.googleId && <Google clientId={clientId} compact />}
            <Board />
            <section><h2>How points work</h2><p>Win: 3 points. Draw: 1. Beat someone rated 100+ higher: 1 extra.</p><p>Checkmates count at any length. Other wins need 20 half-moves. Bot games have their own points. Repeat games against the same person earn less.</p></section>
          </>
        )
      )}
      {page === 'Leaderboard' && <Board full />}
      {page === 'Tournaments' && <Tournaments user={user} socket={socket} call={call} />}
      {page === 'Analytics' && <Admin call={call} />}
      {page === 'Profile' && user && <div className="pills">{['Overview', 'History'].map(t => <button key={t} className={t === profTab ? 'on' : ''} onClick={() => setProfTab(t)}>{t}</button>)}</div>}
      {page === 'Profile' && user && profTab === 'History' && <History user={user} call={call} />}
      {page === 'Profile' && user && profTab === 'Overview' && (
        <Profile user={user} call={call} refresh={refresh}>
          <div>{user.googleId ? <button onClick={() => call('/logout', {}).then(() => location.reload())}>Sign out</button> : clientId && <Google clientId={clientId} />}</div>
        </Profile>
      )}
      {page === 'Profile' && user && profTab === 'Overview' && <Friends call={call} socket={socket} />}
      {!game && <Footer />}
    </main>

    {!game && !fbOpen && (
      <button className="db-fab-feedback" onClick={() => setFbOpen(true)}>
        <IconChat /><span>Feedback</span>
      </button>
    )}

    {fbOpen && <div className="overlay"><div className="fb-pop"><button aria-label="Close" onClick={() => setFbOpen(false)}>✕</button><Feedback /></div></div>}

    {checkedAuth && !user && joinOpen && (
      <JoinModal unis={unis} done={u => { setUser(u); setJoinOpen(false); }} clientId={clientId} close={() => setJoinOpen(false)} />
    )}
  </>;
}
