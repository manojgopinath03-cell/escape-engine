import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function MyEscapesPage({ token }) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setTrips([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    api.getTrips(token)
      .then(setTrips)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const updateTrip = async (id, data) => {
    try {
      const updated = await api.updateTrip(id, data, token);
      setTrips(prev =>
        prev.map(trip => trip._id === id ? updated : trip)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTrip = async (id) => {
    if (!window.confirm('Delete this escape?')) return;

    try {
      await api.deleteTrip(id, token);
      setTrips(prev => prev.filter(trip => trip._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (!token) {
    return (
      <section className="stub">
        <div className="stub-inner">
          <h1>My Escapes</h1>
          <p>Log in to view your saved escapes.</p>
          <a className="btn btn-primary" href="#/profile">
            Log in
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="container"
      style={{ paddingTop: '100px', paddingBottom: '100px' }}>

      <span className="eyebrow">Your adventures</span>
      <h1>My Escapes.</h1>
      <p className="muted">Your saved trips around Chennai.</p>

      {loading && <p>Loading escapes...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && trips.length === 0 && (
        <div className="empty">
          <h3>No saved escapes yet.</h3>
          <a className="btn btn-primary" href="#/discover">
            Discover escapes
          </a>
        </div>
      )}

      <div className="grid-cards"
        style={{ marginTop: '30px' }}>

        {trips.map(trip => (
          <article className="card" key={trip._id}>
            <div className="card-body">

              <span className="eyebrow">{trip.status}</span>
              <h3>{trip.destination}</h3>

              <p>Estimated cost: ₹{trip.budget}</p>
              <p>Mood: {trip.mood}</p>
              <p>Transport: {trip.transport}</p>
              <p>Duration: {trip.duration} hours</p>

              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
                marginTop: '16px'
              }}>

                <button
                  className="btn btn-ghost"
                  onClick={() => updateTrip(trip._id, {
                    favourite: !trip.favourite
                  })}
                >
                  {trip.favourite ? '❤️ Favourited' : '♡ Favourite'}
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => updateTrip(trip._id, {
                    status: trip.status === 'completed'
                      ? 'upcoming'
                      : 'completed'
                  })}
                >
                  {trip.status === 'completed'
                    ? 'Mark upcoming'
                    : 'Mark completed'}
                </button>

                <button
                  className="btn btn-ghost"
                  onClick={() => deleteTrip(trip._id)}
                >
                  Delete
                </button>

              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}