import React from 'react';

export function MalePostureSvg({ label, idSuffix }: { label: string; idSuffix: string }) {
  const safeId = idSuffix.replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `syedBg-${safeId}`;
  const haloId = `syedHalo-${safeId}`;
  const archId = `syedArch-${safeId}`;
  const robesId = `syedRobes-${safeId}`;
  const shawlId = `syedShawl-${safeId}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 400"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="w-full h-full object-cover"
    >
      <defs>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#064e3b" />
          <stop offset="55%" stopColor="#052e23" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id={haloId} cx="50%" cy="40%" r="48%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={archId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={robesId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="65%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={shawlId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      <rect width="320" height="400" fill={`url(#${bgId})`} />
      <rect width="320" height="400" fill={`url(#${haloId})`} />

      <rect
        x="14"
        y="14"
        width="292"
        height="372"
        rx="18"
        fill="none"
        stroke="#fbbf24"
        strokeOpacity="0.2"
        strokeWidth="1"
      />

      <path
        d="M 42 368 L 42 155 C 42 86, 110 56, 160 34 C 210 56, 278 86, 278 155 L 278 368 Z"
        fill="#022c22"
        fillOpacity="0.34"
        stroke={`url(#${archId})`}
        strokeWidth="1.75"
      />
      <path
        d="M 52 360 L 52 158 C 52 98, 114 68, 160 47 C 206 68, 268 98, 268 158 L 268 360"
        fill="none"
        stroke="#fbbf24"
        strokeOpacity="0.25"
        strokeWidth="1"
      />

      <polygon points="160,20 165,27 160,34 155,27" fill="#fbbf24" fillOpacity="0.55" />

      <g transform="translate(0, 8)">
        <path
          d="M 62 344 C 66 284, 96 250, 134 240 L 186 240 C 224 250, 254 284, 258 344 Z"
          fill={`url(#${robesId})`}
        />
        <path
          d="M 122 242 L 160 278 L 198 242 L 218 248 L 178 344 L 142 344 L 102 248 Z"
          fill={`url(#${shawlId})`}
          opacity="0.32"
        />
        <path
          d="M 142 232 L 142 252 L 160 274 L 178 252 L 178 232 Z"
          fill="#0f172a"
          fillOpacity="0.72"
        />
        <ellipse cx="160" cy="186" rx="31" ry="38" fill="#0f172a" fillOpacity="0.78" />
        <path
          d="M 131 190 C 132 218, 146 238, 160 242 C 174 238, 188 218, 189 190 C 180 206, 170 212, 160 212 C 150 212, 140 206, 131 190 Z"
          fill="#0f172a"
          fillOpacity="0.88"
        />
        <path
          d="M 160 98 C 134 98, 114 114, 112 138 C 110 156, 114 166, 122 172 C 136 164, 184 164, 198 172 C 206 166, 210 156, 208 138 C 206 114, 186 98, 160 98 Z"
          fill={`url(#${robesId})`}
        />
        <path
          d="M 114 140 C 136 126, 184 126, 206 140"
          fill="none"
          stroke="#d97706"
          strokeOpacity="0.4"
          strokeWidth="2"
        />
        <path
          d="M 116 154 C 140 142, 180 142, 204 154"
          fill="none"
          stroke="#b45309"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
        <path
          d="M 198 164 C 208 178, 212 204, 208 232 L 194 228 C 196 204, 194 182, 188 166 Z"
          fill={`url(#${shawlId})`}
          opacity="0.65"
        />
      </g>

      <line x1="76" y1="366" x2="144" y2="366" stroke="#fbbf24" strokeOpacity="0.4" strokeWidth="1" />
      <polygon points="160,360 166,366 160,372 154,366" fill="#fbbf24" fillOpacity="0.55" />
      <line x1="176" y1="366" x2="244" y2="366" stroke="#fbbf24" strokeOpacity="0.4" strokeWidth="1" />
    </svg>
  );
}
