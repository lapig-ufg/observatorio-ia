import { HalloweenKicker } from "./halloween";
import { LessonHeader } from "./lesson-header";

const OBSERVATORY_URL = "/observatorio-ia/#experiencias-interativas";
const CONSERVATION_GUIDE_URL = "https://barroso2501.github.io/guia-llm-conservacao/#ap";

export function ClassesHome() {
  return (
    <main className="site-root friendly-site classes-home">
      <LessonHeader />

      <div className="classes-shell">
        <section className="classes-hero">
          <div className="classes-hero-copy">
            <p className="eyebrow">ENSINO · AULAS E LABORATÓRIOS · LAPIG / UFG</p>
            <h1>
              Por dentro da IA
              <br />
              <em>Aulas interativas e prática guiada.</em>
            </h1>
            <p className="lead">
              Explore três aulas interativas, uma prática de Observação da Terra e um guia para usar modelos de
              linguagem em conservação e análise espacial.
            </p>
          </div>
        </section>

        <section className="classes-path" aria-labelledby="classes-path-title">
          <div className="classes-path-head">
            <div>
              <p className="mini-label">ensino e prática</p>
              <h2 id="classes-path-title">Escolha o assunto que quer abrir.</h2>
            </div>
            <p>
              Abra qualquer percurso de forma independente. As aulas e a prova prática têm laboratórios no navegador.
              O guia de campo traz exemplos de trabalho analítico em conservação.
            </p>
          </div>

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

            <a className="class-card is-guide is-tempcnn" href="tempcnn/">
              <div>
                <span className="class-badge">Aula interativa · LAPIG/UFG</span>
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
          </div>
        </section>

        <section className="classes-how">
          <div>
            <p className="mini-label">como usar</p>
            <h2>Leia, mexa, execute.</h2>
          </div>
          <div className="classes-how-grid">
            <div><span>1</span><b>Escolha um percurso</b><p>Cada cartão abre a aula, a prática ou o guia correspondente.</p></div>
            <div><span>2</span><b>Execute o playground</b><p>Nos laboratórios, você pode editar pesos, testar buscas, ajustar limiares e observar o resultado no navegador.</p></div>
            <div><span>3</span><b>Siga no seu ritmo</b><p>Cada laboratório guia o passo a passo e mostra imediatamente o efeito das suas escolhas.</p></div>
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
