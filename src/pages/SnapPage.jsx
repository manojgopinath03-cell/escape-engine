import { useState } from 'react';
import { Camera, Upload, MapPin } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';

export default function SnapPage({ user }) {
  const [photo, setPhoto] = useState(null);
  const [destination, setDestination] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA')
  );
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please select an image.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage('Please select an image under 10 MB.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result);
      setMessage('');
    };

    reader.onerror = () => {
      setMessage('Unable to read this image.');
    };

    reader.readAsDataURL(file);
  };

  const saveMemory = () => {
    if (!user?.id) {
      window.location.hash = '/profile';
      return;
    }

    if (!photo || !destination || !date) {
      setMessage('Add a photo, destination and date.');
      return;
    }

    setSaving(true);
    setMessage('');

    const request = indexedDB.open('EscapeMemories', 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains('memories')) {
        db.createObjectStore('memories', {
          keyPath: 'id',
          autoIncrement: true
        });
      }
    };

    request.onerror = () => {
      setMessage('Unable to open memory storage.');
      setSaving(false);
    };

    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(
        'memories', 'readwrite'
      );

      transaction.objectStore('memories').add({
        userId: user.id,
        photo,
        destination,
        caption,
        date,
        createdAt: new Date().toISOString()
      });

      transaction.oncomplete = () => {
        db.close();
        setMessage('Memory saved successfully!');
        setPhoto(null);
        setCaption('');
        setDestination('');
        setSaving(false);
      };

      transaction.onabort = () => {
        db.close();
        setMessage('Unable to save memory.');
        setSaving(false);
      };
    };
  };

  return (
    <section
      className="container"
      style={{
        paddingTop: '100px',
        paddingBottom: '100px',
        maxWidth: '650px'
      }}
    >
      <span className="eyebrow">Capture your escape</span>
      <h1>Snap a moment.</h1>

      <p className="muted">
        Every escape deserves a memory.
      </p>

      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-body">

          {photo ? (
            <img
              src={photo}
              alt="Memory preview"
              style={{
                width: '100%',
                maxHeight: '350px',
                objectFit: 'cover',
                borderRadius: '16px'
              }}
            />
          ) : (
            <div style={{
              padding: '50px 20px',
              textAlign: 'center',
              border: '1px dashed #555',
              borderRadius: '16px'
            }}>
              <Camera size={48} />
              <h3>Capture your adventure</h3>
              <p className="muted">
                Take a photo or upload one.
              </p>
            </div>
          )}

          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            margin: '20px 0'
          }}>

            <label className="btn btn-primary">
              <Camera size={18} />
              Take Photo
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhoto}
                hidden
              />
            </label>

            <label className="btn btn-ghost">
              <Upload size={18} />
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                hidden
              />
            </label>

          </div>

          <label>
            <MapPin size={16} /> Destination
          </label>

          <select
            className="input"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            style={{ width: '100%', margin: '10px 0 20px' }}
          >
            <option value="">Select destination</option>

            {DESTINATIONS.map(d => (
              <option key={d.id} value={d.n}>
                {d.n}
              </option>
            ))}
          </select>

          <label>Date</label>

          <input
            className="input"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={{ width: '100%', margin: '10px 0 20px' }}
          />

          <label>Caption</label>

          <textarea
            className="input"
            placeholder="What made this escape special?"
            value={caption}
            onChange={e => setCaption(e.target.value)}
            rows={4}
            maxLength={500}
            style={{ width: '100%', margin: '10px 0 20px' }}
          />

          <button
            className="btn btn-primary"
            onClick={saveMemory}
            disabled={saving}
            style={{ width: '100%' }}
          >
            {saving ? 'Saving...' : 'Save Memory'}
          </button>

          {message && (
            <p role="status" style={{ marginTop: '12px' }}>
              {message}
            </p>
          )}

          <a
            className="btn btn-ghost"
            href="#/memories"
            style={{ marginTop: '12px', width: '100%' }}
          >
            View Memories
          </a>

        </div>
      </div>
    </section>
  );
}