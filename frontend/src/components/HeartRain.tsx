import { Heart } from 'lucide-react';

interface HeartParticle {
  id: number;
  left: number;
  delay: number;
  duration: number;
  scale: number;
  hue: number;
}

const HEART_PARTICLES: HeartParticle[] = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  delay: -(Math.random() * 8),
  duration: 8 + Math.random() * 6,
  scale: 0.8 + Math.random() * 0.6,
  hue: 320 + Math.random() * 40,
}));

export function HeartRain() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {HEART_PARTICLES.map((heart) => (
        <Heart
          key={heart.id}
          className="heart-particle"
          style={{
            left: `${heart.left}%`,
            animationDelay: `${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
            color: `hsl(${heart.hue}, 85%, 70%)`,
            '--scale': heart.scale,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
