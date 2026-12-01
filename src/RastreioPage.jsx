import { useState, useRef } from 'react';
import './RastreioPage.css';

function RastreioPage() {
  const [cnpjdest, setCnpjdest] = useState('');
  const [numeroNota, setNumeroNota] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultHtml, setResultHtml] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [resultSuccess, setResultSuccess] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [formError, setFormError] = useState('');
  const iframeRef = useRef(null);

  const handleLimpar = () => {
    setCnpjdest('');
    setNumeroNota('');
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (cnpjdest.trim() === '') {
      setFormError('Informe o CPF ou CNPJ do destinatário.');
      return;
    }

    if (numeroNota.trim() === '') {
      setFormError('Informe pelo menos uma nota fiscal.');
      return;
    }

    // Sanitiza documento (CPF/CNPJ) e valida comprimento permitido
    const docClean = cnpjdest.replace(/\D/g, '');
    if (docClean.length !== 11 && docClean.length !== 14) {
      setFormError('O documento precisa ter 11 dígitos (CPF) ou 14 dígitos (CNPJ).');
      return;
    }

    // Normaliza o campo de notas: remove linhas vazias e trims
    const nrClean = numeroNota
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .join('\n');
    if (nrClean === '') {
      setFormError('Informe pelo menos uma nota fiscal.');
      return;
    }

    (async () => {
      try {
        setLoading(true);
        setResultHtml(null);

        // Constrói o endpoint de forma segura:
        // - Se `VITE_API_BASE` estiver definido explicitamente, usa-o (útil para testar apontando diretamente a outro host).
        // - Caso contrário, usa caminho relativo `/api/trackingdest` para que plataformas como Vercel apliquem a rewrite/proxy
        //   definida em `vercel.json` e assim evitar bloqueio CORS ao chamar o backend remoto.
        const API_BASE = import.meta.env.VITE_API_BASE || '';
        let endpoint = '/api/trackingdest';
        if (API_BASE) {
          const base = String(API_BASE).replace(/\/$/, '');
          // Segurança: evita usar um API_BASE que aponte para outro host no cliente,
          // pois isso causaria requisição cross-origin e possivelmente bloqueio CORS.
          // Se o `base` referencia o mesmo origin da página atual (por exemplo um caminho
          // absoluto no mesmo domínio), aceitamos; caso contrário, preferimos o endpoint
          // relativo para que o proxy/rewrite do host (ex.: Vercel) seja usado.
          try {
            const maybeUrl = new URL(base, window.location.href);
            if (maybeUrl.origin === window.location.origin) {
              endpoint = `${base}/api/trackingdest`;
            } else {
              console.warn('VITE_API_BASE aponta para outro origin; usando /api/trackingdest para evitar CORS. Valor:', base);
              endpoint = '/api/trackingdest';
            }
          } catch (e) {
            // Se `base` for um caminho relativo (ex: '/backend'), construímos com ele.
            endpoint = `${base}/api/trackingdest`;
          }
        }
        const body = new URLSearchParams();
        body.append('cnpj', docClean);
        // O proxy fixa sigla_emp=UNT no servidor para restringir o resultado à União.
        // Enviar cada nota como parâmetro 'nro_nf' (muitos backends esperam esse nome)
        const nrLines = nrClean.split('\n').filter(Boolean);
        nrLines.forEach((line) => body.append('nro_nf', line));

        // Log do payload que será enviado (apenas para depuração local)
        console.log('Rastreio: payload', body.toString());

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            'Accept': 'application/xml, text/xml, */*'
          },
          body: body.toString()
        });

        if (!res.ok) throw new Error(`Erro na API: ${res.status} ${res.statusText}`);

        const text = await res.text();
        // Log da resposta bruta do servidor para depuração
        console.log('Rastreio: resposta bruta da API:', text);

        // Se a resposta for XML do tipo <tracking>, converte para HTML legível
        let htmlResult = text;
        const trimmed = text.trim();
        if (trimmed.startsWith('<?xml') || trimmed.startsWith('<tracking')) {
          try {
            const parser = new DOMParser();
            const xml = parser.parseFromString(text, 'application/xml');
            const msg = xml.querySelector('message')?.textContent || '';
            const successText = xml.querySelector('success')?.textContent || '';
            const successFlag = String(successText).toLowerCase() === 'true';
            setResultSuccess(successFlag);
            setResultMessage(msg || '');
            const remetente = xml.querySelector('header > remetente')?.textContent || '';
            const destinatario = xml.querySelector('header > destinatario')?.textContent || '';

            const items = xml.querySelectorAll('items > item');
            let itemsHtml = '';

            // Escolhe um SVG inline apropriado para o tipo/ocorrência
            function pickIconSvg(ocorrenciaText) {
              const oc = String(ocorrenciaText || '').toUpperCase();
              if (oc.includes('DOCUMENTO') || oc.includes('EMITIDO')) {
                // document / emission icon
                return `<svg class="rastreio-icon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path fill="#0b4ea2" d="M6 2h7l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/>
                    <path fill="#fff" d="M8 9h8v1H8zM8 12h8v1H8z"/>
                  </svg>`;
              }
              if (oc.includes('SAIDA') || oc.includes('SAÍDA') || oc.includes('SAI')) {
                // truck / departure icon
                return `<svg class="rastreio-icon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path fill="#0b4ea2" d="M3 6h13v7h3l3 3v1h-2a2 2 0 1 1-4 0H9a2 2 0 1 1-4 0H3V6z"/>
                  </svg>`;
              }
              if (oc.includes('CHEGADA') || oc.includes('CHEGOU') || oc.includes('ENTRADA')) {
                // arrival / location icon
                return `<svg class="rastreio-icon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path fill="#0b4ea2" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7z"/>
                    <circle cx="12" cy="9" r="2.2" fill="#fff"/>
                  </svg>`;
              }
              if (oc.includes('ENTREG') || oc.includes('ENTREGUE')) {
                // delivered / box icon
                return `<svg class="rastreio-icon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path fill="#0b4ea2" d="M3 7l9-4 9 4v10l-9 4-9-4V7z"/>
                    <path fill="#fff" d="M9.5 12.5l2 2 4-4" stroke="#fff" stroke-width="0.8" fill="none"/>
                  </svg>`;
              }
              // default info icon
              return `<svg class="rastreio-icon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <circle cx="12" cy="12" r="10" fill="#0b4ea2" />
                  <rect x="11" y="10" width="2" height="6" fill="#fff" />
                  <rect x="11" y="7" width="2" height="2" fill="#fff" />
                </svg>`;
            }

            function formatTrackingDate(value) {
              const raw = String(value || '').trim();
              const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
              if (iso) return `${iso[3]}/${iso[2]}/${iso[1]} às ${iso[4]}:${iso[5]}`;
              const parsed = new Date(raw);
              if (raw && !Number.isNaN(parsed.getTime())) {
                return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(parsed);
              }
              return raw;
            }

            items.forEach((it, idx) => {
              const data = it.querySelector('data_hora')?.textContent || '';
              const cidade = it.querySelector('cidade')?.textContent || '';
              const ocorrencia = it.querySelector('ocorrencia')?.textContent || '';
              const descricao = it.querySelector('descricao')?.textContent || '';
              const tipo = it.querySelector('tipo')?.textContent || '';
              const iconSvg = pickIconSvg(ocorrencia || tipo);
              const latestClass = idx === items.length - 1 ? ' is-latest' : '';
              itemsHtml += `
                <div class="rastreio-item${latestClass}"${idx === items.length - 1 ? ' aria-current="step"' : ''}>
                  <div class="rastreio-item-icon">${iconSvg}</div>
                  <div class="rastreio-item-body">
                    <time class="rastreio-item-date">${escapeHtml(formatTrackingDate(data))}</time>
                    <div class="rastreio-item-heading">
                      <div class="rastreio-item-head">${escapeHtml(ocorrencia || tipo || 'Movimentação registrada')}</div>
                      ${idx === items.length - 1 ? '<span class="rastreio-current-badge">Última atualização</span>' : ''}
                    </div>
                    <div class="rastreio-item-desc">${escapeHtml(descricao)}</div>
                    <div class="rastreio-item-meta">${escapeHtml(cidade)}${cidade && tipo ? ' · ' : ''}${escapeHtml(tipo)}</div>
                  </div>
                </div>
              `;
            });

            // helper para escapar texto
            function escapeHtml(s) {
              return String(s)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
            }

            // Detecta situação de 'não encontrado': success=false ou sem items ou mensagem indicando "nenhum"
            const isNotFound = (!successFlag) || (items.length === 0) || (/nenhum|nao encontrado|n[oã]o encontrado/i.test(msg));

            if (isNotFound) {
              // Para não duplicar mensagens, limpamos resultMessage (o componente exibirá o HTML que geramos)
              setResultSuccess(false);
              setResultMessage('');

              // SVG de X vermelho e mensagem simples; não mostramos remetente/destinatário
              htmlResult = `
                <div class="rastreio-notfound">
                  <div class="rastreio-notfound-icon" aria-hidden>
                    <svg width="64" height="64" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <circle cx="12" cy="12" r="10" fill="#f8d7da" />
                      <path d="M7 7 L17 17 M17 7 L7 17" stroke="#c0392b" stroke-width="1.8" stroke-linecap="round"/>
                    </svg>
                  </div>
                  <div class="rastreio-notfound-text">Nenhum documento localizado</div>
                </div>
              `;
            } else {
              // Resultado normal: mostramos mensagem, remetente/destinatário e eventos
              htmlResult = `
                <div class="rastreio-result-inner">
                  <div class="rastreio-result-header">
                    <h3 class="rastreio-result-title">${escapeHtml(msg)}</h3>
                    <p class="rastreio-result-meta"><strong>Remetente:</strong> ${escapeHtml(remetente)}<br/><strong>Destinatário:</strong> ${escapeHtml(destinatario)}</p>
                  </div>
                  <div class="rastreio-items">${itemsHtml}</div>
                </div>
              `;
            }
          } catch (parseErr) {
            console.error('Erro ao parsear XML de rastreio:', parseErr);
            htmlResult = text; // fallback: mostra o raw
          }
        }

        setResultHtml(htmlResult);
        setShowResult(true);
        // rolar para o resultado
        setTimeout(() => { if (iframeRef.current) iframeRef.current.scrollIntoView({ behavior: 'smooth' }); }, 50);
      } catch (err) {
        console.error(err);
        setFormError('Não foi possível consultar o rastreio agora. Verifique sua conexão e tente novamente.');
      } finally {
        setLoading(false);
      }
    })();
  };

  return (
    <section className="tracking-page">
      <div className="tracking-page-pattern" aria-hidden="true" />
      <div className="tracking-shell">
        <header className="tracking-header">
          <span className="tracking-eyebrow"><span className="tracking-live-dot" /> Rastreamento de cargas</span>
          <h1>Acompanhe sua entrega em cada etapa.</h1>
          <p>Consulte as movimentações das suas notas fiscais com o CPF ou CNPJ do destinatário.</p>
        </header>

        <div className={`tracking-layout${showResult ? ' has-result' : ''}`}>
          <section className="tracking-form-card" aria-labelledby="tracking-form-title">
            <div className="tracking-form-head">
              <span className="tracking-step-label">Consulta online</span>
              <h2 id="tracking-form-title">{showResult ? 'Resultado do rastreio' : 'Localize sua carga'}</h2>
              <p>{showResult ? 'Veja abaixo as últimas movimentações disponíveis.' : 'Preencha os dados exatamente como aparecem na documentação.'}</p>
            </div>

            {!showResult && (
              <form className="rastreio-form" name="form1" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="cnpjdest">CPF ou CNPJ do destinatário</label>
                  <input
                    type="text"
                    id="cnpjdest"
                    name="cnpjdest"
                    maxLength="14"
                    placeholder="Digite os 11 ou 14 números"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cnpjdest}
                    onChange={(e) => setCnpjdest(e.target.value)}
                    aria-describedby="document-hint"
                    required
                  />
                  <small id="document-hint" className="tracking-field-hint">Somente números, sem pontos ou traços.</small>
                </div>
                <div className="form-group">
                  <label htmlFor="numeroNota">Notas fiscais</label>
                  <textarea
                    id="numeroNota"
                    name="NR"
                    rows="4"
                    placeholder={'Digite uma nota por linha.\nEx.: 123456'}
                    value={numeroNota}
                    onChange={(e) => setNumeroNota(e.target.value)}
                    aria-describedby="invoice-hint"
                    required
                  />
                  <small id="invoice-hint" className="tracking-field-hint">Você pode consultar várias notas na mesma busca.</small>
                </div>

                {formError && <p className="tracking-form-error" role="alert">{formError}</p>}

                <div className="form-buttons">
                  <button type="submit" className="btn-primary tracking-submit" disabled={loading}>
                    {loading ? <><span className="tracking-spinner" aria-hidden="true" /> Consultando...</> : 'Rastrear entrega'}
                  </button>
                  <button type="button" className="btn-secondary tracking-clear" onClick={handleLimpar} disabled={loading}>Limpar campos</button>
                </div>
              </form>
            )}

            {loading && <div className="tracking-loading" role="status">Buscando as movimentações da sua entrega...</div>}

            {!loading && showResult && (
              <div className="tracking-result-content">
                {resultSuccess ? (
                  <div className="rastreio-status" aria-label="Rastreio localizado">
                    <div className="found-animation" aria-hidden="true">
                      <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                        <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" stroke="#0a7a2a" strokeWidth="2" />
                        <path className="checkmark__check" fill="none" stroke="#0a7a2a" strokeWidth="4" d="M14 27l7 7 17-17" />
                      </svg>
                    </div>
                  </div>
                ) : resultMessage ? <div className="rastreio-warning">{resultMessage}</div> : null}

                <div ref={iframeRef} className="rastreio-result-box" dangerouslySetInnerHTML={{ __html: resultHtml }} />
                <button className="tracking-new-search" onClick={() => {
                  setShowResult(false);
                  setResultHtml(null);
                  setResultSuccess(false);
                  setResultMessage('');
                  setCnpjdest('');
                  setNumeroNota('');
                  setFormError('');
                }}>Fazer nova consulta</button>
              </div>
            )}
          </section>

          <aside className="tracking-aside" aria-label="Como funciona o rastreamento">
            <div className="tracking-illustration-card">
              <div className="tracking-illustration-heading">
                <span className="tracking-illustration-kicker">União Transportes</span>
                <h2>Da origem ao destino, com você.</h2>
              </div>
              <img
                className="tracking-hero-image"
                src="/img/rastreio.png"
                alt="Pessoa acompanhando informações de entrega pelo notebook"
                loading="lazy"
              />
            </div>

            <div className="tracking-howto">
              <h3>Como consultar</h3>
              <ol>
                <li><span>1</span><div><strong>Informe o documento</strong><small>CPF ou CNPJ do destinatário.</small></div></li>
                <li><span>2</span><div><strong>Digite as notas fiscais</strong><small>Uma por linha, se houver mais de uma.</small></div></li>
                <li><span>3</span><div><strong>Consulte as movimentações</strong><small>Confira os registros disponíveis para a carga.</small></div></li>
              </ol>
              <a className="tracking-help-link" href="/contato">Precisa de ajuda? Fale com a equipe <span aria-hidden="true">→</span></a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default RastreioPage;
