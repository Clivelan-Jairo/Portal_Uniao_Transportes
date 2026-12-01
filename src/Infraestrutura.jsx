import './Infraestrutura.css';
import './Infraestrutura-refresh.css';

function Infraestrutura() {
  // 5 imagens para infraestrutura
  const imagens = [
    {
      id: 1,
      title: 'Unidade Santarém',
      src: '/img/infraestrutura/filial-santarem.jpg'
    },
    {
      id: 2,
      title: 'Unidade 3 Corações',
      src: '/img/infraestrutura/filial-3c.jpg'
    },
    {
      id: 3,
      title: 'Unidade Belém',
      src: '/img/infraestrutura/filial-belem.jpg'
    },
    {
      id: 4,
      title: 'Unidade Novo Progresso',
      src: '/img/infraestrutura/filial-novo-progresso.png'
    },
    {
      id: 5,
      title: 'Unidade Sinop',
      src: '/img/infraestrutura/filial-sinop.webp'
    }
  ];

  return (
    <section className="infraestrutura">
      {/* Header */}
      <div className="infraestrutura-header">
        <div className="infraestrutura-bg"></div>
        <div className="infraestrutura-noise"></div>
        
        <div className="infraestrutura-header-content">
          <h1>Infraestrutura e unidades</h1>
          <p>Conheça nossas unidades e a estrutura por trás de cada entrega.</p>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="infraestrutura-container">
        {/* Vídeo YouTube */}
        <div className="video-section">
          <h2>Vídeo Institucional</h2>
            <div className="video-card">
              <div className="video-intro">
                <span className="video-kicker">Por dentro da União</span>
                <h3>Conheça nossa operação de perto</h3>
                <p className="video-lead">Uma visão das nossas unidades e da rotina que conecta as operações dos nossos clientes.</p>
              </div>

              <div className="video-content">
                <div className="video-wrapper">
                  <iframe
                    src="https://www.youtube.com/embed/wYhvOBkS9Ys"
                    title="Vídeo Institucional - União Transportes"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            </div>
        </div>

        {/* 5 Imagens lado a lado */}
        <div className="imagens-section">
          <h2>Unidades operacionais</h2>
          <div className="imagens-grid">
            {imagens.map((img) => (
              <div key={img.id} className="imagem-card">
                <img src={img.src} alt={img.title} loading="lazy" />
                <h3>{img.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Infraestrutura;
