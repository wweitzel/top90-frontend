import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';

const FIELD_W = 360;
const FIELD_H = 520;
const GOAL_W = 150;
const GOAL_Y = 34;
const KEEPER_W = 72;
const KEEPER_H = 16;
const BALL_R = 13;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function ErrorPage() {
  const [aimX, setAimX] = useState(FIELD_W / 2);
  const [power, setPower] = useState(70);
  const [ball, setBall] = useState({x: FIELD_W / 2, y: FIELD_H - 70, vx: 0, vy: 0});
  const [moving, setMoving] = useState(false);
  const [keeperX, setKeeperX] = useState(FIELD_W / 2);
  const [score, setScore] = useState(0);
  const [saves, setSaves] = useState(0);
  const [message, setMessage] = useState('Aim, pick power, and take a shot!');

  const ballRef = useRef(ball);
  const movingRef = useRef(moving);
  const keeperRef = useRef(keeperX);
  const keeperDir = useRef(1);

  useEffect(() => {
    ballRef.current = ball;
  }, [ball]);
  useEffect(() => {
    movingRef.current = moving;
  }, [moving]);
  useEffect(() => {
    keeperRef.current = keeperX;
  }, [keeperX]);

  function resetBall(msg?: string) {
    setMoving(false);
    setBall({x: FIELD_W / 2, y: FIELD_H - 70, vx: 0, vy: 0});
    if (msg) setMessage(msg);
  }

  function shoot() {
    if (movingRef.current) return;
    const startX = FIELD_W / 2;
    const startY = FIELD_H - 70;
    const targetX = clamp(aimX, 40, FIELD_W - 40);
    const targetY = GOAL_Y + 8;
    const dx = targetX - startX;
    const dy = targetY - startY;
    const len = Math.hypot(dx, dy) || 1;
    const speed = 5 + power / 12;
    setBall({x: startX, y: startY, vx: (dx / len) * speed, vy: (dy / len) * speed});
    setMoving(true);
    setMessage('Shot!');
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      const kx = keeperRef.current;
      let nextDir = keeperDir.current;
      const minX = FIELD_W / 2 - GOAL_W / 2 + KEEPER_W / 2 + 6;
      const maxX = FIELD_W / 2 + GOAL_W / 2 - KEEPER_W / 2 - 6;
      let nextK = kx + nextDir * 3.2;
      if (nextK <= minX || nextK >= maxX) {
        nextDir = -nextDir;
        nextK = clamp(nextK, minX, maxX);
      }
      keeperDir.current = nextDir;
      keeperRef.current = nextK;
      setKeeperX(nextK);

      if (!movingRef.current) return;
      const b = ballRef.current;
      const next = {x: b.x + b.vx, y: b.y + b.vy, vx: b.vx, vy: b.vy};

      if (next.x - BALL_R <= 14 || next.x + BALL_R >= FIELD_W - 14) {
        next.vx = -next.vx;
        next.x = clamp(next.x, 14 + BALL_R, FIELD_W - 14 - BALL_R);
      }
      if (next.y - BALL_R <= 14) {
        next.vy = -next.vy;
        next.y = 14 + BALL_R;
      }

      const goalLeft = FIELD_W / 2 - GOAL_W / 2;
      const goalRight = FIELD_W / 2 + GOAL_W / 2;
      const keeperLeft = nextK - KEEPER_W / 2;
      const keeperRight = nextK + KEEPER_W / 2;
      const inGoalMouth = next.x > goalLeft + BALL_R && next.x < goalRight - BALL_R;
      const hitKeeper =
        next.y - BALL_R <= GOAL_Y + KEEPER_H &&
        next.y + BALL_R >= GOAL_Y &&
        next.x + BALL_R >= keeperLeft &&
        next.x - BALL_R <= keeperRight;

      if (hitKeeper) {
        setSaves((s) => s + 1);
        resetBall('Saved by the keeper! Try again.');
        return;
      }
      if (inGoalMouth && next.y - BALL_R <= GOAL_Y) {
        setScore((s) => s + 1);
        resetBall('GOAL! Nice shot.');
        return;
      }
      if (next.y > FIELD_H + BALL_R || next.x < -30 || next.x > FIELD_W + 30) {
        resetBall('Wide! Try again.');
        return;
      }

      ballRef.current = next;
      setBall(next);
    }, 20);

    return (
    <div className="app-shell">
      <div className="app-container" style={{maxWidth: '760px', paddingTop: '28px'}}>
        <Link to="/" className="back-link">
          <span aria-hidden="true">←</span> Back to top90
        </Link>
        <div className="d-flex flex-column align-items-center" style={{paddingTop: '10px'}}>
          <p className="eyebrow">404</p>
          <h1 className="hero-title" style={{textAlign: 'center', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)'}}>
            Offside. <span className="highlight">This page doesn’t exist.</span>
          </h1>
          <p className="hero-subtitle" style={{textAlign: 'center', marginBottom: '18px'}}>
            The page you’re looking for wandered out of position. Take a shot while you’re here.
          </p>
          <div className="mb-2 fw-semibold" style={{color: 'var(--t90-text)'}}>{message}</div>
          <div className="mb-3" style={{color: 'var(--t90-text-muted)'}}>
            <span className="me-3">
              Goals: <strong style={{color: 'var(--t90-text)'}}>{score}</strong>
            </span>
            <span>
              Saves: <strong style={{color: 'var(--t90-text)'}}>{saves}</strong>
            </span>
          </div>

          <svg
            width={FIELD_W}
            height={FIELD_H}
            viewBox={`0 0 ${FIELD_W} ${FIELD_H}`}
            style={{
              maxWidth: '100%',
              height: 'auto',
              borderRadius: '16px',
              border: '2px solid #2f7a4a',
              background: '#2f8f46',
              touchAction: 'none',
              boxShadow: 'var(--t90-shadow)',
            }}
            onPointerDown={(e) => {
              if (moving) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * FIELD_W;
              setAimX(clamp(x, 30, FIELD_W - 30));
            }}
          >
            <rect
              x="10"
              y="10"
              width={FIELD_W - 20}
              height={FIELD_H - 20}
              fill="none"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
            <line
              x1="10"
              y1={FIELD_H / 2}
              x2={FIELD_W - 10}
              y2={FIELD_H / 2}
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
            <circle
              cx={FIELD_W / 2}
              cy={FIELD_H / 2}
              r="52"
              fill="none"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
            <rect
              x={goalLeft - 10}
              y={10}
              width={GOAL_W + 20}
              height={GOAL_Y}
              fill="none"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="2"
            />
            <rect
              x={goalLeft}
              y={GOAL_Y - 2}
              width={GOAL_W}
              height="6"
              fill="rgba(255,255,255,0.25)"
            />
            <rect
              x={keeperX - KEEPER_W / 2}
              y={GOAL_Y}
              width={KEEPER_W}
              height={KEEPER_H}
              rx="4"
              fill="#1f2937"
            />
            <circle cx={keeperX} cy={GOAL_Y - 8} r="7" fill="#f2c9a0" />
            {!moving && (
              <line
                x1={FIELD_W / 2}
                y1={FIELD_H - 70}
                x2={aimX}
                y2={GOAL_Y + 26}
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="3"
                strokeDasharray="8 6"
              />
            )}
            <circle cx={ball.x} cy={ball.y} r={BALL_R} fill="#f8fafc" stroke="#d1d5db" />
            <circle cx={ball.x - 4} cy={ball.y - 3} r="3" fill="#e5e7eb" />
          </svg>

          <div className="d-flex align-items-center gap-3 mt-3" style={{width: 'min(360px, 100%)'}}>
            <label className="form-label mb-0" style={{minWidth: '48px'}}>Aim</label>
            <input
              type="range"
              className="form-range"
              min={30}
              max={FIELD_W - 30}
              value={aimX}
              onChange={(e) => setAimX(Number(e.target.value))}
              disabled={moving}
            />
          </div>
          <div className="d-flex align-items-center gap-3 mt-1" style={{width: 'min(360px, 100%)'}}>
            <label className="form-label mb-0" style={{minWidth: '48px'}}>Power</label>
            <input
              type="range"
              className="form-range"
              min={35}
              max={100}
              value={power}
              onChange={(e) => setPower(Number(e.target.value))}
              disabled={moving}
            />
          </div>
          <button className="btn btn-accent mt-3 px-4" onClick={shoot} disabled={moving}>
            Shoot
          </button>
=======
    <div className="container mt-4">
      <div className="d-flex flex-column align-items-center">
        <p className="text-muted mb-2">404 - this page is offside. Take a shot instead.</p>
        <div className="mb-2 fw-semibold">{message}</div>
        <div className="mb-3">
          <span className="me-3">
            Goals: <strong>{score}</strong>
          </span>
          <span>
            Saves: <strong>{saves}</strong>
          </span>
        </div>

        <svg
          width={FIELD_W}
          height={FIELD_H}
          viewBox={`0 0 ${FIELD_W} ${FIELD_H}`}
          style={{
            maxWidth: '100%',
            height: 'auto',
            borderRadius: '12px',
            border: '2px solid #2e7d32',
            background: '#2f8f46',
            touchAction: 'none',
          }}
          onPointerDown={(e) => {
            if (moving) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * FIELD_W;
            setAimX(clamp(x, 30, FIELD_W - 30));
          }}
        >
          <rect
            x="10"
            y="10"
            width={FIELD_W - 20}
            height={FIELD_H - 20}
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="2"
          />
          <line
            x1="10"
            y1={FIELD_H / 2}
            x2={FIELD_W - 10}
            y2={FIELD_H / 2}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="2"
          />
          <circle
            cx={FIELD_W / 2}
            cy={FIELD_H / 2}
            r="52"
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="2"
          />
          <rect
            x={goalLeft - 10}
            y={10}
            width={GOAL_W + 20}
            height={GOAL_Y}
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="2"
          />
          <rect
            x={goalLeft}
            y={GOAL_Y - 2}
            width={GOAL_W}
            height="6"
            fill="rgba(255,255,255,0.25)"
          />
          <rect
            x={keeperX - KEEPER_W / 2}
            y={GOAL_Y}
            width={KEEPER_W}
            height={KEEPER_H}
            rx="4"
            fill="#1f2937"
          />
          <circle cx={keeperX} cy={GOAL_Y - 8} r="7" fill="#f2c9a0" />
          {!moving && (
            <line
              x1={FIELD_W / 2}
              y1={FIELD_H - 70}
              x2={aimX}
              y2={GOAL_Y + 26}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="3"
              strokeDasharray="8 6"
            />
          )}
          <circle
            cx={ball.x}
            cy={ball.y}
            r={BALL_R}
            fill="#f8f9fa"
            stroke="#d1d5db"
            strokeWidth="2"
          />
          <circle cx={ball.x - 4} cy={ball.y - 2} r="3" fill="#e5e7eb" />
        </svg>

        <div className="w-100 mt-3" style={{maxWidth: FIELD_W}}>
          <label className="form-label mb-1">Aim</label>
          <input
            type="range"
            className="form-range"
            min={30}
            max={FIELD_W - 30}
            value={aimX}
            onChange={(e) => setAimX(Number(e.target.value))}
            disabled={moving}
          />
          <label className="form-label mb-1 mt-2">Power</label>
          <input
            type="range"
            className="form-range"
            min={30}
            max={100}
            value={power}
            onChange={(e) => setPower(Number(e.target.value))}
            disabled={moving}
          />
          <div className="d-flex gap-2 mt-2">
            <button className="btn btn-primary" onClick={shoot} disabled={moving}>
              Shoot
            </button>
            <button
              className="btn btn-outline-secondary"
              onClick={() => resetBall('Ball reset.')}
              disabled={!moving}
            >
              Reset ball
            </button>
            <button
              className="btn btn-outline-secondary"
              onClick={() => {
                setScore(0);
                setSaves(0);
                resetBall('Score reset. Take a shot!');
              }}
            >
              Reset score
            </button>
          </div>
        </div>

        <div className="mt-3">
          <Link to="/">Back to home</Link>
>>>>>>> origin/master
        </div>
      </div>
    </div>
  );
}

export default ErrorPage;
