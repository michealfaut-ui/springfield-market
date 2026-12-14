// Illustrations originales SPRINGFIELD MARKET (aucune image officielle reproduite).
const INK = '#1d1a2f';

export function LogoMark({ size = 54, className = 'logo-icon' }: { size?: number; className?: string }) {
  // Un donut-sac de courses : l'emblème de la marque.
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="54" r="44" fill="#7fd3f7" stroke={INK} strokeWidth="5" />
      <path d="M33 30 C33 8, 67 8, 67 30" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M33 30 C33 8, 67 8, 67 30" fill="none" stroke="#ff8a1f" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="57" r="31" fill="#f4b860" stroke={INK} strokeWidth="5" />
      <path d="M22 54 C24 36, 40 27, 52 27 C66 27, 79 37, 78 52 C77 58, 72 56, 70 61 C68 66, 63 62, 60 67 C56 72, 52 66, 47 69 C42 72, 40 65, 35 66 C30 67, 30 61, 26 61 C22 61, 21 58, 22 54 Z"
        fill="#ff7eb6" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <ellipse cx="50" cy="52" rx="10" ry="8" fill="#7fd3f7" stroke={INK} strokeWidth="4.5" />
      <g strokeWidth="4" strokeLinecap="round">
        <path d="M32 44 l4 -3" stroke="#ffd90f" /><path d="M62 37 l4 2" stroke="#fff" />
        <path d="M44 36 l-1 -4" stroke="#7ed957" /><path d="M68 49 l3 -3" stroke="#2a9fe0" />
        <path d="M30 55 l4 1" stroke="#fff" /><path d="M56 64 l3 -2" stroke="#ffd90f" />
      </g>
      <path d="M33 38 C37 33, 42 31, 46 31" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}

export function Logo({ size = 54 }: { size?: number }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo-text">
        <span className="l1">SPRINGFIELD</span>
        <span className="l2">MARKET</span>
      </span>
    </span>
  );
}

