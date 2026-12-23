import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import FixtureRow from '../components/FixtureRow';
import Video from '../components/Video';
import {getFixture, GetFixtureResponse} from '../lib/api/fixtures';
import {getGoals, GetGoalsResponse} from '../lib/api/goals';

function Fixture() {
  const {fixtureId} = useParams();

  const [getFixtureResponse, setGetFixtureResponse] = useState<GetFixtureResponse>();
  const [getGoalsResponse, setGetGoalsResponse] = useState<GetGoalsResponse>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (fixtureId) {
      Promise.all([
        getFixture(fixtureId),
        getGoals({skip: 0, limit: 20}, {fixtureId: Number(fixtureId)}),
      ]).then(([fixtureData, goalsData]) => {
        setGetFixtureResponse(fixtureData);
        setGetGoalsResponse(goalsData);
        setLoading(false);
      });
    }
  }, [fixtureId]);

  const goals = getGoalsResponse?.goals || [];

  if (!loading && !getFixtureResponse?.fixture) {
    return (
      <div className="empty-state" style={{marginTop: '32px'}}>
        <div className="empty-state-icon" aria-hidden="true">
          ?
        </div>
        <h3>Fixture not found</h3>
        <p>We couldn’t find this fixture. It may have been moved or removed.</p>
        <Link to="/fixtures" className="btn btn-accent btn-sm mt-3">
          Back to fixtures
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{paddingTop: '18px'}}>
        <Link to="/fixtures" className="back-link">
          <span aria-hidden="true">←</span> Back to fixtures
        </Link>
      </div>

      <section className="page-hero compact" style={{paddingTop: '10px'}}>
        <p className="eyebrow">Fixture</p>
        <h1
          className="hero-title"
          style={{fontSize: 'clamp(1.7rem, 4vw, 2.6rem)', marginBottom: '6px'}}
        >
          Match goals
        </h1>
        <p className="hero-subtitle">Every goal from this match, all in one place.</p>
      </section>

      {loading && (
        <div aria-busy="true" aria-label="Loading fixture">
          <div
            className="loading-skeleton"
            style={{height: '96px', borderRadius: '16px', margin: '16px 0 24px'}}
          ></div>
          <div className="goals-grid">
            {[0, 1].map((i) => (
              <div className="skeleton-card" key={i}>
                <div className="loading-skeleton skeleton-media"></div>
                <div className="skeleton-body">
                  <div className="loading-skeleton skeleton-line" style={{width: '90%'}}></div>
                  <div className="loading-skeleton skeleton-line"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && getFixtureResponse?.fixture && (
        <>
          <div className="fixture-detail-card">
            <FixtureRow fixture={getFixtureResponse.fixture} />
          </div>

          <div className="section-heading">
            <div>
              <h2>Goals from this match</h2>
              <p>
                {goals.length > 0
                  ? `${goals.length} ${goals.length === 1 ? 'goal' : 'goals'} found`
                  : 'No goals yet for this fixture.'}
              </p>
            </div>
          </div>

          {goals.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon" aria-hidden="true">
                ◎
              </div>
              <h3>No goals yet</h3>
              <p>Goals for this fixture will appear here once they’re available.</p>
            </div>
          )}

          {goals.length > 0 && (
            <div className="goals-grid">
              {goals.map((goal) => (
                <div key={goal.id}>
                  <Video goal={goal}></Video>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="d-flex justify-content-center mt-5 mb-4">
        <Link to="/" className="btn btn-ghost">
          ← Back to all goals
        </Link>
      </div>
    </div>
  );
}

export default Fixture;
