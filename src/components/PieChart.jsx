import { useEffect, useMemo, useState } from 'react';

// Soft, distinct colours that read well on the neumorphic surface
export const PALETTE = [
  '#6c7bff', '#19b5a5', '#ff7a8a', '#f5b13d', '#9b6cff',
  '#34c3ef', '#8bc34a', '#ff9f6b', '#b0b8c9',
];

const MAX_SLICES = 8;
const R = 70;
const C = 2 * Math.PI * R;

// Groups the long tail into "Others" so the chart stays readable
export function buildSlices(users) {
  const withPapers = users
    .map((u) => ({ id: u.id, name: u.name, value: u.papers.length }))
    .filter((u) => u.value > 0)
    .sort((a, b) => b.value - a.value);

  let slices = withPapers;
  if (withPapers.length > MAX_SLICES + 1) {
    const head = withPapers.slice(0, MAX_SLICES);
    const rest = withPapers.slice(MAX_SLICES);
    slices = [
      ...head,
      { id: 'others', name: `Others (${rest.length})`, value: rest.reduce((s, r) => s + r.value, 0) },
    ];
  }
  return slices.map((s, i) => ({ ...s, color: PALETTE[i % PALETTE.length] }));
}

export default function PieChart({ users }) {
  const slices = useMemo(() => buildSlices(users), [users]);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const [active, setActive] = useState(null);
  const [grown, setGrown] = useState(false);

  // sweep the ring in once after mount
  useEffect(() => {
    const t = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(t);
  }, []);

  if (total === 0) {
    return (
      <section className="panel chart-panel" aria-label="Papers per person">
        <h2 className="panel-title">Papers per person</h2>
        <div className="chart-empty">Add a paper to a user and the chart will appear here.</div>
      </section>
    );
  }

  const gap = slices.length > 1 ? 3 : 0;
  let offset = 0;
  const arcs = slices.map((s) => {
    const len = (s.value / total) * C;
    const arc = { ...s, len: Math.max(len - gap, 0.5), start: offset };
    offset += len;
    return arc;
  });
  const focus = active != null ? arcs[active] : null;
  const zero = users.filter((u) => u.papers.length === 0).length;

  return (
    <section className="panel chart-panel" aria-label="Papers per person">
      <h2 className="panel-title">Papers per person</h2>
      <div className="chart-body">
        <div className="donut-wrap">
          <svg viewBox="0 0 200 200" className="donut" role="img"
            aria-label={slices.map((s) => `${s.name}: ${s.value}`).join(', ')}>
            <circle cx="100" cy="100" r={R} className="donut-track" />
            <g transform="rotate(-90 100 100)">
              {arcs.map((a, i) => (
                <circle key={a.id} cx="100" cy="100" r={R} fill="none"
                  stroke={a.color} strokeWidth={active === i ? 24 : 20} strokeLinecap="round"
                  strokeDasharray={`${grown ? a.len : 0} ${C}`}
                  strokeDashoffset={-a.start}
                  className="donut-arc"
                  style={{ transitionDelay: grown ? `${i * 90}ms` : '0ms', opacity: active == null || active === i ? 1 : 0.35 }}
                  onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} />
              ))}
            </g>
          </svg>
          <div className="donut-hole" aria-live="polite">
            <strong>{focus ? focus.value : total}</strong>
            <span>{focus ? focus.name : 'papers in total'}</span>
          </div>
        </div>

        <ul className="legend">
          {arcs.map((a, i) => (
            <li key={a.id} className={active === i ? 'on' : ''}
              onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)} onBlur={() => setActive(null)} tabIndex={0}>
              <span className="dot" style={{ background: a.color }} />
              <span className="lname">{a.name}</span>
              <span className="lval">{a.value} <small>({Math.round((a.value / total) * 100)}%)</small></span>
            </li>
          ))}
        </ul>
      </div>
      {zero > 0 && (
        <p className="chart-note">{zero} {zero === 1 ? 'user has' : 'users have'} no papers yet and {zero === 1 ? 'is' : 'are'} not shown.</p>
      )}
    </section>
  );
}
