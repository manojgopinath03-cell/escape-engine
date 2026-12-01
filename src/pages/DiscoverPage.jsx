// Discover = homepage: hero, planner, explore (search, filters, sort, load
// more), browse-by-vibe bento.
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MapPin, Search, X } from 'lucide-react';
import Planner from '../components/Planner';
import DestinationImage from '../components/DestinationImage';
import { Chip, EstTag, Segmented } from '../components/ui';
import { DESTINATIONS } from '../data/destinations';
import { MOODS, TRANSPORT } from '../data/options';
import { R, hm, tmin, availH, budTotal, build, evaluate, initialQuery, validateQuery } from '../lib/engine';
import { loadProfile } from '../lib/storage';
import { api } from '../lib/api';

// Want your own hero photo? Put a file in public/images/ and set it here,
// for example: const HERO_LOCAL = '/images/shore-temple.jpg';
const HERO_LOCAL = '';
const PAGE = 9; // cards per "Load more"

// Bento tiles: `dest` is the destination whose photo is shown on the tile.
const VIBES = [
  { mood: 'beach', title: 'Coastal escapes', dest: 'cov', cls: 't-a' },
  { mood: 'spirit', title: 'Temples & heritage', dest: 'kan', cls: 't-b' },
  { mood: 'nature', title: 'Wild & green', dest: 'pul', cls: 't-c' },
  { mood: 'food', title: 'Food trails', dest: 'pon', cls: 't-d' },
  { mood: 'hidden', title: 'Hidden gems', dest: 'mar', cls: 't-e' },
];

const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'near', label: 'Nearest first' },
  { value: 'cost', label: 'Lowest estimated cost' },
  { value: 'name', label: 'A to Z' },
];
const sorters = {
  match: (a, b) => (b.ok - a.ok) || (b.s - a.s),
  near: (a, b) => a.km - b.km,
  cost: (a, b) => a.c - b.c,
  name: (a, b) => a.d.n.localeCompare(b.d.n),
};

const haystack = (it) =>
  [it.d.n, it.d.cat, it.d.desc, it.d.best, it.d.acts.join(' '), it.d.mo.map((m) => MOODS[m]).join(' ')]
    .join(' ')
    .toLowerCase();

const ease = [0.22, 0.8, 0.24, 1];
const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease },
});

const goPlanner = () => document.getElementById('planner')?.scrollIntoView();

function EscapeCard({ item, query, index, showRank, token }) {
  const d = item.d;
  const b = build({ did: d.id, q: query, dep: query.dep });
  const [saving, setSaving] = useState(false);
const [message, setMessage] = useState('');

const saveEscape = async () => {
  if (!token) {
    window.location.hash = '/profile';
    return;
  }

  setSaving(true);
  setMessage('');

  try {
    await api.saveTrip({
      destination: d.n,
      budget: item.c,
      mood: query.mo.map(m => MOODS[m]).join(', '),
      transport: TRANSPORT[query.tr],
      duration: availH(query)
    }, token);

    setMessage('Escape saved successfully!');
  } catch (err) {
    setMessage(err.message);
  } finally {
    setSaving(false);
  }
};
  return (
    <motion.article
      className="card"
      data-fit={item.ok ? 'yes' : 'no'}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: (index % PAGE) * 0.05, ease }}
    >
      <div className="card-media">
        <DestinationImage wiki={d.wiki} name={d.n} cat={d.cat} local={d.img} want={960} />
        {showRank && (
          <span className="rank" aria-label={`Rank ${index + 1}`}>{String(index + 1).padStart(2, '0')}</span>
        )}
        <span className="pill">
          <MapPin size={13} aria-hidden="true" /> {item.km} km
        </span>
      </div>
      <div className="card-body">
        <span className="eyebrow">{d.cat} · {d.io}</span>
        <h3>{d.n}</h3>
        <p className="card-desc">{d.desc}</p>
        <div className="tags">
          {item.why.map(([label, kind]) => (
            <span key={label} className={`tag ${kind}`}>{label}</span>
          ))}
        </div>
        <p className="reason">{item.reason}</p>
        <dl className="facts">
          <div>
            <dt>One way</dt>
            <dd>{item.km} km · {hm(item.out)}</dd>
          </div>
          <div>
            <dt>Home by</dt>
            <dd>{tmin(b.home)}</dd>
          </div>
          <div>
            <dt>Total <EstTag /></dt>
            <dd>≈ {R(item.c)}<small>{R(item.c / Math.max(1, query.grp))} each</small></dd>
          </div>
        </dl>
        <p className="best">Best: {d.best}</p>
        {d.note && <p className="note">{d.note}</p>}
        <button
  type="button"
  className="btn btn-primary"
  onClick={saveEscape}
  disabled={saving}
  style={{ marginTop: '12px', width: '100%' }}
