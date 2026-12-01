import { useEffect, useRef, useState } from 'react';
import cidadesPA from './data/cidades_pa.json';
import cidadesMT from './data/cidades_mt.json';
import './OurNumbers.css';

const stats = [
  { value: 22, suffix: '', label: 'veículos na frota' },
  { value: 51, suffix: '', label: 'colaboradores' },
  { value: 8, suffix: ' anos', label: 'de experiência' },
  { value: 2500, suffix: '+', label: 'entregas por mês' },
  { value: new Set([...cidadesPA, ...cidadesMT]).size, suffix: '', label: 'localidades atendidas' },
  { value: 2360, suffix: ' km', label: 'rotas percorridas*' },
];

function CountUp({ value, active, cycle }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setCount(value);
      return undefined;
    }

    let frame;
    const start = performance.now();
    const duration = 1900;
    setCount(0);
    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [active, cycle, value]);

  return new Intl.NumberFormat('pt-BR').format(count);
}

export default function OurNumbers() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      setCycle(1);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        setCycle((current) => current + 1);
      } else {
        setIsVisible(false);
      }
    // A seção pode ser mais alta que a área visível em celulares. Um limiar
    // percentual maior pode impedir que a animação seja ativada nesses casos.
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={`our-numbers${isVisible ? ' is-visible' : ''}`} ref={sectionRef} aria-labelledby="our-numbers-title">
      <div className="our-numbers-pattern" aria-hidden="true" />
      <div className="our-numbers-inner">
        <header className="our-numbers-heading">
          <div className="our-numbers-heading-copy">
            <h2 id="our-numbers-title">Nossos números</h2>
          </div>
        </header>
        <div className="our-numbers-grid">
          {stats.map((stat, index) => (
            <article className="number-card" key={stat.label} style={{ '--card-index': index }}>
              <span className="number-card-value" aria-label={`${stat.value}${stat.suffix} ${stat.label}`}>
                <span className="number-card-count"><CountUp value={stat.value} active={isVisible} cycle={cycle} /></span>
                {stat.suffix && <span className={`number-card-unit${stat.suffix === '+' ? ' number-card-unit-plus' : ''}`}>{stat.suffix}</span>}
              </span>
              <h3>{stat.label}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
