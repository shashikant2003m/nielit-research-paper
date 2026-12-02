import { useState } from 'react';
import Modal from './Modal.jsx';

export default function ConfirmModal({ title, text, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    if (busy) return;
    setBusy(true);
    const err = await onConfirm();
    setBusy(false);
    if (err) setError(err);
  }

  return (
    <Modal title={title} onClose={onClose} busy={busy}>
      <p className="confirm-text">{text}</p>
      {error ? <p className="submit-err" role="alert">{error}</p> : null}
      <div className="dlg-foot">
        <button type="button" className="btn" onClick={onClose} disabled={busy} autoFocus>Cancel</button>
        <button type="button" className="btn danger-solid" onClick={confirm} disabled={busy}>
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
