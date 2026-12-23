import Cookies from 'js-cookie';
import {useEffect, useState} from 'react';
import {login, logout} from '../lib/api/auth';

function Login() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setLoggedIn(!!Cookies.get('top90-logged-in'));
  }, []);

  function onLogin() {
    login(username, password)
      .then(() => {
        setLoggedIn(true);
      })
      .catch((error) => {
        const message = error?.response?.data?.message;
        alert(message || error);
      });
  }

  function onLogout() {
    logout()
      .then(() => {
        setLoggedIn(false);
      })
      .catch((error) => {
        const message = error?.response?.data?.message;
        alert(message || error);
      });
  }

  return (
    <div>
      {!loggedIn && (
        <div className="d-grid gap-2">
          <div>
            <label className="form-label">Username</label>
            <input
              className="form-control"
              placeholder={'Username'}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder={'Password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <div className="d-grid mt-2">
            <button onClick={() => onLogin()} className="btn btn-accent">
              Sign in
            </button>
          </div>
        </div>
      )}
      {loggedIn && (
        <div>
          <p style={{color: 'var(--t90-text-muted)'}}>You are signed in.</p>
          <div className="d-grid">
            <button onClick={() => onLogout()} className="btn btn-outline-danger">
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;
