import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import Video from '../components/Video';
import '../index.css';
import {getGoal, GetGoalResponse} from '../lib/api/goals';

function Goal() {
  const {goalId} = useParams();

  const [getGoalResponse, setGetGoalResponse] = useState<GetGoalResponse>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (goalId) {
      getGoal(goalId).then((data) => {
        setGetGoalResponse(data);
        setLoading(false);
      });
    }
  }, [goalId]);

  return (
    <div>
      <div style={{paddingTop: '18px'}}>
        <Link to="/" className="back-link">
          <span aria-hidden="true">←</span> Back to goals
        </Link>
      </div>

      <section className="page-hero compact" style={{paddingTop: '10px'}}>
        <p className="eyebrow">Goal</p>
        <h1
          className="hero-title"
          style={{fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', marginBottom: '6px'}}
        >
          The moment
        </h1>
        <p className="hero-subtitle">Watch the clip and jump to the full fixture.</p>
      </section>

      <div style={{maxWidth: '860px', margin: '18px auto 0'}}>
        {loading && (
          <div className="skeleton-card" aria-busy="true">
            <div className="loading-skeleton skeleton-media"></div>
            <div className="skeleton-body">
              <div className="loading-skeleton skeleton-line" style={{width: '80%'}}></div>
              <div className="loading-skeleton skeleton-line" style={{width: '55%'}}></div>
            </div>
          </div>
        )}
        {!loading && getGoalResponse?.goal && <Video goal={getGoalResponse.goal}></Video>}
        {!loading && !getGoalResponse?.goal && (
          <div className="empty-state">
            <div className="empty-state-icon" aria-hidden="true">
              ?
            </div>
            <h3>Goal not found</h3>
            <p>This goal may no longer be available.</p>
          </div>
        )}
      </div>

      <div className="d-flex justify-content-center mt-5 mb-4">
        <Link to="/" className="btn btn-ghost">
          ← Back to all goals
        </Link>
      </div>
    </div>
  );
}

export default Goal;
