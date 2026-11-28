interface BrandLogoProps {
  className?: string;
}

/**
 * Minimalist geometric menswear blueprint mark:
 * Architectural drafting grid + corner registration ticks + tailored lapel/collar V.
 */
export function BrandLogo({ className = 'h-8 w-8' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Precision Charcoal Blueprint Plate */}
      <rect width="36" height="36" rx="7" fill="#1A1A19" />

      {/* Subtle Architectural Blueprint Grid */}
      <rect
        x="3.5"
        y="3.5"
        width="29"
        height="29"
        rx="4"
        stroke="#F5F4F0"
        strokeOpacity="0.24"
        strokeWidth="0.85"
      />
      <line
        x1="18"
        y1="4"
        x2="18"
        y2="32"
        stroke="#F5F4F0"
        strokeOpacity="0.16"
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />
      <line
        x1="4"
        y1="18"
        x2="32"
        y2="18"
        stroke="#F5F4F0"
        strokeOpacity="0.16"
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />

      {/* Crisp Tailored Collar / Blueprint Geometry Mark */}
      <path
        d="M8.5 11.5L13 8.5L18 19.5L23 8.5L27.5 11.5"
        stroke="#F5F4F0"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 11L18 23.5L24.5 11"
        stroke="#F5F4F0"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lower Blueprint Spec Datum Line + Precision Nodes */}
      <line
        x1="9.5"
        y1="27.5"
        x2="26.5"
        y2="27.5"
        stroke="#F5F4F0"
        strokeOpacity="0.85"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="27.5" r="1.15" fill="#F5F4F0" />
      <circle cx="18" cy="27.5" r="1.15" fill="#F5F4F0" />
      <circle cx="26.5" cy="27.5" r="1.15" fill="#F5F4F0" />
    </svg>
  );
}
