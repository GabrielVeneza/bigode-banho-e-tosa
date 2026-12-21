/** O carimbo redondo da casa: nome em volta, bigode no meio. */
export function Mark({ size = 64, color = 'currentColor', className = '' }: { size?: number; color?: string; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id="mark-ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke={color} strokeWidth="3" />
      <circle cx="50" cy="50" r="27" fill="none" stroke={color} strokeWidth="1.5" />
      <text fill={color} fontSize="10.5" fontWeight="800" letterSpacing="1.6" style={{ fontStretch: '110%' }}>
        <textPath href="#mark-ring" startOffset="0">
          BIGODE · BANHO E TOSA · VILA ISABEL ·
        </textPath>
      </text>
      <g stroke={color} strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d="M46 53c-5-3.5-11-4-17-2" />
        <path d="M46 56.5c-5-1.5-10-0.5-15 2.5" />
        <path d="M54 53c5-3.5 11-4 17-2" />
        <path d="M54 56.5c5-1.5 10-0.5 15 2.5" />
      </g>
      <ellipse cx="50" cy="50" rx="4.2" ry="3.2" fill={color} />
    </svg>
  )
}
