
import { useState } from 'react';
import { User, LogIn, LogOut } from 'lucide-react';
import { api } from '../lib/api';

export default function AuthPage({ user, onLogin, onLogout }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await api.register({ name, email, password });
      }

      const result = await api.login({ email, password });

      onLogin(result.user, result.token);
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '14px',
    borderRadius: '12px',
    border: '1px solid #34363b',
    background: '#14161a',
    color: '#f4f1ec',
    boxSizing: 'border-box'
  };

 if (user) {
  return (
    <section
      className="container"
      style={{
        paddingTop: '120px',
        paddingBottom: '100px',
        maxWidth: '700px'
      }}
    >
      <span className="eyebrow">Your personal space</span>
      <h1>Explorer profile.</h1>

      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-body">

          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: '#ff6542',
            color: '#111',
            display: 'grid',
            placeItems: 'center',
            fontSize: '32px',
            fontWeight: 'bold',
            marginBottom: '20px'
          }}>
            {user.name?.charAt(0).toUpperCase() || 'E'}
          </div>

          <span className="eyebrow">Escape Engine Member</span>

          <h2>Hey, {user.name}.</h2>

          <p className="muted">{user.email}</p>

          <div style={{
            borderTop: '1px solid #34363b',
            margin: '24px 0'
          }} />

          <h3>Your account</h3>

          <p className="muted">Full name</p>
          <p>{user.name}</p>

          <p className="muted" style={{ marginTop: '16px' }}>
            Email address
          </p>
          <p>{user.email}</p>

        </div>
      </div>

      <h2 style={{ marginTop: '32px' }}>
        Your adventures.
      </h2>

      <div style={{
        display: 'grid',
        gap: '12px',
        marginTop: '20px'
      }}>

        <a className="btn btn-primary" href="#/discover">
          Discover New Escapes
        </a>

        <a className="btn btn-ghost" href="#/escapes">
          My Saved Escapes
        </a>

        <a className="btn btn-ghost" href="#/snap">
          Capture a Moment
        </a>

        <a className="btn btn-ghost" href="#/memories">
          My Travel Memories
        </a>

      </div>

      <div className="card" style={{ marginTop: '32px' }}>
        <div className="card-body">

          <h3>Account session</h3>

          <p className="muted">
            You are currently signed in to Escape Engine.
          </p>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={onLogout}
            style={{
              marginTop: '16px',
              width: '100%',
              color: '#ff7777'
            }}
          >
            <LogOut size={18} /> Logout
          </button>

        </div>
      </div>

    </section>
  );
}
  return (
    <section style={{
      minHeight: '85vh',
      display: 'grid',
      placeItems: 'center',
      padding: '120px 20px 60px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        background: '#14161a',
        border: '1px solid #34363b',
        borderRadius: '24px',
        padding: '32px',
        boxSizing: 'border-box'
      }}>
        <User size={36} color="#ff6542" />

        <p className="eyebrow">Your next escape awaits</p>

        <h1>
          {mode === 'login' ? 'Welcome back.' : 'Start exploring.'}
        </h1>

        <p className="muted">
          {mode === 'login'
            ? 'Login to access your saved escapes.'
            : 'Create an account to save your adventures.'}
        </p>

        <form onSubmit={submit} style={{
          display: 'grid',
          gap: '16px',
          marginTop: '24px'
        }}>
          {mode === 'register' && (
            <input
              style={inputStyle}
              placeholder="Full name"
              aria-label="Full name"
              autoComplete="name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            style={inputStyle}
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            style={inputStyle}
            type="password"
            placeholder="Password"
            aria-label="Password"
            autoComplete={mode === 'login'
              ? 'current-password'
              : 'new-password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && (
            <p role="alert" style={{ color: '#ff7777' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '14px',
              border: 'none',
              borderRadius: '12px',
              background: '#ff6542',
              color: '#111',
              fontWeight: 'bold',
              cursor: loading ? 'wait' : 'pointer'
            }}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : 'Create account'}
          </button>
        </form>

        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
            setPassword('');
          }}
          style={{
            background: 'none',
            border: 'none',
            color: '#ff6542',
            cursor: 'pointer',
            marginTop: '20px'
          }}
        >
          {mode === 'login'
            ? "Don't have an account? Register"
            : 'Already have an account? Login'}
        </button>
      </div>
    </section>
  );
}
