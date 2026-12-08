/** Original hand-drawn mascot, in the game's palette. Decorative only. */
export const Hen = ({ size = 96 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    role="img"
    aria-label="A hen"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    {/* ground shadow */}
    <ellipse cx="60" cy="112" rx="34" ry="4" fill="#1c1915" opacity="0.15" />
    {/* legs */}
    <g stroke="#1c1915" strokeWidth="4" fill="none">
      <path d="M52 94 V108 M46 108 H58" />
      <path d="M70 94 V108 M64 108 H76" />
    </g>
    {/* tail */}
    <g stroke="#1c1915" strokeWidth="4">
      <path d="M26 66 L6 44 L22 56 L10 30 L30 54 L28 36 L42 62 Z" fill="#e0452a" />
    </g>
    {/* body */}
    <ellipse cx="58" cy="74" rx="38" ry="30" fill="#fffaf0" stroke="#1c1915" strokeWidth="4" />
    {/* wing */}
    <path
      d="M34 70 C42 56 66 58 70 74 C62 90 40 90 34 70 Z"
      fill="#e9dec4"
      stroke="#1c1915"
      strokeWidth="4"
    />
    <path d="M44 72 C50 68 58 70 62 76" fill="none" stroke="#1c1915" strokeWidth="3" />
    {/* neck + head */}
    <circle cx="88" cy="42" r="19" fill="#fffaf0" stroke="#1c1915" strokeWidth="4" />
    {/* comb */}
    <g fill="#e0452a" stroke="#1c1915" strokeWidth="3.5">
      <circle cx="80" cy="24" r="6" />
      <circle cx="90" cy="21" r="6.5" />
      <circle cx="99" cy="26" r="5.5" />
    </g>
    {/* beak */}
    <path d="M104 40 L118 46 L104 52 Z" fill="#f2b134" stroke="#1c1915" strokeWidth="3.5" />
    {/* wattle */}
    <ellipse cx="102" cy="58" rx="4.5" ry="6.5" fill="#e0452a" stroke="#1c1915" strokeWidth="3" />
    {/* eye */}
    <circle cx="95" cy="39" r="3.2" fill="#1c1915" />
    <circle cx="96" cy="38" r="1" fill="#fffaf0" />
  </svg>
);
