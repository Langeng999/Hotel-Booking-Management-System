import { useState } from 'react'

function FallingLotus({ count = 20 }) {
  const [flowers] = useState(() =>
    Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      size: 12 + Math.random() * 16,
      duration: 9 + Math.random() * 10,
      delay: -Math.random() * 19,
      drift: Math.random() * 160 - 80,
    }))
  )

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <style>{`
        .lotus-flake { position: absolute; top: -40px; opacity: 0.8;
          animation: lotus-fall linear infinite; }
        @keyframes lotus-fall {
          to { transform: translate(var(--drift), 110vh) rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) { .lotus-flake { display: none; } }
      `}</style>

      {flowers.map((f, i) => (
        <span
          key={i}
          className="lotus-flake"
          style={{
            left: `${f.left}%`,
            fontSize: f.size,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--drift': `${f.drift}px`,
          }}
        >
          🪷
        </span>
      ))}
    </div>
  )
}

export default FallingLotus