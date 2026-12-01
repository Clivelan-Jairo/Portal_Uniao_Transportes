import React, { useEffect, useRef } from 'react';
import './ClientCarousel.css';

// Logos reais colocadas em `public/img/clientes/` (adicionados pelo usuário)
const logos = [
  '/img/clientes/logo1.png',
  '/img/clientes/logo2.png',
  '/img/clientes/logo3.png',
  '/img/clientes/logo4.png',
  '/img/clientes/logo5.png',
  '/img/clientes/logo6.png',
  '/img/clientes/logo7.png',
  '/img/clientes/logo8.png',
  '/img/clientes/logo9.png',
  '/img/clientes/logo10.png',
  '/img/clientes/logo11.png',
];

export default function ClientCarousel({ items = logos, speed = 36 }) {
  // speed: pixels per second
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const rafRef = useRef(null);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const allItems = [...items, ...items]; // duplicate for seamless loop

  useEffect(() => {
    const track = trackRef.current;
    const container = containerRef.current;
    if (!track || !container) return;

    if (reducedMotion) {
      track.style.transform = 'translateX(0)';
      return;
    }

    let lastTime = performance.now();
    let offset = 0;

    const getSingleWidth = () => track.scrollWidth / 2 || 0;

    const step = (time) => {
      const singleWidth = getSingleWidth();
      if (!singleWidth) {
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      const delta = time - lastTime;
      lastTime = time;
      // always advance (no pause on hover) so loop is smooth
      offset += (speed * delta) / 1000;
      if (offset >= singleWidth) offset = offset - singleWidth;
      track.style.transform = `translateX(${-offset}px)`;
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    const onResize = () => {
      // re-evaluate immediately to avoid jumps
      lastTime = performance.now();
      // no need to adjust offset; the logic wraps by singleWidth
    };

    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [items, speed, reducedMotion]);

  return (
    <section className="clients-carousel" aria-labelledby="clients-title">
      <div className="clients-heading">
        <h2 id="clients-title">Empresas que confiam na União</h2>
        <p>Relações de confiança que movem negócios e conectam regiões.</p>
      </div>
      <div className={`clients-marquee${reducedMotion ? ' clients-marquee-static' : ''}`} ref={containerRef}>
        <div className="carousel-track" ref={trackRef}>
          {allItems.map((src, i) => (
            <div className="carousel-item" key={`${src}:${i}`} aria-hidden={i >= items.length ? 'true' : undefined}>
              <img src={src} alt={i >= items.length ? '' : `Logo de cliente ${i + 1}`} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
