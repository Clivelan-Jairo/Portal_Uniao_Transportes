import { Link } from 'react-router-dom';

function HeroSection() {
  return (
    <section id="inicio" className="hero" aria-label="Seção inicial">
      <div className="hero-overlay" />
      <div className="hero-inner container">
        <div className="hero-content">
          <span className="hero-eyebrow">União Transportes <span aria-hidden="true">•</span> Pará ao Brasil</span>
          <h1>Transportando com<br/><strong>Segurança e Responsabilidade</strong></h1>
          <p className="hero-sub">Logística eficiente conectando o Pará ao Brasil</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/rastreio" aria-label="Ir para rastreamento">Rastreamento</Link>
            <Link className="btn btn-ghost" to="/contato" aria-label="Falar com a União Transportes">Fale com a equipe</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
