import { site } from '@/content/site';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Illustrated placeholder avatar (pit-wall headset, hoodie, night-race backdrop).
 * Set `site.avatar` to an image in /public to swap it for a real illustration or photo.
 */
export default function Avatar({ className }: { className?: string }) {
  if (site.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className={className} src={`${basePath}${site.avatar}`} alt={`Illustration of ${site.name}`} width={480} height={560} />
    );
  }

  return (
    <svg className={className} viewBox="0 0 480 560" role="img" aria-label={`Illustrated avatar of ${site.name} wearing a pit wall headset`}>
      <defs>
        <linearGradient id="av-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--surface-3)" />
          <stop offset="1" stopColor="var(--surface)" />
        </linearGradient>
        <radialGradient id="av-glow" cx="0.75" cy="0.15" r="0.7">
          <stop offset="0" stopColor="var(--red)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--red)" stopOpacity="0" />
        </radialGradient>
        <clipPath id="av-clip">
          <rect width="480" height="560" rx="22" />
        </clipPath>
      </defs>
      <g clipPath="url(#av-clip)">
        <rect width="480" height="560" fill="url(#av-bg)" />
        <rect width="480" height="560" fill="url(#av-glow)" />
        {/* telemetry lines in the back */}
        <g stroke="var(--line-strong)" strokeWidth="1" fill="none">
          <path d="M0 140 L60 130 L110 150 L170 100 L230 120 L300 70 L360 90 L420 40 L480 55" />
          <path d="M0 210 L80 200 L140 215 L200 185 L260 195 L330 160 L400 175 L480 140" strokeDasharray="4 6" />
        </g>
        {/* start lights */}
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={300 + i * 30} cy={48} r={9} fill="var(--red)" opacity={0.85 - i * 0.12} />
          ))}
        </g>

        {/* shoulders / hoodie */}
        <path d="M70 560 C80 450 150 400 240 400 C330 400 400 450 410 560 Z" fill="var(--text)" opacity="0.92" />
        <path d="M200 402 L240 470 L280 402" fill="none" stroke="var(--bg)" strokeWidth="6" strokeLinejoin="round" />
        <rect x="150" y="470" width="34" height="8" rx="2" fill="var(--green)" />
        {/* neck */}
        <path d="M212 352 L212 404 Q240 420 268 404 L268 352 Z" fill="#b07a55" />
        {/* head */}
        <ellipse cx="240" cy="290" rx="78" ry="92" fill="#c58c63" />
        {/* ears */}
        <ellipse cx="162" cy="298" rx="13" ry="20" fill="#b07a55" />
        <ellipse cx="318" cy="298" rx="13" ry="20" fill="#b07a55" />
        {/* hair */}
        <path
          d="M160 278 C150 200 200 175 248 178 C300 180 334 210 326 280 C318 250 300 232 270 228 C240 236 205 230 180 240 C170 250 165 262 160 278 Z"
          fill="#17110d"
        />
        {/* brows + eyes */}
        <path d="M200 272 Q214 264 228 270 M252 270 Q266 264 280 272" stroke="#17110d" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="214" cy="292" r="5.5" fill="#17110d" />
        <circle cx="266" cy="292" r="5.5" fill="#17110d" />
        {/* nose + smile */}
        <path d="M240 296 Q236 318 244 322" stroke="#8f5f40" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M220 340 Q240 354 262 340" stroke="#5b2e1d" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* headset */}
        <path d="M150 300 C145 190 335 190 330 300" fill="none" stroke="#1a1d22" strokeWidth="12" strokeLinecap="round" />
        <rect x="136" y="276" width="30" height="54" rx="12" fill="#1a1d22" />
        <rect x="314" y="276" width="30" height="54" rx="12" fill="#1a1d22" />
        <rect x="140" y="292" width="4" height="22" rx="2" fill="var(--red)" />
        <path d="M150 328 C160 360 190 368 214 352" fill="none" stroke="#1a1d22" strokeWidth="5" strokeLinecap="round" />
        <circle cx="216" cy="351" r="6" fill="#1a1d22" />

        {/* name tag */}
        <g fontFamily="var(--font-m), monospace" fontSize="13" letterSpacing="2">
          <rect x="24" y="500" width="136" height="34" rx="6" fill="var(--bg)" stroke="var(--line-strong)" />
          <text x="40" y="522" fill="var(--text)">
            NO · P1
          </text>
        </g>
      </g>
    </svg>
  );
}
