import { useState } from "react";
import { HalloweenKicker } from "./halloween";
import { LessonHeader } from "./lesson-header";

const OBSERVATORY_URL = "/observatorio-ia/#experiencias-interativas";
const CONSERVATION_GUIDE_URL = "https://barroso2501.github.io/guia-llm-conservacao/#ap";

function InterpretabilityFeature() {
  const [weight, setWeight] = useState(40);
  const points = [[42, 164], [170, 164], [170, 36], [42, 36]];
  return (
    <section className="class-focus" id="interpretabilidade" aria-labelledby="interpret-title">
      <div>
        <p className="mini-label">Aula em foco · Interpretabilidade</p>
        <h2 id="interpret-title">Como uma rede chega à resposta?</h2>
        <p>Investigue um alerta de fraude, mude um sinal interno e descubra por que pesos diferentes podem produzir a mesma resposta.</p>
        <a className="open-focus" href="interpretabilidade/">Explorar a aula e os materiais →</a>
        <small>41 slides · 6 experimentos · 20 referências</small>
        <a style={{color:"#a9efdb", display:"inline-block", marginTop:12}} lang="en" href="interpretabilidade/?lang=en">Open the lesson in English →</a>
      </div>
      <figure>
        <svg viewBox="0 0 212 200" aria-label="Quatro vetores formam um quadrado. O ponto central é a média ponderada." role="img">
          <path d="M42 164H170V36H42Z M42 164L170 36M42 36L170 164" stroke="#83b7a6" fill="none" />
          {points.map(([x,y],i) => {
            const value = i % 2 ? 50 - weight : weight;
            return <g key={i}>
              <circle cx={x} cy={y} r={Math.sqrt(value)*3.2} fill={i%2 ? "#91dcc0" : "#ffad78"} />
              <text x={x} y={y>100 ? 198 : 10} textAnchor="middle" fill="white" fontSize="11">{"ABCD"[i]} {value}%</text>
            </g>;
          })}
          <circle cx="106" cy="100" r="5" fill="white" />
        </svg>
        <figcaption>
          <label htmlFor="weight">Por que o centro não se move?</label>
          <input id="weight" type="range" min="0" max="50" value={weight} onChange={e=>setWeight(+e.target.value)} aria-valuetext={`A e C com ${weight}% cada. B e D com ${50-weight}% cada.`} />
          <span>Mova o controle. Os vértices opostos mantêm pesos iguais.</span>
        </figcaption>
      </figure>
    </section>
  );
}