export function Cloud({ width = 220, style, className }: { width?: number; style?: React.CSSProperties; className?: string }) {
  return (
    <svg width={width} viewBox="0 0 220 110" style={style} className={className} aria-hidden="true">
      <path d="M40 92 C12 92, 8 62, 30 56 C26 30, 60 22, 72 40 C80 12, 128 10, 136 40 C150 24, 186 30, 182 58 C206 58, 210 92, 184 92 Z"
        fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M58 56 C62 46, 72 44, 80 48" fill="none" stroke="#c9ecfc" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function House({ x, base, w, h, wall, roof, door = '#ff8a1f' }: { x: number; base: number; w: number; h: number; wall: string; roof: string; door?: string }) {
  const top = base - h;
  return (
    <g stroke={INK} strokeWidth="4" strokeLinejoin="round">
      <rect x={x} y={top} width={w} height={h} fill={wall} />
      <path d={`M${x - 12} ${top + 2} L${x + w / 2} ${top - h * 0.55} L${x + w + 12} ${top + 2} Z`} fill={roof} />
      <rect x={x + w * 0.12} y={top + h * 0.22} width={w * 0.26} height={h * 0.26} fill="#c9ecfc" />
      <rect x={x + w * 0.62} y={top + h * 0.22} width={w * 0.26} height={h * 0.26} fill="#c9ecfc" />
      <rect x={x + w * 0.4} y={base - h * 0.44} width={w * 0.2} height={h * 0.44} fill={door} />
    </g>
  );
}

function Tree({ x, base, r = 26, c = '#3fae3a' }: { x: number; base: number; r?: number; c?: string }) {
  return (
    <g stroke={INK} strokeWidth="4">
      <rect x={x - 5} y={base - r * 1.6} width="10" height={r * 1.6} fill="#a86b3c" />
      <circle cx={x} cy={base - r * 1.9} r={r} fill={c} />
      <path d={`M${x - r * 0.5} ${base - r * 2.2} q ${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.2}`} fill="none" stroke="#9be27a" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** Grande scène de la bannière d'accueil : ciel, soleil, collines, ville, magasin. */
export function HeroScene() {
  return (
    <div className="hero-scene" aria-hidden="true">
      {/* Nuages qui dérivent */}
      <Cloud width={260} className="cloud-drift" style={{ position: 'absolute', top: '6%', left: 0, animationDuration: '70s', animationDelay: '-20s' }} />
      <Cloud width={180} className="cloud-drift" style={{ position: 'absolute', top: '24%', left: 0, animationDuration: '55s', animationDelay: '-42s', opacity: 0.95 }} />
      <Cloud width={320} className="cloud-drift" style={{ position: 'absolute', top: '38%', left: 0, animationDuration: '90s', animationDelay: '-5s', opacity: 0.9 }} />
      <Cloud width={150} className="cloud-drift" style={{ position: 'absolute', top: '14%', left: 0, animationDuration: '62s', animationDelay: '-58s' }} />

      <svg viewBox="1170 -15 240 240" className="hero-sun">
        {/* Soleil */}
        <g transform="translate(1290 105)">
          <g className="spin-slow">
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M-10 -78 L0 -112 L10 -78 Z" fill="#ffd90f" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle r="62" fill="#ffd90f" stroke={INK} strokeWidth="5" />
          <path d="M-34 -24 a40 40 0 0 1 30 -22" fill="none" stroke="#fff3a8" strokeWidth="8" strokeLinecap="round" />
        </g>

      </svg>
      <svg viewBox="0 270 1440 370" className="hero-land">
        {/* Tours de refroidissement au loin */}
        <g fill="#a9cfe0" stroke={INK} strokeWidth="3.5" opacity="0.9">
          <path d="M140 470 C150 420, 130 390, 138 350 L218 350 C226 390, 206 420, 216 470 Z" />
          <path d="M232 470 C240 430, 224 405, 230 372 L290 372 C296 405, 280 430, 288 470 Z" />
          <ellipse cx="178" cy="350" rx="40" ry="7" fill="#c9ecfc" />
          <ellipse cx="260" cy="372" rx="30" ry="6" fill="#c9ecfc" />
        </g>
        <g className="bob" fill="#fff" stroke={INK} strokeWidth="3" opacity="0.9">
          <circle cx="182" cy="322" r="16" /><circle cx="198" cy="300" r="12" /><circle cx="214" cy="282" r="9" />
        </g>

        {/* Colline arrière */}
        <path d="M0 470 Q 220 410 440 455 T 880 445 T 1440 450 V640 H0 Z" fill="#9be27a" stroke={INK} strokeWidth="5" />

        {/* Château d'eau */}
        <g stroke={INK} strokeWidth="4" strokeLinecap="round">
          <path d="M1150 470 L1166 380 M1222 470 L1206 380 M1186 470 L1186 380 M1158 430 L1214 430" fill="none" />
          <rect x="1140" y="320" width="92" height="64" rx="12" fill="#ff7eb6" />
          <path d="M1136 322 Q1186 282 1236 322 Z" fill="#e8412c" strokeLinejoin="round" />
          <text x="1186" y="364" textAnchor="middle" fontFamily="var(--font-luckiest), Arial Black" fontSize="30" fill="#ffd90f" stroke={INK} strokeWidth="1.5" paintOrder="stroke">SM</text>
        </g>

        {/* Maisons */}
        <House x={330} base={505} w={92} h={70} wall="#fff3a8" roof="#e8412c" />
        <House x={455} base={500} w={70} h={58} wall="#c9ecfc" roof="#b388ff" door="#ffd90f" />
        <House x={940} base={500} w={80} h={62} wall="#ffd9a8" roof="#2a9fe0" />
        <House x={1050} base={506} w={64} h={52} wall="#ffe1ef" roof="#ff8a1f" door="#7ed957" />
        <House x={40} base={515} w={86} h={66} wall="#ffd9a8" roof="#3fae3a" door="#e8412c" />

        {/* Colline avant */}
        <path d="M0 545 Q 320 500 640 532 T 1440 520 V640 H0 Z" fill="#7ed957" stroke={INK} strokeWidth="5" />

        {/* Le magasin SPRINGFIELD MARKET */}
        <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
          <rect x="570" y="430" width="300" height="140" fill="#ffd90f" />
          <rect x="586" y="396" width="268" height="44" rx="10" fill="#fff" />
          <text x="720" y="428" textAnchor="middle" fontFamily="var(--font-luckiest), Arial Black" fontSize="28" fill="#ff8a1f" stroke={INK} strokeWidth="1.5" paintOrder="stroke">SPRINGFIELD MARKET</text>
          {/* Auvent rayé */}
          <path d="M556 450 H884 L870 486 H570 Z" fill="#e8412c" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M${572 + i * 40} 450 h20 l-2 36 h-20 Z`} fill="#fff" strokeWidth="0" />
          ))}
          <path d="M556 450 H884 L870 486 H570 Z" fill="none" />
          <path d={Array.from({ length: 8 }).map((_, i) => `M${570 + i * 37.5} 486 q18.75 16 37.5 0`).join(' ')} fill="#e8412c" />
          <rect x="595" y="500" width="90" height="56" fill="#c9ecfc" />
          <rect x="755" y="500" width="90" height="56" fill="#c9ecfc" />
          <rect x="698" y="498" width="44" height="72" fill="#2a9fe0" />
          <circle cx="734" cy="536" r="3.5" fill={INK} />
        </g>
        {/* Donut géant sur le toit */}
        <g transform="translate(720 368)" className="bob">
          <circle r="34" fill="#f4b860" stroke={INK} strokeWidth="5" />
          <path d="M-30 -4 C-28 -24 -12 -32 2 -32 C18 -32 31 -20 30 -4 C28 6 22 2 18 10 C14 16 8 8 2 14 C-4 18 -8 10 -14 12 C-22 14 -24 6 -30 -4 Z" fill="#ff7eb6" stroke={INK} strokeWidth="4" />
          <circle r="10" fill="#7fd3f7" stroke={INK} strokeWidth="4" />
          <g strokeWidth="4" strokeLinecap="round"><path d="M-18 -16 l4 -3" stroke="#ffd90f" /><path d="M12 -22 l4 2" stroke="#fff" /><path d="M18 -6 l3 -3" stroke="#7ed957" /></g>
        </g>

        <Tree x={250} base={540} r={30} />
        <Tree x={520} base={545} r={24} c="#5bc24a" />
        <Tree x={920} base={542} r={28} />
        <Tree x={1340} base={535} r={34} c="#5bc24a" />
        <Tree x={1260} base={530} r={22} />

        {/* Route */}
        <rect x="-10" y="582" width="1460" height="70" fill="#5d5a73" stroke={INK} strokeWidth="5" />
        <path d="M0 615 H1440" stroke="#ffd90f" strokeWidth="6" strokeDasharray="40 30" />
      </svg>

      <DeliveryVan />
    </div>
  );
}

export function DeliveryVan() {
  return (
    <div className="van-wrap" aria-hidden="true">
      <svg viewBox="0 0 200 110" className="van">
        <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
          <path d="M10 80 V30 a10 10 0 0 1 10 -10 H120 V80 Z" fill="#ff8a1f" />
          <path d="M120 36 H158 L186 62 V80 H120 Z" fill="#ffd90f" />
          <path d="M128 44 H154 L172 62 H128 Z" fill="#c9ecfc" />
          <rect x="22" y="34" width="86" height="32" rx="8" fill="#fff" />
          <text x="65" y="58" textAnchor="middle" fontFamily="var(--font-luckiest), Arial Black" fontSize="20" fill="#e8412c" stroke="none">SM 🍩</text>
          <circle cx="48" cy="84" r="15" fill="#3a3750" /><circle cx="48" cy="84" r="5" fill="#fff" />
          <circle cx="150" cy="84" r="15" fill="#3a3750" /><circle cx="150" cy="84" r="5" fill="#fff" />
          <rect x="182" y="66" width="10" height="8" rx="2" fill="#fff3a8" />
        </g>
        <g className="puffs" fill="#fff" stroke={INK} strokeWidth="3">
          <circle cx="4" cy="76" r="5" /><circle cx="-8" cy="70" r="7" />
        </g>
      </svg>
    </div>
  );
}

export function Starburst({ color = '#e8412c', children }: { color?: string; children: React.ReactNode }) {
  const pts = Array.from({ length: 24 }).map((_, i) => {
    const r = i % 2 === 0 ? 48 : 38;
    const a = (Math.PI * 2 * i) / 24;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <div className="starburst">
      <svg viewBox="0 0 100 100"><polygon points={pts} fill={color} stroke={INK} strokeWidth="4" strokeLinejoin="round" /></svg>
      <span>{children}</span>
    </div>
  );
}

export function EmptyCartArt({ size = 160 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="84" r="66" fill="#c9ecfc" stroke={INK} strokeWidth="4" />
      <g stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M30 50 H46 L58 108 H118 L128 66 H50" fill="#ffd90f" />
        <circle cx="66" cy="124" r="8" fill="#fff" /><circle cx="110" cy="124" r="8" fill="#fff" />
      </g>
      <g stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M76 82 q4 -5 8 0" /><path d="M96 82 q4 -5 8 0" /><path d="M82 96 q8 -6 16 0" />
      </g>
      <text x="122" y="40" fontFamily="var(--font-luckiest), Arial Black" fontSize="26" fill="#ff8a1f" stroke={INK} strokeWidth="1.2">?!</text>
    </svg>
  );
}

export function FooterHills() {
  return (
    <svg className="footer-hills" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 90 V50 Q 180 10 360 45 T 720 40 T 1080 35 T 1440 45 V90 Z" fill="#1d1a2f" />
      <path d="M0 52 Q 180 12 360 47 T 720 42 T 1080 37 T 1440 47" fill="none" stroke="#7ed957" strokeWidth="6" />
    </svg>
  );
}

/** Illustration de la bannière promo : boîte de donuts qui saute. */
export function PromoArt() {
  return (
    <svg viewBox="0 0 300 240" style={{ width: '100%', maxWidth: 340, justifySelf: 'center' }} aria-hidden="true">
      <g className="bob">
        <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
          <path d="M40 120 L150 90 L260 120 L150 150 Z" fill="#fff3a8" />
          <path d="M40 120 V190 L150 222 V150 Z" fill="#ffd90f" />
          <path d="M260 120 V190 L150 222 V150 Z" fill="#f5c400" />
          <path d="M40 120 L20 70 L130 40 L150 90 Z" fill="#fff" />
          <text x="86" y="186" fontFamily="var(--font-luckiest), Arial Black" fontSize="26" fill="#e8412c" stroke={INK} strokeWidth="1" transform="rotate(16 86 186)">SM</text>
        </g>
        {[[110, 108, '#ff7eb6'], [160, 98, '#a86b3c'], [205, 112, '#7fd3f7']].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="4">
            <ellipse rx="30" ry="14" fill="#f4b860" />
            <ellipse rx="26" ry="11" cy="-3" fill={c as string} />
            <ellipse rx="8" ry="4" cy="-3" fill="#fff3a8" />
          </g>
        ))}
      </g>
      <g fill="#fff" stroke={INK} strokeWidth="3">
        <path d="M262 40 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6 Z" />
        <path d="M30 20 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 Z" />
      </g>
    </svg>
  );
}
