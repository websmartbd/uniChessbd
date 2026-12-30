import { useEffect, useMemo, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import './history.css';

const catOf = tc => {
  const n = parseInt(tc);
  return n < 3 ? 'bullet' : n < 10 ? 'blitz' : 'rapid';
};

const isBotGame = g => Boolean(g.players?.includes('bot') || g.sides?.some(s => s.user === 'bot' || s.uni === 'Bot') || g.sides?.length === 1);

function timeAgo(iso) {
  const sec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return new Date(iso).toLocaleDateString();
}

function countMoves(pgn) {
  if (!pgn) return 0;
  try {
    const c = new Chess();
    c.loadPgn(pgn);
    return Math.ceil(c.history().length / 2);
  } catch {
    return 0;
  }
}

const IconHistory = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </svg>
);

const IconRefresh = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);

const IconSearch = () => (
  <svg className="mh-search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const IconEye = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconBot = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="18" height="10" x="3" y="11" rx="2" />
    <circle cx="12" cy="5" r="2" />
    <path d="M12 7v4" />
    <line x1="8" x2="8" y1="16" y2="16" />
    <line x1="16" x2="16" y1="16" y2="16" />
  </svg>
);

function ReplayModal({ game, me, close }) {
  const full = useMemo(() => {
    const c = new Chess();
    if (game.pgn) c.loadPgn(game.pgn || '');
    return c;
  }, [game.pgn]);
  const moves = full.history();
  const [at, setAt] = useState(moves.length);
  const board = useMemo(() => {
    const c = new Chess();
    moves.slice(0, at).forEach(m => c.move(m));
    return c;
  }, [moves, at]);
  const color = game.players?.[0] === me ? 'white' : 'black';

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && close()}>
      <div className="popup replay">
        <p className="replay-title">{game.sides.map(s => s.username).join(' vs ')}</p>
        <Chessboard
          position={board.fen()}
          boardOrientation={color}
          arePiecesDraggable={false}
          customDarkSquareStyle={{ backgroundColor: '#2f7d62' }}
          customLightSquareStyle={{ backgroundColor: '#f3ecd6' }}
          customBoardStyle={{ borderRadius: 10 }}
        />
        <p className="replay-move">
          Move {at} / {moves.length}{moves[at - 1] ? ` · ${moves[at - 1]}` : ''}
        </p>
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

