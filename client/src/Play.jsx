import { useEffect, useMemo, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { shareCard } from './Social.jsx';
import { Confetti } from './Podium.jsx';
import { Chess } from 'chess.js';
import {
  isSfxMuted,
  setSfxMuted,
  playMoveSound,
  playStart,
  playWin,
  playLose,
  playDraw,
  playStalemate,
  playTimeout,
  playAbort,
  playLowTime,
  playPremove,
  playIllegal,
  playFlip,
  playNav,
  playClick,
  playNotify,
  playOffer,
} from './sound.js';

const QUICK_MESSAGES = [
  'Good luck!',
  'Vai, eto valo khelen?',
  'Checkmate miss!',
  'Nice move 👏',
  'Ektu taratari vai 😅',
  'Oops!',
  'Good game 🤝',
  'Abar khelben?',
];

const IcoBolt = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
const IcoFlame = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>;
const IcoClock = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const IcoLink = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
const IcoSwords = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/></svg>;
const IcoVolOn = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>;
const IcoVolOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>;
const IcoFirst = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="6" y1="5" x2="6" y2="19"/><polyline points="18 5 11 12 18 19"/></svg>;
const IcoPrev = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 5 8 12 15 19"/></svg>;
const IcoNext = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 5 16 12 9 19"/></svg>;
const IcoLast = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="6 5 13 12 6 19"/><line x1="18" y1="5" x2="18" y2="19"/></svg>;
const IcoFlip = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>;
const IcoFlag = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>;
const IcoDraw = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 17a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2z"/><path d="M5 12h4"/><path d="M15 12h4"/></svg>;
const IcoMuteBell = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
const IcoBellOff = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;

const SAN_GLYPH = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞' },
};
function MoveNotation({ san, color }) {
  const isMate = san.includes('#');
  const isCheck = san.includes('+');
  const first = san[0];
  const glyph = SAN_GLYPH[color]?.[first];
  const rest = glyph ? san.slice(1) : san;
  return (
    <span className={'mv-txt' + (isMate ? ' mate' : isCheck ? ' check' : '')}>
      {glyph && <span className={'mv-piece ' + color}>{glyph}</span>}
      <span>{rest}</span>
    </span>
  );
}
function tcModeLabel(tc) {
  if (!tc) return 'Match';
  if (tc.startsWith('1+')) return 'Bullet';
  if (tc.startsWith('3+') || tc.startsWith('5+')) return 'Blitz';
  return 'Rapid';
}

