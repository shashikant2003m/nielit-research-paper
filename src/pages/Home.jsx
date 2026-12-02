import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { isConfigured } from '../supabaseClient.js';
import * as api from '../api.js';
import UserModal from '../components/UserModal.jsx';
import PaperModal from '../components/PaperModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import PieChart, { PALETTE } from '../components/PieChart.jsx';
import CountUp from '../components/CountUp.jsx';
import Brand from '../components/Brand.jsx';

function initial(name) {
  const first = (name || '').replace(/^\s*(dr|mr|ms|mrs|prof)\.?\s+/i, '').trim();
  return (first.charAt(0) || '?').toUpperCase();
}

function safeUrl(u) {
  return /^https?:\/\//i.test(u || '') ? u : '';
}

export default function Home() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [openIds, setOpenIds] = useState(() => new Set());

  const [userModal, setUserModal] = useState(null);   // { user | null }
  const [paperModal, setPaperModal] = useState(null); // { userId, paper | null }
  const [confirm, setConfirm] = useState(null);       // { title, text, run }

  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3500);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const load = useCallback(async () => {
    const { data, error } = await api.fetchUsers();
    if (error) {
      setLoadError(error);
    } else {
      setLoadError('');
      setUsers(data);
      // forget expanded ids of users that no longer exist
      setOpenIds((prev) => {
        const alive = new Set(data.map((u) => u.id));
        const next = new Set([...prev].filter((id) => alive.has(id)));
        return next.size === prev.size ? prev : next;
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // modals always read the latest data, so they never show stale info
  const paperModalUser = paperModal ? users.find((u) => u.id === paperModal.userId) : null;
  useEffect(() => {
    if (paperModal && !loading && !paperModalUser) setPaperModal(null);
  }, [paperModal, paperModalUser, loading]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.designation, u.email].some((v) => (v || '').toLowerCase().includes(q))
    );
  }, [users, search]);

  const totalPapers = useMemo(() => users.reduce((s, u) => s + u.papers.length, 0), [users]);

  function toggle(id) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  /* ----- user actions (return error string or null) ----- */
  async function saveUser(values) {
    const editing = userModal?.user;
    const res = editing ? await api.updateUser(editing.id, values) : await api.createUser(values);
    if (res.error) {
      if (res.gone) { setUserModal(null); await load(); }
      return res.error;
    }
    setUserModal(null);
    showToast(editing ? 'User updated.' : 'User added.');
    await load();
    return null;
  }

  function askDeleteUser(user) {
    const n = user.papers.length;
    setConfirm({
      title: `Delete ${user.name}?`,
      text: n
        ? `This also permanently deletes ${n} paper${n === 1 ? '' : 's'} saved for this user.`
        : 'This user will be permanently deleted.',
      run: async () => {
        const { error } = await api.deleteUser(user.id);
        if (error) return error;
        setConfirm(null);
        showToast('User deleted.');
        await load();
        return null;
      },
    });
  }

  /* ----- paper actions ----- */
  async function savePaper(values) {
    const editing = paperModal?.paper;
    const res = editing
      ? await api.updatePaper(editing.id, values)
      : await api.createPaper({ ...values, researcher_id: paperModal.userId });
    if (res.error) {
      if (res.gone) { setPaperModal(null); await load(); }
      return res.error;
    }
    const uid = paperModal.userId;
    setOpenIds((prev) => new Set(prev).add(uid));
    setPaperModal(null);
    showToast(editing ? 'Paper updated.' : 'Paper added.');
    await load();
    return null;
  }

  function askDeletePaper(paper) {
    setConfirm({
      title: 'Delete this paper?',
      text: paper.title,
      run: async () => {
        const { error } = await api.deletePaper(paper.id);
        if (error) return error;
        setConfirm(null);
        showToast('Paper deleted.');
        await load();
        return null;
      },
    });
  }

  /* ----- render ----- */
  return (
    <div className="app">
      <header className="top">
        <Brand />
        <button className="btn sm" onClick={handleLogout}>Sign out</button>
      </header>

      <main>
        {!isConfigured && (
          <div className="banner" role="alert">
            Supabase isn’t connected yet. Copy <code>.env.example</code> to <code>.env</code>, add your
            Supabase URL and anon key, then restart <code>npm run dev</code>.
          </div>
        )}

        {!loading && !loadError && users.length > 0 && (
          <div className="dash">
            <div className="stats">
              <div className="panel stat"><span className="stat-n"><CountUp value={users.length} /></span><span className="stat-l">Users</span></div>
              <div className="panel stat"><span className="stat-n"><CountUp value={totalPapers} /></span><span className="stat-l">Papers</span></div>
            </div>
            <PieChart users={users} />
          </div>
        )}

        <div className="toolbar">
          <h2>
            Users
            {users.length > 0 && <span className="count">{shown.length} of {users.length}</span>}
          </h2>
          <div className="toolbar-right">
            <input type="text" className="search" placeholder="Search name, designation, email"
              aria-label="Search users" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="btn primary" onClick={() => setUserModal({ user: null })}
              disabled={!isConfigured}>Add user</button>
          </div>
        </div>

        {loading ? (
          <div className="empty-main">Loading users…</div>
        ) : loadError ? (
          <div className="empty-main">
            <p>Couldn’t load users: {loadError}</p>
            <button className="btn" onClick={() => { setLoading(true); load(); }}>Try again</button>
          </div>
        ) : shown.length === 0 ? (
          <div className="empty-main">
            {users.length
              ? 'No users match your search.'
              : <>No users yet. Select <strong>Add user</strong> to create the first one.</>}
          </div>
        ) : (
          shown.map((u, idx) => {
            const open = openIds.has(u.id);
            const n = u.papers.length;
            return (
              <article key={u.id} className={`user ${open ? 'open' : ''}`} style={{ '--i': Math.min(idx, 10) }}>
                <div className="user-row">
                  <button className="chev" onClick={() => toggle(u.id)} aria-expanded={open}
                    aria-label={`${open ? 'Hide' : 'Show'} papers for ${u.name}`}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 2l5 5-5 5" />
                    </svg>
                  </button>
                  <div className="avatar" aria-hidden="true"
                    style={{ color: PALETTE[users.findIndex((x) => x.id === u.id) % PALETTE.length] }}>
                    {initial(u.name)}
                  </div>
                  <div className="who" onClick={() => toggle(u.id)}>
                    <div className="name">
                      {u.name}
                      <span className="badge">{n} {n === 1 ? 'paper' : 'papers'}</span>
                    </div>
                    <div className="meta">{u.designation} · {u.email}</div>
                  </div>
                  <div className="actions">
                    <button className="btn sm primary" onClick={() => setPaperModal({ userId: u.id, paper: null })}>Add paper</button>
                    <button className="btn sm" onClick={() => setUserModal({ user: u })}>Edit</button>
                    <button className="btn sm danger" onClick={() => askDeleteUser(u)}>Delete</button>
                  </div>
                </div>

                {open && (
                  <div className="papers">
                    {n === 0 ? (
                      <div className="empty">No papers yet for this user.</div>
                    ) : (
                      u.papers.map((p) => {
                        const url = safeUrl(p.url);
                        return (
                          <div className="paper" key={p.id}>
                            <div>
                              <h4>{p.title}</h4>
                              <dl>
                                <dt>Journal</dt><dd>{p.journal || '–'}</dd>
                                <dt>Authors</dt><dd>{p.authors || '–'}</dd>
                                <dt>Published</dt><dd>{p.published_date || '–'}</dd>
                                <dt>Pages</dt><dd>{p.pages || '–'}</dd>
                                <dt>URL</dt>
                                <dd>{url
                                  ? <a href={url} target="_blank" rel="noopener noreferrer">{p.url}</a>
                                  : (p.url || '–')}</dd>
                              </dl>
                            </div>
                            <div className="actions top-aligned">
                              <button className="btn sm" onClick={() => setPaperModal({ userId: u.id, paper: p })}>Edit</button>
                              <button className="btn sm danger" onClick={() => askDeletePaper(p)}>Delete</button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </main>

      <footer className="foot">
        <span>© NIELIT Ropar · National Institute of Electronics &amp; Information Technology</span>
        <span>Ministry of Electronics &amp; Information Technology, Government of India</span>
      </footer>

      {userModal && (
        <UserModal
          user={userModal.user}
          allUsers={users}
          onSave={saveUser}
          onClose={() => setUserModal(null)}
        />
      )}
      {paperModal && paperModalUser && (
        <PaperModal
          user={paperModalUser}
          paper={paperModal.paper}
          onSave={savePaper}
          onClose={() => setPaperModal(null)}
        />
      )}
      {confirm && (
        <ConfirmModal
          title={confirm.title}
          text={confirm.text}
          onConfirm={confirm.run}
          onClose={() => setConfirm(null)}
        />
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
