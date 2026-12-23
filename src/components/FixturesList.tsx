import {Fixture} from '../lib/api/fixtures';
import {League} from '../lib/api/leagues';
import FixtureRow from './FixtureRow';

interface FixturesListProps {
  fixtures?: Fixture[];
  leagues?: League[];
  maxPerLeague?: number;
  onlyUpcoming?: boolean;
}

function leaguesForFixtures(
  fixtures: Fixture[],
  leagues: League[],
  onlyUpcoming?: boolean
): League[] {
  if (onlyUpcoming) {
    fixtures = fixtures.filter((fixture) => new Date(fixture.date) > new Date());
  }
  const uniqueLeagueIds = new Set(fixtures.map((fixture) => fixture.leagueId));
  return leagues.filter((league) => uniqueLeagueIds.has(league.id));
}

function fixturesForLeague(fixtures: Fixture[], leagueId: number, onlyUpcoming?: boolean) {
  let result = fixtures.filter((fixture) => fixture.leagueId === leagueId);
  if (onlyUpcoming) {
    return result.filter((fixture) => new Date(fixture.date) > new Date());
  }
  return result;
}

function FixturesList({fixtures, leagues, maxPerLeague, onlyUpcoming}: FixturesListProps) {
  if (!fixtures || !leagues) {
    return null;
  }

  const limit = maxPerLeague ? maxPerLeague : undefined;
  const filteredLeagues = leaguesForFixtures(fixtures, leagues, onlyUpcoming);

  return (
    <div className="fixtures-groups">
      {filteredLeagues.map((league) => {
        const leagueFixtures = fixturesForLeague(fixtures, league.id, onlyUpcoming).slice(
          0,
          limit
        );
        return (
          <section key={league.id} className="league-group" data-cy="fixture-group">
            <div className="league-header">
              <div className="league-badge">
                <img src={league.logo} alt={`${league.name} logo`} loading="lazy"></img>
              </div>
              <div>
                <h3 className="league-name">{league.name}</h3>
                <p className="league-meta">
                  {leagueFixtures.length} {leagueFixtures.length === 1 ? 'match' : 'matches'}
                </p>
              </div>
            </div>
            <div className="fixture-list">
              {leagueFixtures.map((fixture) => (
                <FixtureRow key={fixture.id} fixture={fixture} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default FixturesList;
