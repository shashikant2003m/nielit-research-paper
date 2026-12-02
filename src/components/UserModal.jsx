import { useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';
import { LIMITS, isValidEmail, trimAll } from '../utils.js';

export default function UserModal({ user, allUsers, onSave, onClose }) {
  const [values, setValues] = useState({
    name: user?.name || '',
    designation: user?.designation || '',
    email: user?.email || '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
    setSubmitError('');
  };

  function validate(v) {
    const er = {};
    if (!v.name) er.name = 'Enter the user’s name.';
    if (!v.designation) er.designation = 'Enter the designation.';
    if (!v.email) er.email = 'Enter an email address.';
    else if (!isValidEmail(v.email)) er.email = 'Enter a valid email, like name@example.com.';
    else if (allUsers.some((u) => u.id !== user?.id && u.email.toLowerCase() === v.email.toLowerCase()))
      er.email = 'Another user already has this email.';
    return er;
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const clean = trimAll(values);
    setValues(clean);
    const er = validate(clean);
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const err = await onSave(clean);
    setBusy(false);
    if (err) setSubmitError(err);
  }

  return (
    <Modal title={user ? 'Edit user' : 'Add user'} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <Field id="u-name" label="Name" error={errors.name}>
          <input id="u-name" type="text" value={values.name} onChange={set('name')}
            maxLength={LIMITS.name} autoFocus autoComplete="off" />
        </Field>
        <Field id="u-desig" label="Designation" error={errors.designation}>
          <input id="u-desig" type="text" value={values.designation} onChange={set('designation')}
            maxLength={LIMITS.designation} autoComplete="off" />
        </Field>
        <Field id="u-email" label="Email" error={errors.email}>
          <input id="u-email" type="email" value={values.email} onChange={set('email')}
            maxLength={LIMITS.email} autoComplete="off" />
        </Field>
        {submitError ? <p className="submit-err" role="alert">{submitError}</p> : null}
        <div className="dlg-foot">
          <button type="button" className="btn" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}
