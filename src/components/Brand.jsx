import logo from '../assets/nielit-logo.png';

export default function Brand({ size = 'md' }) {
  return (
    <div className={`brand brand-${size}`}>
      <span className="brand-logo">
        <img src={logo} alt="NIELIT – National Institute of Electronics & Information Technology" />
      </span>
      <span className="brand-text">
        <strong>Research Publications Directory</strong>
        <small>NIELIT Ropar</small>
      </span>
    </div>
  );
}
