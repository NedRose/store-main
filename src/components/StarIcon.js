'use client';

export default function StarIcon({ size = 24, className = '', glow = true, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        filter: glow ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
      }}
      {...props}
    >
      <path
        d="M50 4L63.8 35.5L98 37.2L71.2 59.2L80 93L50 73.8L20 93L28.8 59.2L2 37.2L36.2 35.5L50 4Z"
        fill="#FFFFFF"
      />
      <text
        x="50"
        y="64"
        fontFamily="'Montserrat', -apple-system, sans-serif"
        fontWeight="900"
        fontSize="36"
        fill="#050505"
        textAnchor="middle"
      >
        S
      </text>
    </svg>
  );
}
