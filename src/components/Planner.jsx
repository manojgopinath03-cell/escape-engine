// The Smart Escape Planner: the central feature of the homepage.
import { motion } from 'framer-motion';
import {
  Wallet, Clock, Users, MapPin, Fuel, ArrowRight, Sparkles,
  Mountain, Sprout, Waves, TreePine, Heart, Camera, Sunset, Route, Gem, Landmark, Utensils,
  Bike, Car, Bus, Key, Navigation,
} from 'lucide-react';
import { Segmented, Chip, Stepper, Field } from './ui';
import { MOODS, TIME_PRESETS, BUDGET_PRESETS, AREAS } from '../data/options';
import { R, hm, tmin, pm, availH, vehicles, isWeekend } from '../lib/engine';

const MOOD_ICONS = {
  adv: Mountain, peace: Sprout, beach: Waves, nature: TreePine, rom: Heart, friends: Users,
  food: Utensils, photo: Camera, sun: Sunset, road: Route, hidden: Gem, spirit: Landmark,
};

const TRANSPORT_OPTIONS = [
  { value: 'bike', label: 'Bike', icon: Bike },
  { value: 'car', label: 'Car', icon: Car },
  { value: 'bus', label: 'Public', icon: Bus },
  { value: 'rent', label: 'Rental', icon: Key },
  { value: 'cab', label: 'Cab', icon: Navigation },
];

const TIME_OPTIONS = Object.entries(TIME_PRESETS).map(([value, [label]]) => ({ value, label }));
const SCOPE_OPTIONS = [
  { value: 'g', label: 'Whole group' },
  { value: 'p', label: 'Per person' },
];

const MIN_BUD = 300;
const MAX_BUD = 15000;