export function ClassesHome() {
  return (
    <main className="site-root friendly-site classes-home">
      <LessonHeader />

      <div className="classes-shell">
        <section className="classes-hero">
          <div className="classes-hero-copy">
            <p className="eyebrow">ENSINO · AULAS E LABORATÓRIOS · LAPIG / UFG</p>
            <h1>Por dentro da IA</h1>
            <p className="lead">Aulas interativas e prática guiada. Escolha o que quer investigar.</p>
            <nav className="class-index" aria-label="Percursos de ensino">
              <a href="#interpretabilidade">Interpretabilidade</a>
              <a href="#fundamentos">Fundamentos</a>
              <a href="#terra">Observação da Terra</a>
              <a href="#pratica">Guias e cursos</a>
            </nav>
          </div>
        </section>
        <InterpretabilityFeature />
        <section className="classes-path" aria-labelledby="classes-path-title">
          <p className="mini-label" id="classes-path-title">ensino e prática</p>
          <h2 id="fundamentos">Fundamentos</h2>
          <div className="classes-cards">
            <a className="class-card is-neural" href="redes-neurais/">
              <div className="class-card-top">
                <span className="class-number">01</span>
                <span className="class-badge">Nível fundamental</span>
              </div>
              <h3>Redes neurais</h3>
              <p className="class-subtitle">Do neurônio ao aprendizado</p>
              <HalloweenKicker />
              <p className="class-description">
                Construa uma rede [2, 3, 1], conduza a passagem direta, retropropague o erro, atualize os pesos e treine
                no desafio de Halloween: gostosura ou travessura. Cada etapa tem teoria antes do playground.
              </p>
              <ul className="class-topics">
                <li>neurônio e camadas</li>
                <li>ReLU e tanh</li>
                <li>passagem direta</li>
                <li>regra da cadeia</li>
                <li>descida do gradiente</li>
                <li>treino e previsão</li>
              </ul>
              <div className="class-meta">
                <span>26 capítulos</span>
                <span>5 playgrounds</span>
                <span>~45 min</span>
              </div>
              <span className="class-cta">Abrir aula 1 <i>→</i></span>
            </a>

            <a className="class-card is-transformer" href="transformers/">
              <div className="class-card-top">
                <span className="class-number">02</span>
                <span className="class-badge is-secondary">Nível avançado</span>
              </div>
              <h3>Transformers</h3>
              <p className="class-subtitle">Da frase ao próximo token</p>
              <p className="class-description">
                Acompanhe um embedding, as projeções Q, K e V, a atenção causal, a MLP e a geração autoregressiva.
                Diagramas, laboratórios e um modelo didático calculado no navegador.
              </p>
              <ul className="class-topics">
                <li>tokens e embeddings</li>
                <li>posição</li>
                <li>Q, K e V</li>
                <li>softmax</li>
                <li>MLP e resíduos</li>
                <li>geração de texto</li>
              </ul>
              <div className="class-meta">
                <span>19 capítulos</span>
                <span>laboratórios interativos</span>
                <span>~50 min</span>
              </div>
              <span className="class-cta">Abrir aula 2 <i>→</i></span>
            </a>

          </div>
          <h2 id="terra">Observação da Terra</h2>
          <div className="classes-cards">
            <a className="class-card is-earth" href="prova-observacao-da-terra/">
              <div className="class-card-top">
                <span className="class-number">03</span>
                <span className="class-badge is-earth">Prática guiada · Prova</span>
              </div>
              <h3>IA na Observação da Terra</h3>
              <p className="class-subtitle">Do pixel ao embedding no Cerrado</p>
              <p className="class-description">
                Treine uma rede neural em recortes reais do Sentinel-2 e AlphaEarth, teste um modelo real de embeddings
                de frases no navegador e explore pixels parecidos no Cerrado.
              </p>
              <ul className="class-topics">
                <li>Sentinel-2 e MapBiomas</li>
                <li>rede neural em pasto</li>
                <li>embeddings de frases</li>
                <li>AlphaEarth (64 números)</li>
                <li>Earth Engine (extra)</li>
              </ul>
              <div className="class-meta">
                <span>3 playgrounds reais</span>
                <span>12 recortes no Cerrado</span>
                <span>gera PDF</span>
              </div>
              <span className="class-cta">Abrir prova prática <i>→</i></span>
            </a>

            <a className="class-card is-tempcnn" href="tempcnn/">
              <div>
                <div className="class-card-top"><span className="class-number">04</span><span className="class-badge">Aula interativa · LAPIG/UFG</span></div>
                <h3>TempCNN</h3>
                <p className="class-subtitle">Como distinguir lavoura e integração lavoura-pecuária?</p>
                <p className="class-description">
                  Acompanhe um pixel por 13 meses. Construa as matrizes da rede, mude a curva de vegetação
                  e descubra quando a previsão muda.
                </p>
                <span className="class-cta">Abrir aula de TempCNN <i>→</i></span>
              </div>
              <div className="class-guide-access">
                <img src="tempcnn/campo.webp" alt="" width="2400" height="680" loading="lazy" />
                <span>12 passos · Português e inglês</span>
              </div>
            </a>

          </div>
          <h2 id="pratica">Guias e cursos</h2>
          <div className="classes-cards">
            <a
              className="class-card is-guide"
              href={CONSERVATION_GUIDE_URL}
              aria-labelledby="conservation-guide-action conservation-guide-title"
              aria-describedby="conservation-guide-credit"
            >
              <div>
                <span className="class-badge">Material complementar</span>
                <h3 id="conservation-guide-title">Guia de campo para usar LLMs no trabalho analítico</h3>
                <p className="class-subtitle class-guide-credit" id="conservation-guide-credit">
                  Por <strong>Mário Barroso</strong>
                  <span>The Nature Conservancy (TNC Brasil)</span>
                </p>
                <p className="class-description">
                  Com exemplos de conservação e análise espacial, o guia mostra como dar contexto a um modelo de
                  linguagem, verificar respostas, documentar o uso de IA e proteger dados sensíveis.
                </p>
              </div>
              <div className="class-guide-access">
                <span className="class-cta" id="conservation-guide-action">
                  Abrir guia <i aria-hidden="true">↗</i>
                </span>
                <span>Português e inglês</span>
              </div>
            </a>
            <a className="class-card is-agent" href="/observatorio-ia/do-chat-ao-agente/">
              <div><span className="class-badge">Curso prático</span></div>
              <h3>Do chat ao agente</h3>
              <p className="class-subtitle">Da conversa ao trabalho com arquivos</p>
              <p className="class-description">Aprenda a delimitar o que o agente pode fazer e a conferir o resultado antes de aceitar uma alteração.</p>
              <span className="class-cta">Abrir curso <i>→</i></span>
            </a>
          </div>
        </section>

        <footer className="classes-footer">
          <span>Ensino · Por dentro da IA · LAPIG / UFG</span>
          <p>
            A aula de TempCNN aplica pesos treinados a curvas ilustrativas. Redes Neurais e Transformers usam exemplos didáticos. A prova prática
            usa recortes reais de 2024 (Sentinel-2, MapBiomas e AlphaEarth) e modelo público de embeddings no navegador.
          </p>
          <a href={OBSERVATORY_URL}>Observatório UFG-IA →</a>
        </footer>
      </div>
    </main>
  );
}
