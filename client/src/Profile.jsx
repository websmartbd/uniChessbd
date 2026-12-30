import { useEffect, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { Badge } from './Play.jsx';
import './profile.css';

const catOf = tc => parseInt(tc) < 3 ? 'bullet' : parseInt(tc) < 10 ? 'blitz' : 'rapid';

function Graph({ values }) {
  if (values.length < 2) {
    return <p className="prof-empty">Play at least 2 games in this category to see your rating graph.</p>;
  }
  const lo = Math.min(...values) - 10;
  const hi = Math.max(...values) + 10;
  const coords = values.map((v, i) => [
    (i / (values.length - 1)) * 300,
    110 - ((v - lo) / (hi - lo)) * 96,
  ]);
  const pts = coords.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `0,118 ${pts} 300,118`;
  return (
    <>
      <svg viewBox="-4 0 308 122" className="graph" role="img" aria-label="Rating history">
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffb627" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ffb627" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#rg)" />
        <polyline points={pts} />
      </svg>
      <div className="graph-meta">
        <span>Lowest <b>{Math.min(...values)}</b></span>
        <span>Current <b>{values[values.length - 1]}</b></span>
        <span>Highest <b>{Math.max(...values)}</b></span>
      </div>
    </>
  );
}

function Replay({ game, me, close }) {
  const full = new Chess();
  full.loadPgn(game.pgn);
  const moves = full.history();
  const [at, setAt] = useState(moves.length);
  const board = new Chess();
  moves.slice(0, at).forEach(m => board.move(m));
  const color = game.players[0] === me ? 'white' : 'black';
  return (
    <div className="overlay">
      <div className="popup replay">
        <p className="replay-title">{game.sides.map(s => s.username).join(' vs ')}</p>
        <Chessboard position={board.fen()} boardOrientation={color} arePiecesDraggable={false} />
        <p className="replay-move">Move {at} / {moves.length}{moves[at - 1] ? ` · ${moves[at - 1]}` : ''}</p>
        <div className="replay-btns">
          {[['⏮', 0], ['◀', Math.max(0, at - 1)], ['▶', Math.min(moves.length, at + 1)], ['⏭', moves.length]].map(([icon, to]) => (
            <button key={icon} onClick={() => setAt(to)}>{icon}</button>
          ))}
          <button className="on" onClick={close}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function Profile({ user, call, refresh, children }) {
  const [games, setGames] = useState([]);
  const [cat, setCat] = useState('blitz');
  const [watch, setWatch] = useState(null);
  const [name, setName] = useState(user.username.split('#')[0]);
  const [nameNote, setNameNote] = useState('');
  const [nameErr, setNameErr] = useState(false);


  useEffect(() => { call('/history').then(setGames).catch(() => {}); }, [user.username]);

  const { w, d, l } = user.stats;
  const total = w + d + l;
  const winPct = total ? Math.round((100 * w) / total) : 0;
  const mine = g => g.sides.find(s => s.user === user._id);
  const ratings = games.filter(g => catOf(g.tc) === cat && mine(g)?.rating).map(g => mine(g).rating).reverse();

  const saveName = () => {
    setNameNote('');
    call('/name', { name })
      .then(() => { setNameErr(false); setNameNote('Name saved.'); refresh(); })
      .catch(e => { setNameErr(true); setNameNote(e.message); });
  };


  return (
    <div className="prof-wrap">
      <section className="prof-hero">
        <div className="prof-identity">
          <div className="prof-avatar">
            {user.avatar ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" /> : <Badge name={user.university} />}
          </div>
          <div className="prof-meta">
            <h2>{user.username}</h2>
            <div className="prof-campus-pill">
              <Badge name={user.university} />
              <span>{user.university}</span>
            </div>
          </div>
        </div>

        <div className="prof-name-box">
          <label className="prof-label">Display name</label>
          <div className="prof-name-row">
            <input aria-label="Player name" maxLength={16} value={name} onChange={e => setName(e.target.value)} />
            <button className="on" onClick={saveName}>Save</button>
          </div>
          {nameNote && <small className={nameErr ? 'fb-note err' : 'fb-note ok'}>{nameNote}</small>}
          {children && <div className="prof-auth">{children}</div>}
        </div>
      </section>

      <div className="prof-grid">
        <div className="prof-col">
          <section className="prof-card">
            <h3>Match record</h3>
            <div className="wdl-summary">
              <b>{total}</b> games played · <b>{winPct}%</b> win rate
            </div>
            <div className="wdl">
              {total > 0 && (
                <>
                  <i style={{ flex: Math.max(0.01, w) }} />
                  <i style={{ flex: Math.max(0.01, d) }} />
                  <i style={{ flex: Math.max(0.01, l) }} />
                </>
              )}
            </div>
            <div className="wdl-tiles">
              <div className="wdl-tile win"><b>{w}</b><span>Wins</span></div>
              <div className="wdl-tile draw"><b>{d}</b><span>Draws</span></div>
              <div className="wdl-tile loss"><b>{l}</b><span>Losses</span></div>
            </div>
          </section>

          <section className="prof-card prof-campus-card">
            <h3>Your campus</h3>
            <p className="muted-sm"><Badge name={user.university} /> {user.university}</p>
            <p className="muted-sm">Your university stays fixed, so campus points stay fair.</p>
          </section>
        </div>

        <div className="prof-col">
          <section className="prof-card">
            <h3>Ratings</h3>
            <div className="prof-rating-tabs">
              {['bullet', 'blitz', 'rapid'].map(c => (
                <button key={c} className={c === cat ? 'mode on' : 'mode'} onClick={() => setCat(c)}>
                  <b>{user.ratings[c]}</b>
                  <small>{c}</small>
                </button>
              ))}
            </div>
            <Graph values={ratings} />
          </section>

          <section className="prof-card">
            <h3>Previous games</h3>
            {!games.length ? (
              <p className="prof-empty">No finished games yet.</p>
            ) : (
              <div className="past-list">
                {games.map(g => {
                  const s = mine(g);
                  const resCls = s.score === 1 ? 'res win' : s.score === 0 ? 'res loss' : 'res draw';
                  const resText = s.score === 1 ? 'Win' : s.score === 0 ? 'Loss' : 'Draw';
                  return (
                    <div className="past" key={g._id}>
                      <span className={resCls}>{resText}</span>
                      <div className="past-info">
                        <b>vs {g.sides.find(x => x.user !== user._id)?.username || 'Bot'}</b>
                        <small>{g.tc} · {g.reason} · {new Date(g.createdAt).toLocaleDateString()}</small>
                      </div>
                      {g.pgn && <button className="mini-replay" onClick={() => setWatch(g)}>Replay</button>}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {watch && <Replay game={watch} me={user._id} close={() => setWatch(null)} />}
    </div>
  );
}
