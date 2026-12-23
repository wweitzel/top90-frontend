import {useEffect, useState} from 'react';

import {BrightnessHigh, MoonStars, QuestionCircle} from 'react-bootstrap-icons';
import {NavLink, Outlet, useMatch} from 'react-router-dom';
import {useLongPress} from '../hooks/useLongPress';
import {useTheme} from '../hooks/useTheme';
import About from './About';
import BackToTop from './BackToTop';
import Login from './Login';
import Modal from './Modal';

declare const bootstrap: any;

function Header() {
  // Child components can attach a reset function to this state via the outlet context
  // so that the header can reset some state that they control.
  const [resetFn, setResetFn] = useState<() => void>();
  const {theme, setTheme} = useTheme();
  const [loginModal, setLoginModal] = useState<any>();

  const handleLongPress = () => {
    loginModal?.toggle();
  };

  const {handlers} = useLongPress({
    onLongPress: handleLongPress,
    duration: 2000,
  });

  useEffect(() => {
    if (!loginModal) {
      let aboutModal = new bootstrap.Modal(document.getElementById('loginModal') as any, {
        keyboard: false,
      });
      setLoginModal(aboutModal);
    }
  }, [loginModal]);

  const fixturesActive = Boolean(useMatch('/fixtures/*'));
  const goalsDrilldownActive = Boolean(useMatch('/goals/:goalId'));
  const homeActive = Boolean(useMatch('/')) || (!fixturesActive && !goalsDrilldownActive);
  const isDark = theme === 'dark';

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="site-header">
          <div className="nav-bar">
            <div
              className="brand"
              onClick={() => (resetFn ? resetFn() : undefined)}
              role="button"
              tabIndex={0}
              aria-label="top90 home"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  resetFn && resetFn();
                }
              }}
              {...handlers}
              style={{WebkitTouchCallout: 'none'}}
            >
              <div className="brand-name">
                <div className="brand-wordmark">
                  top<span>90</span>
                </div>
                <span className="brand-tagline">The beautiful game, on demand</span>
              </div>
            </div>

            <div className="nav-actions">
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className="icon-btn"
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                type="button"
              >
                {isDark ? <BrightnessHigh size={18} /> : <MoonStars size={18} />}
              </button>
              <button
                type="button"
                className="icon-btn"
                data-bs-toggle="modal"
                data-bs-target="#aboutModal"
                aria-label="About top90"
                title="About top90"
              >
                <QuestionCircle size={18} />
              </button>
            </div>
          </div>

          {!goalsDrilldownActive && (
            <nav className="page-nav" aria-label="Primary">
              <NavLink
                to="/"
                end
                className={({isActive}) => `nav-pill ${isActive ? 'active' : ''}`}
                aria-current={homeActive ? 'page' : undefined}
              >
                <span>Goals</span>
              </NavLink>
              <NavLink
                to="/fixtures"
                className={({isActive}) => `nav-pill ${isActive ? 'active' : ''}`}
                aria-current={fixturesActive ? 'page' : undefined}
              >
                <span>Fixtures</span>
              </NavLink>
            </nav>
          )}
        </header>

        <main className="page-content">
          <Outlet context={[resetFn, setResetFn]} />
        </main>
      </div>

      <BackToTop />

      <Modal id="aboutModal" title="About top90">
        <About />
      </Modal>
      <Modal id="loginModal" title="Admin Login">
        <Login />
      </Modal>
    </div>
  );
}

export default Header;
