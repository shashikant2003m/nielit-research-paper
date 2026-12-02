import { useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';
import { LIMITS, isValidHttpUrl, trimAll } from '../utils.js';

export default function PaperModal({ user, paper, onSave, onClose }) {
  const [values, setValues] = useState({
    title: paper?.title || '',
    journal: paper?.journal || '',
    authors: paper?.authors || '',
    published_date: paper?.published_date || '',
    pages: paper?.pages || '',
    url: paper?.url || '',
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
    if (!v.title) er.title = 'Enter the title of the paper.';
    else if (user.papers.some((p) => p.id !== paper?.id && p.title.toLowerCase() === v.title.toLowerCase()))
      er.title = 'This user already has a paper with this title.';
    if (v.url && !isValidHttpUrl(v.url)) er.url = 'Enter a full link starting with http:// or https://.';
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
    <Modal title={paper ? 'Edit paper' : 'Add paper'} onClose={onClose} busy={busy}>
      <form onSubmit={submit} noValidate>
        <div className="ctx">
          <div className="field"><label htmlFor="c-name">Name</label>
            <input id="c-name" type="text" value={user.name} readOnly tabIndex={-1} /></div>
          <div className="field"><label htmlFor="c-desig">Designation</label>
            <input id="c-desig" type="text" value={user.designation} readOnly tabIndex={-1} /></div>
          <div className="field"><label htmlFor="c-email">Email</label>
            <input id="c-email" type="text" value={user.email} readOnly tabIndex={-1} /></div>
        </div>

        <Field id="p-title" label="Title of paper" error={errors.title}>
          <input id="p-title" type="text" value={values.title} onChange={set('title')}
            maxLength={LIMITS.title} autoFocus autoComplete="off" />
        </Field>
        <Field id="p-journal" label="Journal of paper">
          <input id="p-journal" type="text" value={values.journal} onChange={set('journal')}
            maxLength={LIMITS.text} autoComplete="off" />
        </Field>
        <Field id="p-authors" label="Author names">
          <input id="p-authors" type="text" value={values.authors} onChange={set('authors')}
            maxLength={LIMITS.text} placeholder="Separate names with commas" autoComplete="off" />
        </Field>
        <div className="row2">
          <Field id="p-date" label="Date of publication">
            <input id="p-date" type="text" value={values.published_date} onChange={set('published_date')}
              maxLength={LIMITS.text} placeholder="e.g. 14 March 2025" autoComplete="off" />
          </Field>
          <Field id="p-pages" label="Number of pages">
            <input id="p-pages" type="text" value={values.pages} onChange={set('pages')}
              maxLength={LIMITS.text} autoComplete="off" />
          </Field>
        </div>
        <Field id="p-url" label="URL of paper published" error={errors.url}>
          <input id="p-url" type="text" value={values.url} onChange={set('url')}
            maxLength={LIMITS.url} placeholder="https://" autoComplete="off" />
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
