// Floating glass navigation (desktop) and glass tab bar (mobile).
// Uses hash links (#/escapes), so the Back button and refresh work.
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Heart, Camera, BookOpen, User, ArrowUpRight } from 'lucide-react';

const ITEMS = [
  { route: 'discover', label: 'Discover', icon: Compass },
  { route: 'escapes', label: 'My Escapes', icon: Heart },
  { route: 'snap', label: 'Snap', icon: Camera },
  { route: 'memories', label: 'Memories', icon: BookOpen },
  { route: 'profile', label: 'Profile', icon: User },
];

export default function FloatingNav({ route }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goPlanner = () => {
    if (route === 'discover') document.getElementById('planner')?.scrollIntoView();
  };

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="brand" href="#/discover" aria-label="Escape Engine, go to Discover">
          <span className="brand-mark">
            <Compass size={18} aria-hidden="true" />
          </span>
          <span className="brand-name">
            escape<span className="accent">.</span>engine
          </span>
        </a>

        <nav className="nav-links" aria-label="Main">
          {ITEMS.map(({ route: r, label }) => {
            const active = route === r;
            return (
              <a key={r} href={`#/${r}`} className="nav-link" aria-current={active ? 'page' : undefined}>
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                  />
                )}
                {label}
              </a>
            );
          })}
        </nav>

        <a className="btn btn-primary btn-sm nav-cta" href="#/discover" onClick={goPlanner}>
          Plan an escape <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </header>

      <nav className="tabbar" aria-label="Main (mobile)">
        {ITEMS.map(({ route: r, label, icon: Icon }) => (
          <a
            key={r}
            href={`#/${r}`}
            className={`tab ${r === 'snap' ? 'tab-snap' : ''}`}
            aria-current={route === r ? 'page' : undefined}
          >
            <span className="tab-ico">
              <Icon size={r === 'snap' ? 22 : 20} aria-hidden="true" />
            </span>
            <span className="tab-label">{label.replace('My ', '')}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
