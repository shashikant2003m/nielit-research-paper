import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';

function Loading() {
  return <div className="login-wrap"><p className="sub">Loading…</p></div>;
}

function Protected({ children }) {
  const { isAuthed, ready } = useAuth();
  if (!ready) return <Loading />;
  return isAuthed ? children : <Navigate to="/login" replace />;
}

function PublicOnly({ children }) {
  const { isAuthed, ready } = useAuth();
  if (!ready) return <Loading />;
  return isAuthed ? <Navigate to="/home" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/home" element={<Protected><Home /></Protected>} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
