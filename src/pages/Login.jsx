import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import Brand from '../components/Brand.jsx';

export default function Login() {
  const { login } = useAuth();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (!id.trim() || !pw) {
      setError('Enter both your login ID and password.');
      return;
    }
    setBusy(true);
    const err = await login(id, pw);
    setBusy(false);
    if (err) {
      setError(err);
      setPw('');
    }
    // on success the router sends the admin to the home page automatically
  }

  return (
    <div className="login-wrap">
      <span className="orb orb-a" aria-hidden="true" />
      <span className="orb orb-b" aria-hidden="true" />

      <div className="login-grid">
        <aside className="login-brand">
          <Brand size="lg" />
          <h2>Research Publications Directory</h2>
          <p>
            Record and manage the papers published by the scientists and faculty of NIELIT Ropar,
            all in one place.
          </p>
          <div className="org">
            <span lang="hi">राष्ट्रीय इलेक्ट्रॉनिकी एवं सूचना प्रौद्योगिकी संस्थान, रोपड़</span>
            <span>National Institute of Electronics &amp; Information Technology, Ropar</span>
            <span>Ministry of Electronics &amp; Information Technology, Government of India</span>
          </div>
        </aside>

        <form className="login-card" onSubmit={submit} noValidate>
          <h1>Sign in</h1>
          <p className="sub">Authorised administrators only.</p>

          <div className="field">
            <label htmlFor="login-id">Login ID</label>
            <input id="login-id" type="text" value={id} autoFocus autoComplete="username"
              onChange={(e) => { setId(e.target.value); setError(''); }} />
          </div>

          <div className="field">
            <label htmlFor="login-pw">Password</label>
            <div className="pw-row">
              <input id="login-pw" type={show ? 'text' : 'password'} value={pw} autoComplete="current-password"
                onChange={(e) => { setPw(e.target.value); setError(''); }} />
              <button type="button" className="btn sm" onClick={() => setShow((s) => !s)}
                aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
            </div>
          </div>

          <p className="submit-err" role="alert" style={{ minHeight: 20 }}>{error}</p>
          <button type="submit" className="btn primary block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
