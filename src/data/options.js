// Shared option lists used by the planner and the engine.
// Keys match legacy.html so saved data stays compatible.

export const MOODS = {
  adv: 'Adventure',
  peace: 'Peace & relaxation',
  beach: 'Beach escape',
  nature: 'Nature & greenery',
  rom: 'Romantic getaway',
  friends: 'Friends’ outing',
  food: 'Food exploration',
  photo: 'Photography',
  sun: 'Sunrise or sunset',
  road: 'Road trip',
  hidden: 'Hidden gems',
  spirit: 'Spiritual & cultural',
};

export const TRANSPORT = {
  bike: 'My bike',
  car: 'My car',
  bus: 'Public transport',
  rent: 'Rental vehicle',
  cab: 'Cab or taxi',
};

// Average door-to-door speeds in km/h (estimates, not live traffic).
export const SPEED = { bike: 38, car: 42, bus: 30, rent: 42, cab: 42 };

// People per vehicle (a group larger than this needs more than one).
export const CAPACITY = { bike: 2, car: 4, rent: 4, cab: 4, bus: 1 };

// [label, hours available]
export const TIME_PRESETS = {
  a: ['2–3 hours', 3],
  b: ['Half-day', 6],
  c: ['Full-day', 11],
  d: ['Weekend', 36],
  x: ['Custom', 0],
};

export const BUDGET_PRESETS = [500, 1000, 2000, 5000];

// Starting areas. The first entry is the reference point used for the
// curated distances in destinations.js.
export const AREAS = [
  { name: 'Chennai (city centre)', alias: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Adyar', lat: 13.0067, lng: 80.257 },
  { name: 'T. Nagar', lat: 13.0418, lng: 80.2341 },
  { name: 'Anna Nagar', lat: 13.085, lng: 80.2101 },
  { name: 'Velachery', lat: 12.9815, lng: 80.218 },
  { name: 'Tambaram', lat: 12.9249, lng: 80.1 },
  { name: 'Porur', lat: 13.0382, lng: 80.1565 },
  { name: 'OMR (Sholinganallur)', lat: 12.901, lng: 80.2279 },
  { name: 'Mylapore', lat: 13.0368, lng: 80.2676 },
];
