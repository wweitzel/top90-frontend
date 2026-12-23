import {useEffect, useState} from 'react';
import FixturesList from '../components/FixturesList';
import {getFixtures, GetFixturesResponse} from '../lib/api/fixtures';
import {getLeagues, GetLeaguesResponse} from '../lib/api/leagues';

function Fixtures() {
  const [getFixturesResponse, setGetFixturesResponse] = useState<GetFixturesResponse>();
  const [getLeaguesResponse, setGetLeaguesResponse] = useState<GetLeaguesResponse>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getFixtures({todayOnly: true}), getLeagues()]).then(
      ([fixturesData, leaguesData]) => {
        setGetFixturesResponse(fixturesData);
        setGetLeaguesResponse(leaguesData);
        setLoading(false);
      }
    );
  }, []);

  const count = getFixturesResponse?.fixtures?.length ?? 0;

  return (
    <div id="fixtures" className="fixtures-page" role="tabpanel" aria-labelledby="fixtures-tab">
      <section className="page-hero compact">
        <p className="eyebrow">Matchday</p>
        <h1 className="hero-title" style={{fontSize: 'clamp(1.8rem, 4vw, 2.8rem)'}}>
          Today’s fixtures
        </h1>
        <p className="hero-subtitle">
          See what’s on today across top competitions and jump into the match to catch the goals.
        </p>
      </section>

      <div className="feed-header" style={{marginTop: '18px'}}>
        <div>
          <h2 className="feed-title">On the schedule</h2>
          <p className="feed-subtitle">Kickoff times shown in your local time.</p>
        </div>
        {!loading && (
          <div className="feed-meta">
            {count} {count === 1 ? 'fixture' : 'fixtures'}
          </div>
        )}
      </div>

      {loading && (
        <div aria-busy="true" aria-label="Loading fixtures">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="loading-skeleton"
              style={{height: '84px', marginBottom: '10px', borderRadius: '10px'}}
            ></div>
          ))}
        </div>
      )}

      {!loading && count === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">
            ◷
          </div>
          <h3>No fixtures today</h3>
          <p>There are no matches scheduled right now. Check back soon for the next matchday.</p>
        </div>
      )}

      {!loading && count > 0 && (
        <FixturesList
          fixtures={getFixturesResponse?.fixtures}
          leagues={getLeaguesResponse?.leagues}
        ></FixturesList>
      )}
    </div>
  );
}

export default Fixtures;
