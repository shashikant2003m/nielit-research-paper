import { useEffect, useRef } from 'react';

// Native <dialog>: focus is trapped, Escape closes it (unless busy).
export default function Modal({ title, onClose, busy = false, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="dlg">
        <h3 id="modal-title">{title}</h3>
        {children}
      </div>
    </dialog>
  );
}
