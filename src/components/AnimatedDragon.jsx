import { useEffect, useState } from 'react';
import { dragonSlideFor } from '../data/dragonSlides.js';

/** The player's current dragon (species + stage) breathing/blinking:
 *  idle → breath → idle → blink loop. Static first frame under reduced motion. */
export default function AnimatedDragon({ species, stageId, className, style, alt = '' }) {
  const slide = dragonSlideFor(species, stageId);
  const breath = slide.idle.replace('-idle', '-breath');
  const frames = [slide.idle, breath, slide.idle, slide.blink];
  const delays = [2000, 900, 900, 180];
  const [fi, setFi] = useState(0);

  useEffect(() => {
    frames.slice(1).forEach((src) => { const img = new Image(); img.src = src; });
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let alive = true;
    let timer;
    let i = 0;
    const tick = () => {
      if (!alive) return;
      setFi(i % frames.length);
      timer = setTimeout(() => { i += 1; tick(); }, delays[i % delays.length]);
    };
    tick();
    return () => { alive = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide.idle]);

  return <img className={className} style={style} src={frames[fi]} alt={alt} decoding="async" aria-hidden={alt === '' ? 'true' : undefined} />;
}