>
  {saving ? 'Saving...' : 'Save Escape'}
</button>

{message && (
  <p role="status" style={{ marginTop: '8px' }}>
    {message}
  </p>
)}
      </div>
    </motion.article>
  );
}

export default function DiscoverPage({ user, token }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 700], [0, 40]);

  const [q, setQ] = useState(() => initialQuery(loadProfile()));
  const [run, setRun] = useState({ id: 0, loading: false, q: null });
  const [error, setError] = useState('');
  const [heroCredit, setHeroCredit] = useState(null);

  const [view, setView] = useState('all'); // 'all' | 'matches'
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('match');
  const [visible, setVisible] = useState(PAGE);

  const exploreRef = useRef(null);
  const timer = useRef(null);

  // "All" view follows the planner live; "Matches" is a snapshot from Find.
  const allItems = useMemo(() => evaluate(q), [q]);
  const matches = useMemo(() => (run.q ? evaluate(run.q).filter((x) => x.ok) : []), [run.q]);
  const showMatches = view === 'matches' && !!run.q;
  const source = showMatches ? matches : allItems;
  const queryUsed = showMatches ? run.q : q;

  const categories = useMemo(() => {
    const m = new Map();
    source.forEach((it) => m.set(it.d.cat, (m.get(it.d.cat) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [source]);
  const activeCat = cat === 'All' || categories.some(([c]) => c === cat) ? cat : 'All';

  const needle = search.trim().toLowerCase();
  const sorted = useMemo(() => {
    const words = needle ? needle.split(/\s+/) : [];
    return source
      .filter((it) => (activeCat === 'All' || it.d.cat === activeCat) && (!words.length || words.every((w) => haystack(it).includes(w))))
      .sort(sorters[sort]);
  }, [source, activeCat, needle, sort]);

  const shown = sorted.slice(0, visible);
  const filtersOn = needle || activeCat !== 'All';

  useEffect(() => setVisible(PAGE), [needle, activeCat, sort, view, run.id]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (run.loading) exploreRef.current?.scrollIntoView();
  }, [run.loading]);

  const runFind = (query) => {
    const problem = validateQuery(query);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    clearTimeout(timer.current);
    setRun((r) => ({ ...r, loading: true }));
    setView('matches');
    setSearch('');
    setCat('All');
    setSort('match');
    // Short delay so the skeleton is visible; ranking itself is instant.
    timer.current = setTimeout(() => {
      setRun((r) => ({ id: r.id + 1, loading: false, q: query }));
    }, 700);
  };

  const pickVibe = (mood) => {
    const next = { ...q, mo: [mood] };
    setQ(next);
    runFind(next);
  };

  const clearFilters = () => {
    setSearch('');
    setCat('All');
  };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <motion.div className="hero-photo" style={reduce ? undefined : { y: heroY }} aria-hidden="true">
          <DestinationImage
            wiki={['Shore Temple', 'Mahabalipuram']}
            name="Shore Temple, Mahabalipuram"
            want={typeof window !== 'undefined' && window.innerWidth > 1280 ? 1920 : 1280}
            local={HERO_LOCAL}
            eager
            showCredit={false}
            onCredit={setHeroCredit}
            className="dimg-fill"
          />
        </motion.div>
        <div className="hero-scrim" aria-hidden="true" />

        <div className="container hero-inner">
          <motion.div className="hero-tag" {...rise(0.05)}>
            <span className="status-dot" /> Made in Chennai
          </motion.div>
          <motion.h1 {...rise(0.15)}>
            Four hours. ₹2,000.
            <br />
            Somewhere that isn’t <em>here.</em>
          </motion.h1>
          <motion.p className="hero-lede" {...rise(0.3)}>
            Hyperlocal getaways around Chennai, planned around your budget, your time and your mood.
          </motion.p>
          <motion.div className="hero-actions" {...rise(0.42)}>
            <button type="button" className="btn btn-primary btn-lg" onClick={goPlanner}>
              Find my escape <ArrowRight size={19} aria-hidden="true" />
            </button>
            <span className="hero-stats">
              {DESTINATIONS.length} escapes · {Object.keys(MOODS).length} moods · {Object.keys(TRANSPORT).length} ways to travel
            </span>
          </motion.div>
        </div>

        <div className="hero-meta">
          <span><MapPin size={14} aria-hidden="true" /> Shore Temple, Mahabalipuram</span>
          {heroCredit && (
            <a href={heroCredit.url} target="_blank" rel="noopener noreferrer">{heroCredit.text}</a>
          )}
        </div>
      </section>

      {/* ---------- Planner ---------- */}
      <Planner q={q} setQ={setQ} onFind={() => runFind(q)} busy={run.loading} error={error} />

      {/* ---------- Explore ---------- */}
      <section className="explore container" ref={exploreRef} aria-labelledby="explore-title">
        <p className="sr-only" role="status">
          {run.loading ? 'Searching for escapes' : `${sorted.length} ${sorted.length === 1 ? 'escape' : 'escapes'} shown`}
        </p>

        <div className="explore-head">
          <div>
            <span className="eyebrow">{showMatches ? 'Your matches' : 'All escapes'}</span>
            <h2 id="explore-title">
              {run.loading
                ? 'Matching your plan…'
                : showMatches
                  ? `${matches.length} ${matches.length === 1 ? 'escape fits.' : 'escapes fit.'}`
                  : `${DESTINATIONS.length} escapes around Chennai.`}
            </h2>
            <p className="muted">
              {showMatches ? (
                <>
                  For {run.q.grp} {run.q.grp === 1 ? 'person' : 'people'} · {R(budTotal(run.q))} total · {hm(availH(run.q) * 60)} · {TRANSPORT[run.q.tr]}.{' '}
                </>
              ) : (
                <>Estimates follow your plan settings above and update as you change them. Press Find my escape to see only what fits. </>
              )}
              <strong>All distances, times and costs are estimates</strong>, not live traffic or prices.
            </p>
          </div>
          <div className="head-tools">
            {run.q && (
              <Segmented
                id="view"
                label="Which escapes to show"
                value={view}
                options={[
                  { value: 'matches', label: `Matches · ${matches.length}` },
                  { value: 'all', label: `All · ${DESTINATIONS.length}` },
                ]}
                onChange={setView}
              />
            )}
            <button type="button" className="btn btn-ghost" onClick={goPlanner}>Adjust plan</button>
          </div>
        </div>

        <div className="toolbar">
          <label className="search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search places, vibes, activities…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search escapes"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </label>
          <label className="sort">
            <span className="sr-only">Sort by</span>
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="chips cat-chips" role="group" aria-label="Filter by category">
          <Chip active={activeCat === 'All'} onClick={() => setCat('All')}>All · {source.length}</Chip>
          {categories.map(([c, n]) => (
            <Chip key={c} active={activeCat === c} onClick={() => setCat(c)}>{c} · {n}</Chip>
          ))}
        </div>

        {run.loading ? (
          <div className="grid-cards">
            {[0, 1, 2].map((i) => <div className="sk" key={i} />)}
          </div>
        ) : sorted.length > 0 ? (
          <>
            <div className="grid-cards">
              {shown.map((item, i) => (
                <EscapeCard
                  key={`${view}-${run.id}-${item.d.id}`}
                  item={item}
                  query={queryUsed}
                  token={token}
                  index={i}
                  showRank={showMatches && sort === 'match'}
                />
              ))}
            </div>
            <div className="more">
              <p className="muted">
                {shown.length < sorted.length ? `Showing ${shown.length} of ${sorted.length}` : `Showing all ${sorted.length}`}
              </p>
              {shown.length < sorted.length && (
                <button type="button" className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
                  Load more escapes <ArrowRight size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="empty">
            <h3>{filtersOn ? 'No escapes match those filters' : 'Nothing fits that yet'}</h3>
            <p className="muted">
              {filtersOn
                ? 'Try a different search or category.'
                : 'Try a larger budget, more time, fewer vibes or a different way to travel.'}
            </p>
            {filtersOn ? (
              <button type="button" className="btn btn-ghost" onClick={clearFilters}>Clear filters</button>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={goPlanner}>Adjust plan</button>
            )}
          </div>
        )}
      </section>

      {/* ---------- Browse by vibe (bento) ---------- */}
      <section className="vibes container" aria-labelledby="vibes-title">
        <div className="section-head">
          <span className="eyebrow">Browse by vibe</span>
          <h2 id="vibes-title">Start with a feeling.</h2>
          <p className="muted">Tap a tile to run the planner with that vibe, using your settings above.</p>
        </div>
        <div className="bento">
          {VIBES.map((v) => {
            const dest = DESTINATIONS.find((d) => d.id === v.dest);
            const count = DESTINATIONS.filter((d) => d.mo.includes(v.mood)).length;
            return (
              <motion.article
                key={v.mood}
                className={`tile ${v.cls}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, ease }}
              >
                <DestinationImage wiki={dest.wiki} name={dest.n} cat={dest.cat} local={dest.img} want={960} className="dimg-fill" />
                <div className="tile-body">
                  <span className="eyebrow">{count} {count === 1 ? 'escape' : 'escapes'}</span>
                  <h3>{v.title}</h3>
                </div>
                <button
                  type="button"
                  className="tile-hit"
                  onClick={() => pickVibe(v.mood)}
                  aria-label={`Find ${v.title.toLowerCase()} with my plan`}
                />
              </motion.article>
            );
          })}
        </div>
      </section>
    </>
  );
}
