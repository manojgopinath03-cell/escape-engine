// Real destination photos from Wikipedia / Wikimedia Commons.
// - No API key. We never invent image URLs: we ask Wikipedia for each
//   article's lead image and get a real, verifiable URL back.
// - Several article titles can be tried in order (loadFirstPhoto).
// - Maps, logos and tiny or extreme-shaped images are rejected, so the
//   caller shows a designed fallback cover instead of a bad picture.
// - Results are cached in localStorage (photos 7 days, credits 30 days).

const SUMMARY = 'https://en.wikipedia.org/api/rest_v1/page/summary/';
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
const STEPS = [250, 330, 500, 960, 1280, 1920]; // thumbnail widths Wikimedia allows
const DAY = 24 * 60 * 60 * 1000;
const PHOTO_KEY = 'ee_img_v2';
const CREDIT_KEY = 'ee_credit_v1';

const photoMemo = new Map();
const creditMemo = new Map();

function readCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}
function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

async function fetchSummary(title) {
  const res = await fetch(SUMMARY + encodeURIComponent(title.replace(/ /g, '_')));
  if (res.status === 404) return null; // no such article: cacheable "no photo"
  if (!res.ok) throw new Error('Wikipedia ' + res.status); // temporary: not cached
  const j = await res.json();
  const orig = j.originalimage?.source || '';
  const thumb = j.thumbnail?.source || '';
  if (!orig && !thumb) return null;
  if (/\.svg(\.png)?$/i.test(orig || thumb)) return null; // maps and logos
  const w = j.originalimage?.width || 0;
  const h = j.originalimage?.height || 0;
  if (w && w < 640) return null; // too small to look good
  if (w && h && (w / h > 3.2 || w / h < 0.5)) return null; // extreme panoramas or tall strips
  return {
    thumb,
    orig,
    w,
    page: j.content_urls?.desktop?.page || 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')),
  };
}

// Resolves to { thumb, orig, w, page } or null. Never rejects.
export function loadPhoto(title) {
  if (!title) return Promise.resolve(null);
  if (photoMemo.has(title)) return photoMemo.get(title);

  const hit = readCache(PHOTO_KEY)[title];
  const source =
    hit && Date.now() - hit.t < 7 * DAY
      ? Promise.resolve(hit.v)
      : fetchSummary(title).then((v) => {
          const cache = readCache(PHOTO_KEY);
          cache[title] = { t: Date.now(), v };
          writeCache(PHOTO_KEY, cache);
          return v;
        });

  const p = source.catch(() => {
    photoMemo.delete(title); // allow a retry next time
    return null;
  });
  photoMemo.set(title, p);
  return p;
}

// Tries each title in order and returns the first usable photo, or null.
export async function loadFirstPhoto(titles) {
  const list = Array.isArray(titles) ? titles : [titles];
  for (const t of list) {
    const photo = await loadPhoto(t);
    if (photo) return photo;
  }
  return null;
}

// Picks a URL of roughly the width you want.
export function photoUrl(photo, want) {
  if (photo.orig && photo.w && photo.w <= want) return photo.orig;
  const size = [...STEPS].reverse().find((s) => s <= want);
  if (photo.thumb && size) {
    return photo.thumb.replace(/\/(\d+)px-([^/]+)$/, `/${size}px-$2`);
  }
  return photo.thumb || photo.orig;
}

function fileNameOf(photo) {
  const src = photo.orig || photo.thumb;
  if (!src) return '';
  try {
    const parts = new URL(src).pathname.split('/');
    const name = src === photo.orig ? parts[parts.length - 1] : parts[parts.length - 2];
    return decodeURIComponent(name);
  } catch {
    return '';
  }
}

function plainText(html) {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

async function fetchCredit(file, fallbackUrl) {
  const url =
    `${COMMONS}?action=query&titles=${encodeURIComponent('File:' + file)}` +
    `&prop=imageinfo&iiprop=extmetadata%7Curl&format=json&origin=*`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Commons ' + res.status);
  const j = await res.json();
  const page = Object.values(j.query?.pages || {})[0];
  const info = page?.imageinfo?.[0];
  if (!info) throw new Error('No image info');
  const meta = info.extmetadata || {};
  let artist = plainText(meta.Artist?.value);
  if (artist.length > 42) artist = artist.slice(0, 40) + '…';
  const license = plainText(meta.LicenseShortName?.value);
  const bits = [artist, license].filter(Boolean);
  return {
    text: 'Photo: ' + (bits.length ? bits.join(' · ') : 'Wikimedia Commons'),
    url: info.descriptionurl || fallbackUrl,
  };
}

// Resolves to { text, url } with the photographer and licence when available.
export function loadCredit(photo) {
  const generic = { text: 'Photo: Wikipedia', url: photo.page };
  const file = fileNameOf(photo);
  const src = photo.orig || photo.thumb || '';
  if (!file || !src.includes('/wikipedia/commons/')) return Promise.resolve(generic);
  if (creditMemo.has(file)) return creditMemo.get(file);

  const hit = readCache(CREDIT_KEY)[file];
  const source =
    hit && Date.now() - hit.t < 30 * DAY
      ? Promise.resolve(hit.v)
      : fetchCredit(file, photo.page).then((v) => {
          const cache = readCache(CREDIT_KEY);
          cache[file] = { t: Date.now(), v };
          writeCache(CREDIT_KEY, cache);
          return v;
        });

  const p = source.catch(() => generic);
  creditMemo.set(file, p);
  return p;
}
