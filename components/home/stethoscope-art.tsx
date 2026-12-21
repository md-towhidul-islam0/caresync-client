type StethoscopeArtProps = {
  /** Unique prefix so gradient/filter ids stay unique when the art is rendered twice. */
  idPrefix: string;
  className?: string;
};

/** Decorative stethoscope illustration used by the healthcare CTA banner. */
export function StethoscopeArt({ idPrefix, className }: StethoscopeArtProps) {
  const metal = `${idPrefix}-metal`;
  const metalSoft = `${idPrefix}-metal-soft`;
  const shadow = `${idPrefix}-shadow`;

  const leftBinaural =
    "M144 47 C118 60 68 100 68 154 L68 178 C68 208 84 230 108 246";
  const rightBinaural =
    "M156 47 C182 60 232 100 232 154 L232 178 C232 208 216 230 192 246";
  const leftTube = "M106 245 L119 266 C121 288 131 301 141 314";
  const rightTube = "M194 245 L181 266 C179 288 169 301 159 314";
  const mainTube =
    "M150 326 L150 362 C150 404 188 431 226 422 C268 412 284 366 272 322 C265 294 246 274 236 252 L232 222";

  return (
    <svg
      viewBox="52 10 244 438"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset="0.25" stopColor="#cbd5e1" />
          <stop offset="0.5" stopColor="#64748b" />
          <stop offset="0.72" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={metalSoft} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#f1f5f9" />
          <stop offset="0.45" stopColor="#94a3b8" />
          <stop offset="0.7" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
        <filter id={shadow} x="-25%" y="-15%" width="150%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#020617" floodOpacity="0.45" />
        </filter>
      </defs>

      <g filter={`url(#${shadow})`}>
        {/* Flexible tubing: chestpiece → loop → Y junction */}
        <path d={mainTube} stroke="#0b1014" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        <path d={mainTube} stroke="#3f4b5a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />

        {/* PVC tubes from the binaural connectors to the Y junction */}
        <path d={leftTube} stroke="#0b1014" strokeWidth="12" strokeLinecap="round" />
        <path d={rightTube} stroke="#0b1014" strokeWidth="12" strokeLinecap="round" />
        <path d={leftTube} stroke="#3f4b5a" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <path d={rightTube} stroke="#3f4b5a" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />

        {/* Y hub */}
        <rect x="141" y="306" width="18" height="27" rx="9" fill="#0b1014" />
        <rect x="144" y="309" width="4" height="20" rx="2" fill="#3f4b5a" opacity="0.7" />

        {/* Dark connectors between metal binaurals and PVC tubing */}
        <path d="M106 245 L119 266" stroke="#111827" strokeWidth="15" strokeLinecap="round" />
        <path d="M194 245 L181 266" stroke="#111827" strokeWidth="15" strokeLinecap="round" />
        <path d="M109 248 L121 268" stroke="#3f4b5a" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        <path d="M191 248 L179 268" stroke="#3f4b5a" strokeWidth="3" strokeLinecap="round" opacity="0.6" />

        {/* Silver binaural tubes */}
        <path
          d={leftBinaural}
          stroke={`url(#${metal})`}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={rightBinaural}
          stroke={`url(#${metal})`}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d={leftBinaural} stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        <path d={rightBinaural} stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />

        {/* Metal collars above the connectors */}
        <path d="M101 245 L117 239" stroke={`url(#${metal})`} strokeWidth="6" strokeLinecap="round" />
        <path d="M199 245 L183 239" stroke={`url(#${metal})`} strokeWidth="6" strokeLinecap="round" />

        {/* Soft black eartips */}
        <path d="M149 30 L143 46" stroke="#0b1014" strokeWidth="13" strokeLinecap="round" />
        <path d="M151 30 L157 46" stroke="#0b1014" strokeWidth="13" strokeLinecap="round" />
        <path d="M148 32 L144 42" stroke="#3f4b5a" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M152 32 L156 42" stroke="#3f4b5a" strokeWidth="3" strokeLinecap="round" opacity="0.7" />

        {/* Chestpiece */}
        <circle cx="232" cy="194" r="34" fill="#0b1014" />
        <circle cx="232" cy="194" r="29" fill={`url(#${metal})`} />
        <circle cx="232" cy="194" r="23" fill="#0f172a" />
        <circle cx="232" cy="194" r="19" fill={`url(#${metalSoft})`} />
        <circle cx="232" cy="194" r="6" fill="#475569" opacity="0.55" />
        <circle cx="232" cy="194" r="3" fill="#e2e8f0" opacity="0.85" />
        <path
          d="M208 187 A25 25 0 0 1 228 170"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M214 207 A23 23 0 0 0 230 215"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>
    </svg>
  );
}
