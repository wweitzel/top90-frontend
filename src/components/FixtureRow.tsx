import {Link} from 'react-router-dom';
import {Fixture} from '../lib/api/fixtures';
import {top90Url} from '../lib/api/logo';

interface FixtureRowProps {
  fixture?: Fixture;
}

function FixtureRow({fixture}: FixtureRowProps) {
  if (!fixture) {
    return null;
  }

  const date = new Date(fixture.date);

  function formattedTime(date: Date) {
    let hours = date.getHours();
    hours = hours % 12 || 12;
    let minutes = date.getMinutes().toString();
    minutes = minutes.padStart(2, '0');
    const ampm = date.getHours() >= 12 ? 'PM' : 'AM';
    return `${hours}:${minutes} ${ampm}`;
  }

  function formattedDate(date: Date) {
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <Link className="fixture-card" key={fixture.id} to={`/fixtures/${fixture.id}`}>
      <div className="fixture-teams">
        <div className="fixture-team">
          <img
            className="fixture-team-logo"
            src={top90Url(fixture.teams.home.logo)}
            alt={`${fixture.teams.home.name} logo`}
            width={24}
            height={24}
            loading="lazy"
          ></img>
          <span className="fixture-team-name">{fixture.teams.home.name}</span>
        </div>
        <div className="fixture-team">
          <img
            className="fixture-team-logo"
            src={top90Url(fixture.teams.away.logo)}
            alt={`${fixture.teams.away.name} logo`}
            width={24}
            height={24}
            loading="lazy"
          ></img>
          <span className="fixture-team-name">{fixture.teams.away.name}</span>
        </div>
      </div>
      <div className="fixture-meta">
        <div className="fixture-date">{formattedDate(date)}</div>
        <div className="fixture-time">{formattedTime(date)}</div>
        <div className="fixture-cta">View goals ›</div>
      </div>
    </Link>
  );
}

export default FixtureRow;