export default function History({ user, call }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resFilter, setResFilter] = useState('all');
  const [oppFilter, setOppFilter] = useState('all');
  const [q, setQ] = useState('');
  const [watch, setWatch] = useState(null);

  const load = () => {
    setLoading(true);
    call('/history')
      .then(d => setGames(Array.isArray(d) ? d : []))
      .catch(() => setGames([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [user._id]);

  const mine = g => g.sides?.find(s => s.user === user._id);
  const opp = g => g.sides?.find(s => s.user !== user._id);

  const stats = useMemo(() => {
    let w = 0, d = 0, l = 0, ai = 0, human = 0;
    games.forEach(g => {
      const s = mine(g)?.score;
      if (s === 1) w++;
      else if (s === 0) l++;
      else d++;
      if (isBotGame(g)) ai++;
      else human++;
    });
    const total = w + d + l;
    return {
      total,
      w,
      d,
      l,
      ai,
      human,
      pct: total ? ((w * 100) / total).toFixed(1).replace(/\.0$/, '') : '0',
    };
  }, [games]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return games.filter(g => {
      const s = mine(g);
      const bot = isBotGame(g);
      if (resFilter === 'win' && s?.score !== 1) return false;
      if (resFilter === 'loss' && s?.score !== 0) return false;
      if (resFilter === 'draw' && (s?.score === 1 || s?.score === 0)) return false;
      if (oppFilter === 'human' && bot) return false;
      if (oppFilter === 'bot' && !bot) return false;
      if (query) {
        const o = opp(g);
        const name = (o?.username || 'Bot').toLowerCase();
        const uni = (o?.uni || '').toLowerCase();
        if (!name.includes(query) && !uni.includes(query)) return false;
      }
      return true;
    });
  }, [games, resFilter, oppFilter, q]);

  return (
    <div className="mh-wrap">
      <section className="mh-header">
        <div className="mh-header-left">
          <div className="mh-icon-box"><IconHistory /></div>
          <div>
            <h2>My Games</h2>
            <p>Watch &amp; replay your past matches move-by-move</p>
          </div>
        </div>
        <button className="mh-refresh" onClick={load} title="Refresh games" aria-label="Refresh games">
          <IconRefresh />
        </button>
      </section>

      <div className="mh-stats">
        <div className="mh-stat">
          <span>SAVED MATCHES</span>
          <b>{stats.total}</b>
        </div>
        <div className="mh-stat">
          <span>WIN RATE</span>
          <b className="mh-green">{stats.pct}%</b>
        </div>
        <div className="mh-stat">
          <span>W · L · D</span>
          <b className="mh-wld">
            <em className="w">{stats.w}</em>
            <i>·</i>
            <em className="l">{stats.l}</em>
            <i>·</i>
            <em className="d">{stats.d}</em>
          </b>
        </div>
        <div className="mh-stat">
          <span>HUMAN / BOT</span>
          <b>{stats.human} <em className="mh-slash">/ {stats.ai}</em></b>
        </div>
      </div>

      <div className="mh-toolbar">
        <div className="mh-group" role="tablist" aria-label="Result filter">
          {[['all', 'All'], ['win', 'Wins'], ['loss', 'Losses'], ['draw', 'Draws']].map(([k, lbl]) => (
            <button key={k} className={resFilter === k ? 'mh-pill on' : 'mh-pill'} onClick={() => setResFilter(k)}>{lbl}</button>
          ))}
        </div>
        <div className="mh-group" role="tablist" aria-label="Opponent filter">
          {[['all', 'All'], ['human', 'Human'], ['bot', 'Bot']].map(([k, lbl]) => (
            <button key={k} className={oppFilter === k ? 'mh-pill on' : 'mh-pill'} onClick={() => setOppFilter(k)}>{lbl}</button>
          ))}
        </div>
      </div>

      <div className="mh-search-wrap">
        <IconSearch />
        <input
          type="search"
          className="mh-search"
          placeholder="Search opponent name or university…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {q && <button className="mh-clear" onClick={() => setQ('')} aria-label="Clear search">✕</button>}
      </div>

      {loading ? (
        <div className="mh-empty">Loading your games…</div>
      ) : !filtered.length ? (
        <div className="mh-empty">No matching games found.</div>
      ) : (
        <div className="mh-list">
          {filtered.map(g => {
            const s = mine(g);
            const o = opp(g);
            const bot = isBotGame(g) || !o || o.uni === 'Bot';
            const isWin = s?.score === 1;
            const isLoss = s?.score === 0;
            const outcome = isWin ? 'win' : isLoss ? 'loss' : 'draw';
            const badgeText = isWin ? 'WIN' : isLoss ? 'LOSS' : 'DRAW';
            const pts = s?.points ?? 0;
            const oppName = o?.username || 'Bot';
            const oppUni = bot ? 'Bot' : (o?.uni || 'Campus');
            const moves = countMoves(g.pgn);

            return (
              <div className={`mh-row ${outcome}`} key={g._id}>
                <span className={`mh-badge ${outcome}`}>{badgeText}</span>

                <div className="mh-info">
                  <div className="mh-top-line">
                    <span className={`mh-dot ${gameColorDot(g, user._id)}`} />
                    <b>{oppName}</b>
                    {o?.rating ? <span className="mh-elo">({o.rating})</span> : null}
                    <span className={bot ? 'mh-tag ai' : 'mh-tag'}>
                      {bot && <IconBot />}
                      {oppUni}
                    </span>
                  </div>
                  <div className="mh-sub-line">
                    <span>{g.tc}</span>
                    <i>·</i>
                    <span>{g.reason}</span>
                    {moves > 0 && <><i>·</i><span>{moves} moves</span></>}
                    <i>·</i>
                    <span>{timeAgo(g.createdAt)}</span>
                  </div>
                </div>

                <span className={`mh-pts ${pts > 0 ? 'pos' : pts < 0 ? 'neg' : ''}`}>
                  {pts > 0 ? `+${pts}` : pts}
                </span>

                <button className="mh-watch" onClick={() => setWatch(g)}>
                  <IconEye />
                  <span>Watch &amp; Replay</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {watch && <ReplayModal game={watch} me={user._id} close={() => setWatch(null)} />}
    </div>
  );
}

function gameColorDot(g, myId) {
  return g.players?.[0] === myId ? 'opp-b' : 'opp-w';
}
