import { useMemo } from 'react';

interface SkyProps {
  daylight: number; // 1 = full day, 0 = full night
}

const STAR_COUNT = 80;

// Small seeded random generator so the stars stay in the same spots every render
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function Sky({ daylight }: SkyProps) {
  const stars = useMemo(() => {
    const random = mulberry32(47300);
    return Array.from({ length: STAR_COUNT }, (_, i) => ({
      id: i,
      left: random() * 100, // % across the screen
      top: random() * 55, // stars stay in the upper part of the screen
      size: 1 + random() * 2, // px
      delay: random() * 4, // seconds
      duration: 2 + random() * 3, // seconds
    }));
  }, []);

  // Stars start appearing at dusk and are fully visible at night
  const starOpacity = clamp(1 - daylight * 1.6);
  const moonOpacity = clamp(1 - daylight * 1.3);

  return (
    <div className="sky" aria-hidden="true">
      <div className="moonlight" style={{ opacity: moonOpacity }} />

      <div className="stars" style={{ opacity: starOpacity }}>
        {stars.map((star) => (
          <span
            key={star.id}
            className="star"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="moon" style={{ opacity: moonOpacity }} />
    </div>
  );
}

export default Sky;