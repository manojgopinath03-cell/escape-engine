import { useEffect, useState } from 'react';
import { Camera, Search, Trash2, Pencil, MapPin } from 'lucide-react';

export default function MemoriesPage({ user }) {
  const [memories, setMemories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const openDB = () => {
    return new Promise((resolve, reject) => {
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

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };

  const loadMemories = async () => {
    if (!user?.id) {
      setMemories([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const db = await openDB();
      const transaction = db.transaction('memories', 'readonly');
      const request = transaction.objectStore('memories').getAll();

      request.onsuccess = () => {
        const items = request.result
          .filter(m => m.userId === user.id)
          .sort((a, b) => b.id - a.id);

        setMemories(items);
      };

      transaction.oncomplete = () => {
        db.close();
        setLoading(false);
      };

      transaction.onabort = () => {
        db.close();
        setLoading(false);
        setMessage('Unable to load memories.');
      };
    } catch {
      setMessage('Unable to load memories.');
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMemories();
  }, [user?.id]);

  const changeMemory = async (memory, action) => {
    if (memory.userId !== user?.id) return;

    let updated = memory;

    if (action === 'delete') {
      if (!window.confirm('Delete this memory?')) return;
    } else {
      const caption = window.prompt(
        'Edit your caption:',
        memory.caption
      );

      if (caption === null) return;

      updated = {
        ...memory,
        caption: caption.slice(0, 500)
      };
    }

    try {
      const db = await openDB();
      const transaction = db.transaction('memories', 'readwrite');
      const store = transaction.objectStore('memories');

      if (action === 'delete') {
        store.delete(memory.id);
      } else {
        store.put(updated);
      }

      transaction.oncomplete = () => {
        db.close();
        setMessage(
          action === 'delete'
            ? 'Memory deleted.'
            : 'Memory updated.'
        );
        loadMemories();
      };

      transaction.onabort = () => {
        db.close();
        setMessage('Unable to update memory.');
      };
    } catch {
      setMessage('Something went wrong.');
    }
  };

  const filtered = memories.filter(memory =>
    `${memory.destination} ${memory.caption}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  if (!user?.id) {
    return (
      <section className="stub">
        <div className="stub-inner">
          <Camera size={44} />
          <h1>Your Memories.</h1>
          <p>Log in to view your travel memories.</p>

          <a className="btn btn-primary" href="#/profile">
            Log in
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      className="container"
      style={{
        paddingTop: '100px',
        paddingBottom: '100px'
      }}
    >
      <span className="eyebrow">Your travel journal</span>

      <h1>Collect moments.</h1>

      <p className="muted">
        Every escape has a story worth remembering.
      </p>

      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        margin: '24px 0'
      }}>

        <label className="search" style={{ flex: 1 }}>
          <Search size={18} />

          <input
            type="search"
            placeholder="Search your memories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </label>

        <a className="btn btn-primary" href="#/snap">
          <Camera size={18} />
          New Memory
        </a>

      </div>

      <p className="muted">
        {memories.length} saved memories
      </p>

      {message && (
        <p role="status">{message}</p>
      )}

      {loading && <p>Loading memories...</p>}

      {!loading && filtered.length === 0 && (
        <div className="empty">
          <Camera size={44} />

          <h3>
            {search
              ? 'No matching memories'
              : 'Your story starts here.'}
          </h3>

          <p className="muted">
            {search
              ? 'Try another search.'
              : 'Capture your first travel memory.'}
          </p>

          <a className="btn btn-primary" href="#/snap">
            Capture a moment
          </a>
        </div>
      )}

      <div className="grid-cards" style={{ marginTop: '24px' }}>

        {filtered.map(memory => (
          <article className="card" key={memory.id}>

            <img
              src={memory.photo}
              alt={`Memory from ${memory.destination}`}
              loading="lazy"
              style={{
                width: '100%',
                height: '240px',
                objectFit: 'cover'
              }}
            />

            <div className="card-body">

              <span className="eyebrow">
                {memory.date}
              </span>

              <h3>
                <MapPin size={18} /> {memory.destination}
              </h3>

              <p style={{ overflowWrap: 'anywhere' }}>
                {memory.caption || 'A moment to remember.'}
              </p>

              <div style={{
                display: 'flex',
                gap: '10px',
                marginTop: '16px'
              }}>

                <button
                  className="btn btn-ghost"
                  onClick={() => changeMemory(memory, 'edit')}
                >
                  <Pencil size={16} /> Edit
                </button>

                <button
                  className="btn btn-ghost"
                  onClick={() => changeMemory(memory, 'delete')}
                >
                  <Trash2 size={16} /> Delete
                </button>

              </div>

            </div>
          </article>
        ))}

      </div>
    </section>
  );
}