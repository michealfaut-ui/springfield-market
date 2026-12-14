// Jeu d'icônes maison au trait épais, style cartoon.
const P: Record<string, React.ReactNode> = {
  cart: (<><path d="M2.5 3.5h3l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5l1.6-6.8H6.6" /><circle cx="10" cy="20.2" r="1.6" /><circle cx="17.5" cy="20.2" r="1.6" /></>),
  bag: (<><path d="M5 8h14l-1 12.2a1.6 1.6 0 0 1-1.6 1.4H7.6A1.6 1.6 0 0 1 6 20.2L5 8Z" /><path d="M8.8 10V6.6a3.2 3.2 0 0 1 6.4 0V10" /></>),
  truck: (<><path d="M2.5 6.5h11v9.5h-11z" /><path d="M13.5 9.5h4l3.5 3.6v2.9h-7.5" /><circle cx="6.5" cy="17.8" r="2" /><circle cx="17" cy="17.8" r="2" /></>),
  phone: (<path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 5.2 5.2l1.4-2.1 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5C9.6 19 5 14.4 4.5 6.2A2.5 2.5 0 0 1 5 3.5Z" />),
  star: (<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 16.9l-5.4 2.9 1-6.1-4.4-4.3 6.1-.8L12 3Z" />),
  heart: (<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" />),
  plus: (<path d="M12 5v14M5 12h14" />),
  minus: (<path d="M5 12h14" />),
  trash: (<><path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 12.5a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4L18 7" /><path d="M10 11v6M14 11v6" /></>),
  search: (<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>),
  check: (<path d="m4.5 12.5 5 5 10-11" />),
  menu: (<path d="M4 7h16M4 12h16M4 17h16" />),
  close: (<path d="M6 6l12 12M18 6 6 18" />),
  donut: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" /><path d="M8 6.5l.8 1.2M15.5 6l-.5 1.4M17.8 11.5l-1.3.4M7 15l1.2-.7M14.5 17.4l-.4-1.3" /></>),
  gift: (<><rect x="3.5" y="8.5" width="17" height="4" rx="1" /><path d="M5 12.5v8h14v-8M12 8.5v12" /><path d="M12 8.5S10.8 4 8.2 4.4C6.4 4.7 6.7 8.5 12 8.5Zm0 0s1.2-4.5 3.8-4.1c1.8.3 1.5 4.1-3.8 4.1Z" /></>),
  shield: (<><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.3 2.3 4.2-4.6" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  chart: (<><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></>),
  box: (<><path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" /><path d="m4 7.2 8 4.3 8-4.3M12 11.5V21" /></>),
  tag: (<><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0l-8.3-8.3Z" /><circle cx="8" cy="8" r="1.6" /></>),
  users: (<><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M15.5 5.2a3.3 3.3 0 0 1 0 6.5M18 14.8c2 .6 3.2 2.3 3.5 5.2" /></>),
  settings: (<><circle cx="12" cy="12" r="3" /><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5" /></>),
  telegram: (<><circle cx="12" cy="12" r="9.5" /><path d="m6.5 11.6 10-4-1.7 9.2-3.4-2.7-1.9 1.9.2-3.1 4.4-4-5.5 3.4-2.1-.7Z" /></>),
  send: (<path d="M21 3.5 3 10.8l6.8 2.6L21 3.5Zm0 0-6.9 17-4.3-7.6" />),
  logout: (<><path d="M14 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h8" /><path d="M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5" /></>),
  home: (<><path d="M3.5 11 12 4l8.5 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5.5h4V20" /></>),
  eye: (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>),
  edit: (<><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>),
  image: (<><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><circle cx="9" cy="9.5" r="1.8" /><path d="m3.5 17 5-4.5 4 3.5 3-2.5 5 4" /></>),
  folder: (<path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-12Z" />),
  arrow: (<path d="M4 12h15M13 6l6 6-6 6" />),
  back: (<path d="M20 12H5M11 6l-6 6 6 6" />),
  pin: (<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></>),
  note: (<><path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20V3.5Z" /><path d="M9 11h7M9 14.5h7M9 18h4" /></>),
  money: (<><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.8" /><path d="M6 9.5v5M18 9.5v5" /></>),
  external: (<><path d="M14 4.5h5.5V10M19.5 4.5 11 13" /><path d="M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10" /></>),
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 22, stroke = 2.6, className, style }: {
  name: string; size?: number; stroke?: number; className?: string; style?: React.CSSProperties;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true">
      {P[name] ?? P.star}
    </svg>
  );
}