export default function Planner({ q, setQ, onFind, busy, error }) {
  const set = (patch) => setQ((prev) => ({ ...prev, ...patch }));
  const toggleMood = (m) =>
    setQ((prev) => ({
      ...prev,
      mo: prev.mo.includes(m) ? prev.mo.filter((x) => x !== m) : [...prev.mo, m],
    }));

  const own = q.tr === 'bike' || q.tr === 'car' || q.tr === 'rent';
  const milKey = q.tr === 'rent' ? 'rent' : q.tr;
  const pct = Math.round(((Math.min(Math.max(q.bud, MIN_BUD), MAX_BUD) - MIN_BUD) / (MAX_BUD - MIN_BUD)) * 100);
  const hours = availH(q);
  const veh = vehicles(q);
  const usingHomeBy = q.homeBy && !isWeekend(q);

  return (
    <section className="planner container" id="planner" aria-labelledby="planner-title">
      <motion.div
        className="planner-panel"
        initial={{ opacity: 0, y: 48 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 0.8, 0.24, 1] }}
      >
        <header className="planner-head">
          <span className="eyebrow">The Escape Finder</span>
          <h2 id="planner-title">Tell us what you have. We’ll find the escape.</h2>
        </header>

        <div className="planner-grid">
          {/* Budget */}
          <Field icon={Wallet} label="Budget (₹)" className="f-budget" htmlFor="bud-input">
            <div className="budget-row">
              <label className="money">
                <span aria-hidden="true">₹</span>
                <input
                  id="bud-input"
                  type="number"
                  min="0"
                  step="100"
                  inputMode="numeric"
                  value={q.bud}
                  onChange={(e) => set({ bud: Number(e.target.value) || 0 })}
                />
              </label>
              <div className="presets" role="group" aria-label="Budget presets">
                {BUDGET_PRESETS.map((b) => (
                  <Chip key={b} active={q.bud === b} onClick={() => set({ bud: b })}>
                    {R(b)}
                  </Chip>
                ))}
              </div>
            </div>
            <input
              className="range"
              type="range"
              min={MIN_BUD}
              max={MAX_BUD}
              step="100"
              value={Math.min(Math.max(q.bud, MIN_BUD), MAX_BUD)}
              style={{ '--fill': pct + '%' }}
              onChange={(e) => set({ bud: Number(e.target.value) })}
              aria-label="Budget slider"
            />
            <Segmented id="scope" label="Budget applies to" value={q.scope} options={SCOPE_OPTIONS} onChange={(v) => set({ scope: v })} />
          </Field>

          {/* Start */}
          <Field icon={MapPin} label="Starting from" className="f-from" htmlFor="start-select">
            <select id="start-select" className="input" value={q.start} onChange={(e) => set({ start: e.target.value })}>
              {AREAS.map((a) => (
                <option key={a.name} value={a.name}>{a.name}</option>
              ))}
            </select>
            <p className="hint">Distances adjust to your starting area (estimate).</p>
          </Field>

          {/* Group */}
          <Field icon={Users} label="Group size" className="f-group">
            <Stepper label="group size" value={q.grp} min={1} max={20} onChange={(v) => set({ grp: v })} />
            {veh > 1 && q.tr !== 'bus' && (
              <p className="hint">
                {q.grp} people → we cost {veh} {q.tr === 'bike' ? 'bikes' : 'vehicles'}.
              </p>
            )}
          </Field>

          {/* Time */}
          <Field icon={Clock} label="Time available" className="f-time">
            <Segmented id="time" label="Time available" value={q.tk} options={TIME_OPTIONS} onChange={(v) => set({ tk: v })} />
            {q.tk === 'x' && !usingHomeBy && (
              <label className="inline-input">
                <input
                  type="number"
                  min="1"
                  max="48"
                  className="input input-sm"
                  value={q.tmc}
                  onChange={(e) => set({ tmc: Number(e.target.value) || 0 })}
                  aria-label="Custom hours available"
                />
                <span className="muted">hours</span>
              </label>
            )}
          </Field>

          <Field icon={Clock} label="Leave at · Home by" className="f-leave">
            <div className="time-pair">
              <input type="time" className="input" value={q.dep} onChange={(e) => set({ dep: e.target.value })} aria-label="Leave time" />
              <span className="muted" aria-hidden="true">→</span>
              <input type="time" className="input" value={q.homeBy} onChange={(e) => set({ homeBy: e.target.value })} aria-label="Home by time (optional)" />
              {q.homeBy && (
                <button type="button" className="link-btn" onClick={() => set({ homeBy: '' })}>Clear</button>
              )}
            </div>
            <p className="hint">
              {isWeekend(q)
                ? 'Weekend trips include an overnight stay; home-by is ignored.'
                : usingHomeBy
                  ? `Using your home-by time: ${hm(hours * 60)} available.`
                  : hours > 0
                    ? `About ${hm(hours * 60)} available, home around ${tmin(pm(q.dep) + hours * 60)}. Set a home-by time to override.`
                    : 'Enter your hours.'}
            </p>
          </Field>

          {/* Mood */}
          <Field icon={Sparkles} label="Mood and vibe (pick any)" className="f-vibe">
            <div className="chips" role="group" aria-label="Mood and vibe">
              {Object.entries(MOODS).map(([k, label]) => (
                <Chip key={k} icon={MOOD_ICONS[k]} active={q.mo.includes(k)} onClick={() => toggleMood(k)}>
                  {label}
                </Chip>
              ))}
            </div>
          </Field>

          {/* Transport */}
          <Field icon={Car} label="How are you travelling?" className="f-travel">
            <Segmented id="transport" label="Transport" value={q.tr} options={TRANSPORT_OPTIONS} onChange={(v) => set({ tr: v })} />
          </Field>

          <Field icon={Fuel} label={own ? 'Mileage and fuel' : 'Fares'} className="f-fuel">
            {own ? (
              <>
                <div className="time-pair">
                  <label className="inline-input">
                    <input
                      type="number" min="1" className="input input-sm"
                      value={q.mil[milKey]}
                      onChange={(e) => set({ mil: { ...q.mil, [milKey]: Number(e.target.value) || 0 } })}
                      aria-label="Mileage in kilometres per litre"
                    />
                    <span className="muted">km/l</span>
                  </label>
                  <label className="inline-input">
                    <input
                      type="number" min="1" className="input input-sm"
                      value={q.fuel}
                      onChange={(e) => set({ fuel: Number(e.target.value) || 0 })}
                      aria-label="Fuel price in rupees per litre"
                    />
                    <span className="muted">₹/l</span>
                  </label>
                </div>
                <p className="hint">Fuel cost = round-trip km ÷ mileage × fuel price. Your assumptions, not live prices.</p>
              </>
            ) : (
              <p className="hint">
                {q.tr === 'bus'
                  ? 'Public transport fares are illustrative (about ₹1.4 per km per person).'
                  : 'Cab fares are estimated at about ₹14 per km, round trip.'}
              </p>
            )}
          </Field>
        </div>

        <footer className="planner-foot">
          <p className="hint">
            Distances, times and costs are estimates. Nothing here is live traffic or live pricing.
          </p>
          <div className="planner-cta">
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="button" className="btn btn-primary btn-lg" onClick={onFind} disabled={busy}>
              {busy ? 'Searching…' : 'Find my escape'} <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </footer>
      </motion.div>
    </section>
  );
}
