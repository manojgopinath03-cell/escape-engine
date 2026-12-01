
import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Heart, Camera, BookOpen } from 'lucide-react';
import FloatingNav from './components/FloatingNav';
import DiscoverPage from './pages/DiscoverPage';
import AuthPage from './pages/AuthPage';
import MyEscapesPage from './pages/MyEscapesPage';
import SnapPage from './pages/SnapPage';
import MemoriesPage from './pages/MemoriesPage';

const ROUTES = ['discover', 'escapes', 'snap', 'memories', 'profile'];

const TITLES = {
  discover: 'Escape Engine · Chennai getaways',
  escapes: 'My Escapes · Escape Engine',
  snap: 'Snap · Escape Engine',
  memories: 'Memories · Escape Engine',
  profile: 'Profile · Escape Engine',
};

function readRoute() {
  const r = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES.includes(r) ? r : 'discover';
}

function ComingSoon({ icon: Icon, title, text, batch }) {
  return (
    <section className="stub">
      <div className="stub-inner">
        <Icon size={44} aria-hidden="true" />
        <span className="eyebrow">Not built yet · {batch}</span>
        <h1>{title}</h1>
        <p className="muted">{text}</p>
        <a className="btn btn-ghost" href="#/discover">
          Back to Discover
        </a>
      </div>
    </section>
  );
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [user, setUser] = useState(() => {
  try {
    return JSON.parse(sessionStorage.getItem('escape_user'));
  } catch {
    return null;
  }
});

const [token, setToken] = useState(() =>
  sessionStorage.getItem('escape_token')
);

  const mainRef = useRef(null);

const handleLogin = (userData, authToken) => {
  setUser(userData);
  setToken(authToken);

  sessionStorage.setItem('escape_user', JSON.stringify(userData));
  sessionStorage.setItem('escape_token', authToken);
};

const handleLogout = () => {
  setUser(null);
  setToken(null);

  sessionStorage.removeItem('escape_user');
  sessionStorage.removeItem('escape_token');

  window.location.hash = '/profile';
};

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const onHash = () => setRoute(readRoute());

    window.addEventListener('hashchange', onHash);

    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = TITLES[route];

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [route]);

  const skip = (e) => {
    e.preventDefault();
    mainRef.current?.focus();
    mainRef.current?.scrollIntoView();
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main" onClick={skip}>
        Skip to content
      </a>

      <FloatingNav route={route} />

      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        style={{ outline: 'none' }}
      >
        <div hidden={route !== 'discover'}>
          <DiscoverPage user={user} token={token} />
        </div>

        {route === 'escapes' && (
  <MyEscapesPage token={token} />
)}

{route === 'snap' && (
    <SnapPage user={user} />
)}

{route === 'memories' && (
   <MemoriesPage user={user} />
)}

        {route === 'profile' && (
          <AuthPage
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
          />
        )}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <div className="brand">
              escape<span className="accent">.</span>engine
            </div>

            <p>Built for the curious. Made for Chennai.</p>

            <p>
              Distances, times and costs are estimates.
              Photos come from Wikipedia and Wikimedia Commons;
              each image shows its credit.
            </p>
          </div>

          <div className="footer-links">
            <a href="#/discover">Discover</a>
            <a href="#/escapes">My Escapes</a>
            <a href="#/memories">Memories</a>
            <a href="#/profile">Profile</a>
          </div>
        </div>

        <div className="container">
          <small>© 2026 Escape Engine</small>
        </div>
      </footer>
    </MotionConfig>
  );
}
