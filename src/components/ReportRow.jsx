import { Link } from 'react-router-dom';
import { getType, reportLabel, DEFAULT_PHOTO } from '../data/reportTypes.js';
import { coyoteCount, timeAgo } from '../utils/format.js';

export default function ReportRow({ sighting: s }) {
  const type = getType(s.type);
  return (
    <Link to={`/sighting/${s.id}`} className="report-row">
      <img className="report-row__thumb" src={s.photo || DEFAULT_PHOTO} alt="" />
      <div className="report-row__body">
        <span className="report-row__place">{s.place || s.neighborhood || 'Sarasota County'}</span>
        <span className="report-row__meta">
          {timeAgo(s.seenAt)} · {coyoteCount(s.count)}
        </span>
        <span className={`badge badge--${s.status === 'pending' ? 'neutral' : type.tone}`}>
          {s.status === 'pending' ? 'Pending review' : reportLabel(s)}
        </span>
      </div>
    </Link>
  );
}
