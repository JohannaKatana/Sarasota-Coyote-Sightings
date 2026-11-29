import { Link } from 'react-router-dom';
import { getType, reportLabel } from '../data/reportTypes.js';
import { coyoteCount, timeAgo } from '../utils/format.js';
import { ImageIcon } from './Icons.jsx';

export default function ReportRow({ sighting: s }) {
  const type = getType(s.type);
  return (
    <Link to={`/sighting/${s.id}`} className="report-row">
      {s.photo ? (
        <img className="report-row__thumb" src={s.photo} alt="" />
      ) : (
        <div className="report-row__thumb report-row__thumb--empty" aria-hidden="true">
          <ImageIcon />
        </div>
      )}
      <div className="report-row__body">
        <span className="report-row__place">{s.neighborhood || 'Unnamed spot'}</span>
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
