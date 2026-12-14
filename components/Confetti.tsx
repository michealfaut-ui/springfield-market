'use client';
import { useEffect, useState } from 'react';

const COLORS = ['#ffd90f', '#7fd3f7', '#ff8a1f', '#ff7eb6', '#7ed957', '#e8412c'];

export function Confetti() {
  const [pieces, setPieces] = useState<{ left: number; delay: number; dur: number; color: string; rot: number }[]>([]);
  useEffect(() => {
    setPieces(Array.from({ length: 70 }, () => ({
      left: Math.random() * 100, delay: Math.random() * 1.2, dur: 2.4 + Math.random() * 2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)], rot: Math.random() * 360,
    })));
    const t = setTimeout(() => setPieces([]), 6000);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      {pieces.map((p, i) => (
        <span key={i} className="confetti-piece" style={{
          left: `${p.left}vw`, background: p.color, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, rotate: `${p.rot}deg`,
        }} />
      ))}
    </>
  );
}
