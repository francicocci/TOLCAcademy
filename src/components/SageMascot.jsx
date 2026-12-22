import { useEffect, useState } from 'react';

const MASCOT_SRCS = {
  idle: './assets/sprites/mascot-idle.webp',
  blink: './assets/sprites/mascot-blink.webp',
  explain: './assets/sprites/mascot-explain.webp',
  cheer: './assets/sprites/mascot-cheer.webp',
  think: './assets/sprites/mascot-think.webp',
  oops: './assets/sprites/mascot-oops.webp',
};

/** Sage Scholar mascot tutor — swaps between expressive poses and gently blinks on idle. */
export default function SageMascot({ pose = 'idle', className = '', alt = '' }) {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (pose !== 'idle') { setBlinking(false); return undefined; }
    const blinkImg = new Image();
    blinkImg.src = MASCOT_SRCS.blink;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    let alive = true;
    let t;
    const loop = () => {
      if (!alive) return;
      setBlinking(false);
      t = setTimeout(() => {
        if (!alive) return;
        setBlinking(true);
        t = setTimeout(loop, 190);
      }, 2600);
    };
    loop();
    return () => { alive = false; clearTimeout(t); };
  }, [pose]);

  const src = pose === 'idle' && blinking ? MASCOT_SRCS.blink : (MASCOT_SRCS[pose] || MASCOT_SRCS.idle);
  return <img className={`sage-mascot ${className}`.trim()} src={src} alt={alt} decoding="async" aria-hidden={alt === '' ? 'true' : undefined} />;
}
