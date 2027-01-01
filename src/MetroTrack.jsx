/* MetroTrack — horizontal metro-line version of the Agent Metro style for
   simple step pipelines (control loop, orchestration chain, demo loop).
   Colour rules match the Agents metro map: done = green, active = amber pulse,
   pending = hollow, failed = red. Token hovers above the highlighted station. */
export default function MetroTrack({ steps, active = -1, doneUpTo = -1, failedIdx = -1, tokenIdx = null, onSelect = null }) {
  const y = 80, x0 = 70, x1 = 1130;
  const X = i => (steps.length === 1 ? x0 : x0 + ((x1 - x0) * i) / (steps.length - 1));
  const tok = tokenIdx ?? (active >= 0 ? active : Math.max(doneUpTo, 0));
  return (
    <svg viewBox="0 0 1200 160" className="metro-track-svg" role="img"
      aria-label={`Pipeline: ${steps.join(', ')}`}>
      {steps.slice(1).map((_, i) => {
        const traveled = i <= doneUpTo || (active >= 0 && i < active) || (failedIdx >= 0 && i < failedIdx);
        return <line key={i} x1={X(i)} y1={y} x2={X(i + 1)} y2={y} stroke={traveled ? '#3E8B5F' : '#1B7FA6'}
          strokeWidth="7" strokeLinecap="round" opacity={traveled ? 1 : 0.3} />;
      })}
      {steps.map((name, i) => {
        const failed = i === failedIdx;
        const done = i <= doneUpTo && !failed;
        const isActive = i === active && !failed;
        const fill = failed ? '#B3543F' : done ? '#3E8B5F' : isActive ? '#F5B84C' : '#fff';
        const numCol = done || failed ? '#fff' : '#102B45';
        const gProps = onSelect ? {
          className: 'metro-station', tabIndex: 0, role: 'button',
          'aria-label': `${name}${done ? ', completed' : isActive ? ', selected' : ''}`,
          onClick: () => onSelect(i),
          onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') onSelect(i); },
        } : {};
        return (
          <g key={name} {...gProps}>
            {isActive && <circle cx={X(i)} cy={y} r="25" fill="#F5B84C" opacity="0.45" className="metro-halo" />}
            <circle cx={X(i)} cy={y} r="18" fill={fill} stroke="#102B45" strokeWidth="2.5" />
            <text x={X(i)} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill={numCol}>
              {failed ? '✕' : done ? '✓' : i + 1}
            </text>
            <text x={X(i)} y={y + 44} textAnchor="middle" fontSize="15" fontWeight="800"
              fill={failed ? '#B3543F' : isActive ? '#102B45' : '#54687A'}>{name}</text>
          </g>
        );
      })}
      <g className="mt-token" style={{ transform: `translate(${X(tok)}px, ${y - 34}px)` }}>
        <circle r="13" fill="#102B45" stroke="#F5B84C" strokeWidth="3" />
        <text y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#F5B84C">JOB</text>
      </g>
    </svg>
  );
}
