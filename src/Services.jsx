import {
  FaTruck,
  FaBoxes,
  FaCheckCircle,
  FaShieldAlt,
  FaClock,
  FaRoad,
  FaChartLine,
  FaArrowRight
} from 'react-icons/fa';
import './Services.css';
import './Services-refresh.css';

const services = [
  {
    number: '01',
    icon: FaTruck,
    image: '/img/servicos/transporte-rodoviario.png',
    imageAlt: 'Caminhão da União Transportes em uma rodovia ao entardecer',
    title: 'Transporte rodoviário',
    subtitle: 'Mobilidade eficiente por toda a região',
    description: 'Frota e rotas estratégicas conectando a Amazônia e o Centro-Oeste.',
    details: [
      { icon: FaRoad, title: 'Rotas estratégicas', text: 'BR-163 e principais corredores logísticos' },
      { icon: FaCheckCircle, title: 'Acompanhamento', text: 'Rastreamento da carga em tempo real' }
    ]
  },
  {
    number: '02',
    icon: FaBoxes,
    image: '/img/servicos/gestao-de-cargas.png',
    imageAlt: 'Profissional conferindo checklist ao lado de um caminhão da União Transportes',
    title: 'Gestão de cargas',
    subtitle: 'Mais visibilidade para sua operação',
    description: 'Controle integrado para acompanhar movimentações e apoiar decisões.',
    details: [
      { icon: FaChartLine, title: 'Relatórios', text: 'Visibilidade das operações e resultados' },
      { icon: FaCheckCircle, title: 'Controle preciso', text: 'Registro das movimentações da carga' }
    ]
  },
  {
    number: '03',
    icon: FaChartLine,
    image: '/img/servicos/armazenagem-distribuicao.png',
    imageAlt: 'Empilhadeira movimentando mercadorias para carregamento de caminhão em um armazém',
    title: 'Armazenagem e distribuição',
    subtitle: 'Estrutura para receber e distribuir',
    description: 'Processos padronizados para receber, controlar e distribuir cargas.',
    details: [
      { icon: FaCheckCircle, title: 'Gestão de estoque', text: 'Controle organizado de mercadorias' },
      { icon: FaShieldAlt, title: 'Segurança', text: 'Estruturas preparadas e monitoradas' }
    ]
  }
];

const assurances = [
  { icon: FaShieldAlt, label: 'Cargas seguradas' },
  { icon: FaClock, label: 'Prazos acompanhados' },
  { icon: FaCheckCircle, label: 'Rastreamento 24/7' }
];

function Services() {
  return (
    <section id="servicos" className="services services-v2">
      <div className="services-v2-glow" aria-hidden="true" />

      <div className="container services-v2-shell">
        <header className="services-v2-header">
          <div className="services-v2-copy">
            <span className="services-v2-eyebrow">Soluções integradas</span>
            <h2>A logística certa para cada etapa</h2>
            <p>Da coleta à entrega, conectamos transporte, gestão e estrutura para dar mais clareza à sua operação.</p>
          </div>

          <div className="services-assurances" aria-label="Compromissos da operação">
            {assurances.map(({ icon: Icon, label }) => (
              <div className="assurance-item" key={label}>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </header>

        <div className="services-v2-grid">
          {services.map(({ number, icon: Icon, image, imageAlt, title, subtitle, description, details }) => (
            <article className="service-v2-card" key={number}>
              <div className="service-v2-media">
                <img src={image} alt={imageAlt} loading="lazy" />
              </div>
              <div className="service-v2-content">
                <div className="service-v2-heading-row">
                  <span className="service-v2-icon"><Icon aria-hidden="true" /></span>
                  <div>
                    <h3>{title}</h3>
                    <p className="service-v2-subtitle">{subtitle}</p>
                  </div>
                </div>
                <p className="service-v2-description">{description}</p>

                <ul className="service-v2-details">
                  {details.map(({ icon: DetailIcon, title: detailTitle }) => (
                    <li key={detailTitle}>
                      <DetailIcon aria-hidden="true" />
                      <strong>{detailTitle}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <aside className="services-v2-cta">
          <div>
            <span className="services-v2-cta-label">Vamos conversar?</span>
            <h3>Encontre a solução para sua operação</h3>
            <p>Fale com a equipe e conte o que sua logística precisa.</p>
          </div>
          <a
            href="https://wa.me/5593992040474?text=Gostaria%20de%20solicitar%20uma%20consultoria%20para%20minha%20opera%C3%A7%C3%A3o%20log%C3%ADstica"
            target="_blank"
            rel="noopener noreferrer"
            className="services-v2-cta-button"
          >
            Solicitar atendimento <FaArrowRight aria-hidden="true" />
          </a>
        </aside>
      </div>
    </section>
  );
}

export default Services;
