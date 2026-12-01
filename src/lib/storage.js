// Small localStorage helpers. The profile key matches legacy.html ("ee_p").

export const LS = {
  get(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage can be blocked; the app keeps working without it */
    }
  },
};

export const PROFILE_KEY = 'ee_p';

export const DEFAULT_PROFILE = {
  name: '',
  home: 'Chennai',
  start: 'Chennai',
  bud: 2000,
  grp: 2,
  dep: '06:00',
  mil: { bike: 40, car: 15, rent: 30 },
  fuel: 102,
  tr: 'bike',
};

export function loadProfile() {
  return { ...DEFAULT_PROFILE, ...LS.get(PROFILE_KEY, {}) };
}
