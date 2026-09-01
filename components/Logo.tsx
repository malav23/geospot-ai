import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 ${className}`} aria-label="GeoSpot home">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <path
          d="M15 2.5c-5.2 0-9.5 4.2-9.5 9.4 0 6.9 8.2 14.8 8.6 15.1a1.3 1.3 0 0 0 1.8 0c.4-.3 8.6-8.2 8.6-15.1 0-5.2-4.3-9.4-9.5-9.4Z"
          fill="url(#g)"
          stroke="#fff"
          strokeWidth="1.6"
        />
        <circle cx="15" cy="12" r="3.6" fill="#0a0818" />
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fe03c" />
            <stop offset="1" stopColor="#6cb928" />
          </linearGradient>
        </defs>
      </svg>
      <span className="display text-[1.35rem] leading-none tracking-tight">
        Geo<span className="text-lime-400">Spot</span>
      </span>
    </Link>
  );
}