const START_COUNTS = { q: 1, r: 2, b: 2, n: 2, p: 8 };
const PIECE_SYM = {
  w: { q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};
const PIECE_VAL = { q: 9, r: 5, b: 3, n: 3, p: 1 };
function getCaptured(boardChess) {
  const alive = { w: { q: 0, r: 0, b: 0, n: 0, p: 0 }, b: { q: 0, r: 0, b: 0, n: 0, p: 0 } };
  boardChess.board().flat().forEach(sq => {
    if (sq && sq.type !== 'k') alive[sq.color][sq.type]++;
  });
  const by = { w: [], b: [] };
  ['q', 'r', 'b', 'n', 'p'].forEach(t => {
    for (let i = 0; i < Math.max(0, START_COUNTS[t] - alive.b[t]); i++) by.w.push(t);
    for (let i = 0; i < Math.max(0, START_COUNTS[t] - alive.w[t]); i++) by.b.push(t);
  });
  const scoreW = by.w.reduce((s, t) => s + PIECE_VAL[t], 0) - by.b.reduce((s, t) => s + PIECE_VAL[t], 0);
  return { by, diff: { w: scoreW, b: -scoreW } };
}

const MODES = [
  { tc: '1+1', name: 'Bullet', icon: <IcoBolt />, cls: 'bullet' },
  { tc: '3+2', name: 'Blitz', icon: <IcoFlame />, cls: 'blitz' },
  { tc: '10+2', name: 'Rapid', icon: <IcoClock />, cls: 'rapid' },
  { tc: '10+5', name: 'Rapid', icon: <IcoClock />, cls: 'rapid' },
];

// Shows client/public/logos/<university-name>.png if you add one, otherwise initials.
export function Badge({ name }) {
  const [bad, setBad] = useState('');
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (bad !== name) return <img className="logo" src={`/logos/${slug}.png`} alt="" onError={() => setBad(name)} />;
  return <span className="badge">{name.split(/\s+/).filter(w => !/^(of|and|the)$/i.test(w)).map(w => w[0]).join('').slice(0, 4).toUpperCase()}</span>;
}

export function LobbyBoard() {
  return (
    <div className="lobby-board-wrap" aria-hidden="true">
      <div className="lobby-board-glow" />
      <Chessboard
        position="start"
        arePiecesDraggable={false}
        customBoardStyle={{ borderRadius: 12, boxShadow: '0 24px 60px #000b' }}
        customDarkSquareStyle={{ backgroundColor: '#2f7d62' }}
        customLightSquareStyle={{ backgroundColor: '#f3ecd6' }}
      />
    </div>
  );
}

export default function Play({ socket, game, user, clear, stats, topUnis = [], onOpenLeaderboard, sfxMuted: extMuted, onToggleSfx }) {
  const [selectedTc, setSelectedTc] = useState('3+2');
  const [seeking, setSeeking] = useState(''), [now, setNow] = useState(Date.now());
  const [pick, setPick] = useState(null), [level, setLevel] = useState('medium');
  const [summary, setSummary] = useState(null), [hidden, setHidden] = useState('');
  const [human, setHuman] = useState(false);
  const [sent, setSent] = useState(null);
  const [link, setLink] = useState('');
  const [at, setAt] = useState(null), [said, setSaid] = useState(null), [muted, setMuted] = useState(false), [flipped, setFlipped] = useState(false);
  const [waiting, setWaiting] = useState({});
  useEffect(() => { socket.on('waiting', setWaiting); socket.emit('waiting'); return () => { socket.off('waiting', setWaiting); }; }, [socket]);
  const [text, setText] = useState(''), [intro, setIntro] = useState(false);
  const [localMuted, setLocalMuted] = useState(() => isSfxMuted());

  const sfxMuted = extMuted !== undefined ? extMuted : localMuted;
  const toggleSfx = () => {
    if (onToggleSfx) return onToggleSfx();
    const next = !localMuted;
    setLocalMuted(next);
    setSfxMuted(next);
  };

  const prevRef = useRef({ id: null, ply: 0, over: false, offer: null });
  const lastTickSecRef = useRef(null);
  const movesListRef = useRef(null);

  useEffect(() => { socket.on('summary', setSummary); return () => { socket.off('summary', setSummary); }; }, [socket]);
  useEffect(() => { const off = () => setSeeking(''); socket.on('disconnect', off); return () => { socket.off('disconnect', off); }; }, [socket]);
  useEffect(() => { if (game?.id) window.scrollTo(0, 0); }, [game?.id]);
  useEffect(() => { const got = code => setLink(`${location.origin}/?c=${code}`); socket.on('invite', got); return () => { socket.off('invite', got); }; }, [socket]);
  useEffect(() => { setAt(null); setSaid(null); setFlipped(false); setText(''); setIntro(!!game && !game.over && game.ply === 0); lastTickSecRef.current = null; const t = setTimeout(() => setIntro(false), 2800); return () => clearTimeout(t); }, [game?.id]);

  // Shortcut messages + notification sound
  useEffect(() => {
    const onSaid = msg => {
      setSaid(msg);
      if (!muted) playNotify();
    };
    socket.on('said', onSaid);
    return () => { socket.off('said', onSaid); };
  }, [socket, muted]);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(null), 5000); return () => clearTimeout(t); }, [said]);
  const [offered, setOffered] = useState(''), [done, setDone] = useState('');
  useEffect(() => { socket.on('rematch', setOffered); return () => { socket.off('rematch', setOffered); }; }, [socket]);
  useEffect(() => { setDone(''); }, [game?.id]);
  const post = (url, body, ok) => fetch('/api' + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => setDone(r.ok ? ok : 'Something went wrong.'));

  // Game lifecycle & move sound effects
  useEffect(() => {
    if (!game) {
      prevRef.current = { id: null, ply: 0, over: false, offer: null };
      return;
    }
    const prev = prevRef.current;
    const isNewGame = game.id !== prev.id;
    let movedThisUpdate = false;

    if (isNewGame) {
      if (!game.over) {
        playStart();
        if (game.ply === 1) {
          const firstSan = game.moves?.[0];
          setTimeout(() => playMoveSound(firstSan, game.bot), 180);
          movedThisUpdate = true;
        }
      }
    } else if (game.ply > prev.ply) {
      const lastSan = game.moves?.[game.moves.length - 1];
      playMoveSound(lastSan, game.bot);
      movedThisUpdate = true;
    }

    if (game.over && (!prev.over || isNewGame)) {
      const delay = movedThisUpdate ? 280 : 0;
      const fireEnd = () => {
        if (game.reason === 'aborted') playAbort();
        else if (game.reason === 'stalemate') playStalemate();
        else if (game.reason === 'timeout') {
          playTimeout();
          setTimeout(() => {
            if (game.result === 'draw') playDraw();
            else if (game.players[game.result]?.id === user._id) playWin();
            else playLose();
          }, 220);
        } else if (game.result === 'draw') playDraw();
        else if (game.players[game.result]?.id === user._id) playWin();
        else playLose();
      };
      if (delay) setTimeout(fireEnd, delay);
      else fireEnd();
    }

    const meColor = game.players.w.id === user._id ? 'w' : 'b';
    if (!game.over && game.offer && game.offer !== prev.offer && game.offer !== meColor) {
      playOffer();
    } else if (!game.over && prev.offer === meColor && !game.offer) {
      playIllegal();
    }

    prevRef.current = { id: game.id, ply: game.ply, over: !!game.over, offer: game.offer };
  }, [game?.id, game?.ply, game?.over, game?.offer, user._id]);


  const received = useMemo(() => Date.now(), [game]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 100); return () => clearInterval(t); }, []);
  useEffect(() => { setPick(null); if (game) setSeeking(''); }, [game]);
  useEffect(() => () => { socket.emit('cancel'); }, [socket]);

  // Low-time ticking warning when my clock is below 10s
  useEffect(() => {
    if (!game || game.over || !game.running) {
      lastTickSecRef.current = null;
      return;
    }
    const meColor = game.players.w.id === user._id ? 'w' : 'b';
    if (game.turn !== meColor) return;
    const ms = Math.max(0, game.clock[meColor] - Math.max(0, now - received));
    if (ms > 0 && ms < 10000) {
      const sec = Math.floor(ms / 1000);
      if (lastTickSecRef.current !== sec) {
        lastTickSecRef.current = sec;
        playLowTime();
      }
    } else if (ms >= 10000) {
      lastTickSecRef.current = null;
    }
  }, [now, game, received, user._id]);

  // Auto-scroll move list internally without scrolling the outer page
  useEffect(() => {
    const el = movesListRef.current;
    if (at === null && el) {
      el.scrollTop = el.scrollHeight;
      el.scrollLeft = el.scrollWidth;
    }
  }, [game?.moves?.length, at]);

  if (!game) {
    const startSeek = (tc = selectedTc, only = human) => {
      setSelectedTc(tc);
      setSeeking(tc);
      socket.emit('seek', { tc, human: only });
    };
    const startBot = () => {
      setSeeking('');
      socket.emit('cancel');
      socket.emit('bot', { tc: selectedTc, level });
    };
    const myGames = (user.stats?.w || 0) + (user.stats?.d || 0) + (user.stats?.l || 0);
    const onlineCount = stats ? stats.online : '–';
    const myRank = topUnis.findIndex(u => u._id === user.university);

    return (
      <div className="db-panel">
        <div className="db-panel-top">
          <span className="db-defending">
            Defending {user.university}{myRank >= 0 ? ` · #${myRank + 1}` : ''}
          </span>
          <span className="db-online"><i /> {onlineCount} online</span>
        </div>

        <h1 className="db-title">Play Campus Chess</h1>
        <p className="db-tagline">Every match moves your university up the board.</p>

        <div className="db-stats-strip">
          <div>
            <span>BLITZ ELO</span>
            <b className="green">{user.ratings?.blitz ?? 1200}</b>
          </div>
          <div>
            <span>YOUR GAMES</span>
            <b>{myGames}</b>
          </div>
          <div>
            <span>WINS</span>
            <b>{user.stats?.w ?? 0}</b>
          </div>
        </div>

        <div className="db-label">TIME CONTROL</div>
        <div className="db-modes">
          {MODES.map(m => (
            <button
              key={m.tc}
              type="button"
              className={`db-mode ${m.cls}${selectedTc === m.tc ? ' on' : ''}`}
              onClick={() => {
                setSelectedTc(m.tc);
                if (seeking) startSeek(m.tc, human);
              }}
            >
              <span className="db-mode-ico">{m.icon}</span>
              <span className="db-mode-meta">
                <b>{m.tc}</b>
                <small>{m.name}</small>{waiting[m.tc] - (m.tc === seeking) > 0 && <span className="wait">{waiting[m.tc] - (m.tc === seeking)} player waiting</span>}
              </span>
            </button>
          ))}
        </div>

        <label className="db-toggle">
          <span>
            <b>Humans Only</b>
            <small>{human ? 'Waiting for a real player' : 'Bot joins after 25s'}</small>
          </span>
          <input
            type="checkbox"
            checked={human}
            onChange={e => {
              setHuman(e.target.checked);
              if (seeking) startSeek(selectedTc, e.target.checked);
            }}
          />
        </label>

        {seeking ? (
          <div className="db-seeking" role="status">
            <span className="spinner" />
            <span>Searching {seeking}… {!human && 'Bot joins in 15s.'}</span>
            <button type="button" onClick={() => { setSeeking(''); socket.emit('cancel'); }}>Cancel</button>
          </div>
        ) : (
          <button type="button" className="db-play-btn" onClick={() => startSeek(selectedTc, human)}>
            <IcoSwords /><span>Play for {user.university.split(' ')[0]} · {selectedTc}</span>
          </button>
        )}

        <button
          type="button"
          className="db-sec-btn"
          onClick={() => { setSeeking(''); socket.emit('invite', selectedTc); }}
        >
          <IcoLink /><span>Challenge a Friend (1v1 Link)</span>
        </button>

        {link && (
          <div className="db-invite">
            <span className="db-invite-url">{link}</span>
            <button
              type="button"
              onClick={() => (navigator.share ? navigator.share({ url: link }) : navigator.clipboard.writeText(link)).catch(() => {})}
            >
              Copy
            </button>
          </div>
        )}

        <div className="db-bot-row">
          <div className="db-bot-levels">
            {['easy', 'medium', 'hard'].map(l => (
              <button key={l} type="button" className={l === level ? 'on' : ''} onClick={() => setLevel(l)}>
                {l}
              </button>
            ))}
          </div>
          <button type="button" className="db-bot-go" onClick={startBot}>Play {level} bot</button>
        </div>

        {topUnis.length > 0 && (
          <div className="db-top-unis">
            <div className="db-top-head">
              <span>Top Campuses</span>
              <button type="button" className="db-link" onClick={onOpenLeaderboard}>View Rankings →</button>
            </div>
            {topUnis.slice(0, 3).map((u, i) => (
              <div key={u._id} className="db-top-row" onClick={onOpenLeaderboard}>
                <span className={`db-rk r${i + 1}`}>#{i + 1}</span>
                <Badge name={u._id} />
                <span className="db-top-name">{u._id}</span>
                <b className="db-top-pts">{u.points}</b>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const me = game.players.w.id === user._id ? 'w' : 'b';
  const opp = me === 'w' ? 'b' : 'w';
  const capBoard = new Chess(game.fen);
  const captured = getCaptured(capBoard);
  const bar = c => {
    const p = game.players[c];
    const ms = Math.max(0, game.clock[c] - (game.running && game.turn === c ? Math.max(0, now - received) : 0));
    const s = Math.floor(ms / 1000);
    const isLow = !game.over && game.running && game.turn === c && ms < 10000;
    const oppColor = c === 'w' ? 'b' : 'w';
    const pieces = captured.by[c];
    const adv = captured.diff[c];
    return <div className={'bar' + (game.turn === c && !game.over ? ' turn' : '')}>
      <Badge name={p.uni} />
      <div className="player-meta">
        <div className="player-line">
          <b>{p.username}{p.username === 'Sakib' && ' 🛡️ Admin'} <span className="rating">({p.rating})</span></b>
          <small className="player-uni">{p.uni}</small>
        </div>
        {(pieces.length > 0 || adv > 0) && (
          <div className="cap-tray" aria-label="Captured pieces">
            <span className="cap-pieces">
              {pieces.map((t, i) => <i key={`${t}-${i}`}>{PIECE_SYM[oppColor][t]}</i>)}
            </span>
            {adv > 0 && <span className="cap-adv">+{adv}</span>}
          </div>
        )}
      </div>
      <time className={isLow ? 'low' : ''}>{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}{ms < 10000 && '.' + Math.floor(ms % 1000 / 100)}</time>
    </div>;
  };

  const chess = new Chess(game.fen), mineNow = !game.over && game.turn === me;
  const pre = game.pre || [], ghost = new Chess(game.fen);
  pre.forEach(({ from, to }) => { const piece = ghost.remove(from); if (piece) ghost.put(piece, to); });
  if (sent && sent.fen === game.fen) try { ghost.move(sent); } catch { /* illegal */ }
  const total = game.moves?.length || 0, viewing = at !== null && at < total;
  const past = new Chess();
  if (viewing) game.moves.slice(0, at).forEach(m => past.move(m));
  const goto = n => { const clamped = n >= total ? null : Math.max(0, n); if (clamped !== at) playNav(); setAt(clamped); };
  const targets = pick && mineNow ? chess.moves({ square: pick, verbose: true }).map(m => m.to) : [];
  const move = (from, to, promotion = 'q') => {
    setPick(null);
    if (mineNow) {
      setSent({ from, to, promotion, fen: game.fen });
      socket.emit('move', { from, to, promotion });
    } else {
      playPremove();
      socket.emit('premove', { from, to, promotion });
    }
  };
  const drop = (from, to, piece) => { if (viewing || game.over || piece[0] !== me || from === to) return false; move(from, to, piece[1].toLowerCase()); return true; };
  const click = sq => {
    if (viewing || game.over) return;
    const own = ghost.get(sq)?.color === me;
    if (pick && pick !== sq && (mineNow ? targets.includes(sq) : !own)) move(pick, sq);
    else setPick(own ? sq : null);
  };

  const styles = {};
  (game.last || []).forEach(s => { styles[s] = { background: '#ffb62766' }; });
  const inCheck = chess.inCheck();
  const king = inCheck && chess.board().flat().find(x => x?.type === 'k' && x.color === chess.turn());
  if (king) styles[king.square] = { background: 'radial-gradient(circle,#ff2d2d 45%,#c40000cc)' };
  pre.forEach(m => { styles[m.from] = styles[m.to] = { background: '#e0525299' }; });
  if (pick) styles[pick] = { background: '#ffb627aa' };
  targets.forEach(s => {
    const occupied = !!chess.get(s);
    styles[s] = occupied
      ? { background: 'radial-gradient(circle,transparent 56%,#0b1a15aa 60%)' }
      : { background: 'radial-gradient(circle,#0b1a1588 22%,transparent 24%)' };
  });

  const act = a => socket.emit('action', a);
  const title = game.reason === 'aborted' ? 'Game aborted' : game.result === 'draw' ? 'Draw' : game.result === me ? 'You won!' : 'You lost';
  const icon = game.result === me ? '🏆' : game.result === 'draw' ? '🤝' : game.reason === 'aborted' ? '🚫' : '♟';
  const reward = summary?.id === game.id ? summary : null;
  const left = chess.board().flat().filter(Boolean);
  const material = left.reduce((n, x) => n + ({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 })[x.type] * (x.color === me ? 1 : -1), 0);
  const moves = game.moves || [];
  const activeSaid = said && !muted && said.game === game.id ? said : null;

  return <section className="game">
    {intro && game.ply === 0 && <div className="intro" onClick={() => setIntro(false)}>{['w', 'b'].map(c => <div key={c} className={c}><Badge name={game.players[c].uni} /><h2>{game.players[c].username}</h2><p>{game.players[c].uni}</p><b>{game.players[c].rating}</b></div>)}<span>VS</span></div>}
    {game.same && !game.over && <p className="note">⚠️ You’re both from {user.university}. This game changes ratings but gives no university points.</p>}
    <div className="board-col">
      {bar(flipped ? me : opp)}
      <div className="board-wrap">
        {inCheck && !viewing && (
          <div className={'check-pill' + (chess.isCheckmate() ? ' mate' : '')} role="status">
            {chess.isCheckmate() ? 'Checkmate!' : 'Check!'}
          </div>
        )}
        {activeSaid && (
          <div className={'said-bubble' + (activeSaid.from === me ? ' mine' : '')} role="status" aria-live="polite">
            <span className="said-who">{game.players[activeSaid.from].username}</span>
            <span className="said-text">{activeSaid.text}</span>
          </div>
        )}
        <Chessboard
          position={viewing ? past.fen() : ghost.fen()}
          onPieceDrop={drop}
          onPieceDragBegin={(piece, sq) => mineNow && setPick(sq)}
          onPieceDragEnd={() => setPick(null)}
          onSquareClick={click}
          onSquareRightClick={() => { setPick(null); socket.emit('premove', null); }}
          customSquareStyles={viewing ? {} : styles}
          customBoardStyle={{ borderRadius: 12, boxShadow: '0 20px 50px #000a' }}
          boardOrientation={(flipped ? opp : me) === 'w' ? 'white' : 'black'}
          customDarkSquareStyle={{ backgroundColor: '#2f7d62' }}
          customLightSquareStyle={{ backgroundColor: '#f3ecd6' }}
        />
      </div>
      {bar(flipped ? opp : me)}
    </div>

    <aside className="side-panel">
      <div className="sp-head">
        <div className="sp-match">
          <div className="sp-vs">
            <b>{game.players[me].username}</b>
            <span>vs</span>
            <b>{game.players[opp].username}</b>
          </div>
          <div className="sp-sub">
            <span>{game.tc} {tcModeLabel(game.tc)}</span>
            <span className="sp-dot">·</span>
            <span className="sp-opp-tag">{game.bot ? 'Bot' : game.players[opp].uni}</span>
          </div>
        </div>
        <button
          type="button"
          className={'icon-btn' + (sfxMuted ? ' muted' : '')}
          onClick={toggleSfx}
          title={sfxMuted ? 'Turn sound on' : 'Mute sound effects'}
          aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
        >
          {sfxMuted ? <IcoVolOff /> : <IcoVolOn />}
        </button>
      </div>

      <div className="sp-moves-meta">
        <span>MOVES ({moves.length})</span>
        <span className="sp-meta-right">
          {!game.over && (
            <em className={'sp-turn-dot' + (mineNow ? ' mine' : '')}>
              {mineNow ? 'Your move' : 'Thinking…'}
            </em>
          )}
          <b>{game.players[me].rating} ELO</b>
        </span>
      </div>

      {pre.length > 0 && (
        <button
          type="button"
          className="premove-btn"
          onClick={() => { playIllegal(); socket.emit('premove', null); }}
        >
          Cancel {pre.length} premove{pre.length > 1 ? 's' : ''}
        </button>
      )}

      <div className="moves-box" aria-label="Move history">
        {moves.length === 0 ? (
          <p className="moves-empty">No moves yet</p>
        ) : (
          <ol className="moves" ref={movesListRef}>
            {moves.filter((_, i) => i % 2 === 0).map((m, i) => {
              const wIdx = 2 * i + 1;
              const bIdx = 2 * i + 2;
              return (
                <li key={i}>
                  <span className="ply-num">{i + 1}.</span>
                  <button type="button" className={'mv' + ((at ?? total) === wIdx ? ' active' : '')} onClick={() => goto(wIdx)}>
                    <MoveNotation san={m} color="w" />
                  </button>
                  {moves[2 * i + 1] ? (
                    <button type="button" className={'mv' + ((at ?? total) === bIdx ? ' active' : '')} onClick={() => goto(bIdx)}>
                      <MoveNotation san={moves[2 * i + 1]} color="b" />
                    </button>
                  ) : <span />}
                </li>
              );
            })}
          </ol>
        )}
        <div className="nav-moves">
          <button type="button" className="nav-edge" aria-label="First move" onClick={() => goto(0)} disabled={(at ?? total) <= 0}><IcoFirst /></button>
          <button type="button" aria-label="Previous move" onClick={() => goto((at ?? total) - 1)} disabled={(at ?? total) <= 0}><IcoPrev /></button>
          <button type="button" aria-label="Next move" onClick={() => goto((at ?? total) + 1)} disabled={(at ?? total) >= total}><IcoNext /></button>
          <button type="button" className="nav-edge" aria-label="Latest move" onClick={() => goto(total)} disabled={(at ?? total) >= total}><IcoLast /></button>
          {viewing && <button type="button" className="on live-btn" onClick={() => { playNav(); setAt(null); }}>Live</button>}
        </div>
      </div>

      {!game.bot && (
        <div className="quick-box">
          <div className="quick-head">
            <span>QUICK REACT</span>
            <button type="button" className="mini-btn" onClick={() => { playClick(); setMuted(!muted); }}>
              {muted ? <><IcoBellOff /> Unmute</> : <><IcoMuteBell /> Mute</>}
            </button>
          </div>
          <div className="quick">
            {QUICK_MESSAGES.map((t, i) => (
              <button key={t} type="button" onClick={() => { playClick(); socket.emit('say', i); }}>{t}</button>
            ))}
          </div>
          <div className="chat">
            <input aria-label="Chat message" placeholder="Say something…" maxLength={60} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && text.trim()) { socket.emit('chat', text); setText(''); } }} />
            <button type="button" aria-label="Send" onClick={() => { if (text.trim()) { socket.emit('chat', text); setText(''); } }}>➤</button>
          </div>
        </div>
      )}

      {game.over ? (
        <div className="sp-over-actions">
          <div className="sp-over-status" role="status">
            <b>{title}</b>
            <small>by {game.reason}</small>
          </div>
          <button type="button" className="sp-btn-primary" onClick={() => { playClick(); clear(); }}>
            <IcoSwords /> <span>Play Next Match</span>
          </button>
          <div className="sp-actions-row">
            <button type="button" className="sp-btn-flip" onClick={() => { playFlip(); setFlipped(f => !f); }}>
              <IcoFlip /> <span>Flip Board</span>
            </button>
            <button type="button" className="sp-btn-ghost" onClick={() => { playClick(); clear(); }}>
              Back to Lobby
            </button>
          </div>
        </div>
      ) : (
        <div className="sp-live-actions">
          <div className="sp-actions-row">
            <button type="button" className="sp-btn-flip" onClick={() => { playFlip(); setFlipped(f => !f); }}>
              <IcoFlip /> <span>Flip Board</span>
            </button>
            {game.ply < 2 ? (
              <button type="button" className="sp-btn-resign" onClick={() => { playClick(); act('abort'); }}>
                <IcoFlag /> <span>Abort</span>
              </button>
            ) : (
              <button type="button" className="sp-btn-resign" onClick={() => window.confirm('Resign this game?') && act('resign')}>
                <IcoFlag /> <span>Resign</span>
              </button>
            )}
          </div>
          {!game.bot && game.ply >= 2 && (
            <button type="button" className="sp-btn-draw" onClick={() => { playClick(); act('draw'); }}>
              <IcoDraw /> <span>{game.offer && game.offer !== me ? 'Accept draw' : game.offer === me ? 'Draw offered' : 'Offer draw'}</span>
            </button>
          )}
        </div>
      )}
    </aside>

    {!game.over && game.offer && (
      <div className="toast" role="status">
        {game.offer === me ? '🤝 Draw offer sent' : (
          <>
            <span>🤝 <b>{game.players[game.offer].username}</b> offered a draw</span>
            <button className="on" onClick={() => act('draw')}>Accept</button>
            <button onClick={() => act('decline')}>Decline</button>
          </>
        )}
      </div>
    )}

    {game.over && game.result === me && hidden !== game.id && <Confetti />}
    {game.over && hidden !== game.id && (
      <div className="overlay">
        <div className={'popup' + (game.result === me ? ' win' : '')} role="dialog" aria-label={title}>
          <div className="emoji">{icon}</div>
          <h2>{title}</h2>
          <p>by {game.reason}</p>
          {reward && (
            <p>
              <b>{reward.points > 0 ? '+' : ''}{reward.points}</b> points for {user.university}<br />
              Rating {reward.delta >= 0 ? '+' : ''}{reward.delta}
            </p>
          )}
          <div className="popup-actions">
            <button className="on" onClick={() => { playClick(); socket.emit('rematch'); if (!game.bot) setDone('Rematch requested.'); }}>{offered === game.id ? 'Accept rematch' : 'Rematch'}</button>
            <button onClick={() => { playClick(); shareCard(title, reward?.points > 0 ? `I just won ${reward.points} points for my campus!` : 'I played on University Chess Bangladesh', user.university); }}>Share result</button>
            {!game.bot && (
              <>
                <button onClick={() => { playClick(); post('/friend', { id: game.players[opp].id }, 'Friend request sent.'); }}>Add friend</button>
                <button onClick={() => { const reason = window.prompt('Why are you reporting this player?'); if (reason) post('/report', { against: game.players[opp].id, game: game.id, reason }, 'Report sent.'); }}>Report</button>
              </>
            )}
            <button className="on" onClick={() => { playClick(); clear(); }}>New game</button>
            <button autoFocus onClick={() => setHidden(game.id)}>View board</button>
          </div>
          {done && <p role="status">{done}</p>}
        </div>
      </div>
    )}
  </section>;
}
