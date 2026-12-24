interface TraceBoxLogoProps {
  size?: number;
  className?: string;
}

export function TraceBoxLogo({ size = 26, className = '' }: TraceBoxLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="32" height="32" rx="7" fill="#D9480F" />
      <rect x="4.5" y="4.5" width="23" height="23" rx="4.5" fill="#141413" />
      <path
        d="M7.5 17H11.5L14 11L17 21.5L19.5 15.5H21.5"
        stroke="#F6F5F0"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.2" cy="15.5" r="2.1" fill="#D9480F" />
    </svg>
  );
}
