// Shows a real photo with: your own local image first (optional), then
// Wikipedia/Commons (several titles tried), a loading shimmer, a designed
// fallback cover (unique warm tint per place) and a visible photo credit.
import { useEffect, useState } from 'react';
import { loadFirstPhoto, photoUrl, loadCredit } from '../lib/images';

const canLoad = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });

// Stable warm hue (6 to 31) from the place name, for the fallback cover.
const hueOf = (s = '') => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return 6 + (h % 26);
};

export default function DestinationImage({
  wiki,
  name,
  cat = '',
  want = 960,
  local = '',
  eager = false,
  showCredit = true,
  onCredit,
  className = '',
}) {
  const [status, setStatus] = useState('loading'); // loading | ready | fallback
  const [src, setSrc] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [credit, setCredit] = useState(null);

  const titleKey = [].concat(wiki || []).join('|');

  useEffect(() => {
    let alive = true;
    setStatus('loading');
    setSrc('');
    setLoaded(false);
    setCredit(null);

    (async () => {
      if (local && (await canLoad(local))) {
        if (alive) {
          setSrc(local);
          setStatus('ready');
        }
        return;
      }
      const photo = await loadFirstPhoto(titleKey ? titleKey.split('|') : []);
      if (!alive) return;
      if (!photo) {
        setStatus('fallback');
        return;
      }
      setSrc(photoUrl(photo, want));
      setStatus('ready');
      setCredit({ text: 'Photo: Wikipedia', url: photo.page });
      loadCredit(photo).then((c) => {
        if (alive) setCredit(c);
      });
    })();

    return () => {
      alive = false;
    };
  }, [titleKey, want, local]);

  useEffect(() => {
    if (onCredit) onCredit(credit);
  }, [credit]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`dimg ${className}`} data-status={status}>
      <div className="dimg-fallback" aria-hidden="true" style={{ '--hue': hueOf(name) }}>
        {cat && <small>{cat}</small>}
        <span>{name}</span>
      </div>
      {status === 'ready' && src && (
        <img
          className={loaded ? 'loaded' : ''}
          src={src}
          alt={name}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setStatus('fallback')}
        />
      )}
      {showCredit && credit && status === 'ready' && loaded && (
        <a className="dimg-credit" href={credit.url} target="_blank" rel="noopener noreferrer">
          {credit.text}
        </a>
      )}
    </div>
  );
}
