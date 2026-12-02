export default function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="field-err" id={`${id}-err`} role="alert">{error}</p> : null}
    </div>
  );
}
