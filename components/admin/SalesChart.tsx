'use client';
import { useState } from 'react';
import { formatPrice } from '@/lib/format';

type Point = { date: string; revenue: number; orders: number };

export function SalesChart({ data, currency }: { data: Point[]; currency: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 720, H = 240, pl = 8, pr = 8, pt = 16, pb = 28;
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const step = (W - pl - pr) / data.length;
  const bw = Math.max(4, step - 4);
  const y = (v: number) => pt + (H - pt - pb) * (1 - v / max);
  const every = Math.ceil(data.length / 8);
  const h = hover !== null ? data[hover] : null;
  const label = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Chiffre d’affaires par jour">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pl} x2={W - pr} y1={y(max * f)} y2={y(max * f)} stroke="#1d1a2f" strokeOpacity=".08" strokeWidth="1" />
        ))}
        <line x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} stroke="#1d1a2f" strokeOpacity=".35" strokeWidth="2" />
        {data.map((d, i) => {
          const x = pl + i * step + (step - bw) / 2;
          const top = y(d.revenue);
          const hh = H - pb - top;
          return (
            <g key={d.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onTouchStart={() => setHover(i)}>
              <rect x={pl + i * step} y={pt} width={step} height={H - pt - pb} fill="transparent" />
              {d.revenue > 0 && (
                <path className="bar" fill={hover === i ? '#e8690a' : '#ff8a1f'}
                  d={`M${x} ${H - pb} V${top + Math.min(4, hh)} q0 -4 4 -4 h${bw - 8} q4 0 4 4 V${H - pb} Z`} />
              )}
              {((i % every === 0 && data.length - 1 - i >= every / 2) || i === data.length - 1) && (
                <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#4a4660">{label(d.date)}</text>
              )}
            </g>
          );
        })}
      </svg>
      {h && (
        <div style={{
          position: 'absolute', top: 0, left: `${((pl + (hover! + 0.5) * step) / W) * 100}%`, transform: 'translateX(-50%)',
          background: '#1d1a2f', color: '#fff', padding: '6px 10px', borderRadius: 10, fontSize: '.85rem', fontWeight: 800, pointerEvents: 'none', whiteSpace: 'nowrap',
        }}>
          {label(h.date)} · {formatPrice(h.revenue, currency)} · {h.orders} cmd
        </div>
      )}
    </div>
  );
}
