function About() {
  return (
    <div className="d-grid gap-3">
      <div>
        <div className="form-label mb-1">What is top90?</div>
        <p className="mb-0" style={{color: 'var(--t90-text-muted)'}}>
          top90 is a real-time feed and searchable index of soccer goals from around the world.
          Catch up fast, or dig into the moments you missed.
        </p>
      </div>

      <div>
        <div className="form-label mb-2">Leagues covered</div>
        <ul className="mb-0" style={{color: 'var(--t90-text-muted)', paddingLeft: '1.1rem'}}>
          <li>Premier League</li>
          <li>Champions League</li>
          <li>Europa League</li>
          <li>FA Cup</li>
          <li>World Cup</li>
          <li>League Cup</li>
        </ul>
      </div>

      <div>
        <div className="form-label mb-1">Want to contribute?</div>
        <a href="https://github.com/wweitzel/top90-backend/issues" target="_blank" rel="noreferrer">
          github.com/wweitzel/top90-backend/issues
        </a>
      </div>
    </div>
  );
}

export default About;
