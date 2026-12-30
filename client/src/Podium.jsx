import { useMemo } from 'react';
import { Crown, Medal, ShieldCheck } from 'lucide-react';
import { Badge } from './Play.jsx';
import './podium.css';

export function Podium({ rows, isUni, onPick }) {
  return <ol className="podium">{rows.map((r, i) => <li key={r._id} className={'place' + (i + 1)} onClick={isUni ? () => onPick(r._id) : undefined}>
    <span className="crown">{i ? <Medal size={28} /> : <Crown size={44} />}</span><Badge name={r._id} />
    <div><b>{r._id}{r._id === 'Sakib_admin' && <span className="admin"><ShieldCheck size={14} /> Admin</span>}</b><small>{Math.round(100 * r.wins / r.games)}% wins{isUni && ` · ${r.members.length} active`}</small></div>
    <strong>{r.points}<small>points</small></strong>
  </li>)}</ol>;
}

export function Confetti() {
  const bits = useMemo(() => Array.from({ length: 90 }, () => ({ left: Math.random() * 100 + '%', animationDelay: Math.random() * 1.2 + 's', animationDuration: 2 + Math.random() * 2 + 's', background: ['#ffb627', '#5ee08a', '#f3ecd6', '#e05252', '#5ab0ff'][Math.floor(Math.random() * 5)] })), []);
  return <div className="confetti" aria-hidden="true">{bits.map((style, i) => <i key={i} style={style} />)}</div>;
}
