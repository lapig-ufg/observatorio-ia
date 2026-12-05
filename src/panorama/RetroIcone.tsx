/* Ícone do botão da Retrospectiva: a subida do melhor modelo em 2026, em
   miniatura. A escada se desenha da esquerda para a direita e termina num ponto
   coral que pulsa uma vez, como um dado chegando ao fim do ano. Repete poucas
   vezes e para desenhada; o passar do mouse desenha de novo. Com menos
   movimento, fica parada. Quatro degraus iguais: no tamanho real (22 × 16),
   degrau menor vira só uma linha torta. */

export function RetroIcone() {
  return (
    <svg className="retro-icone" width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" focusable="false">
      <path className="retro-icone-base" d="M1 15.25 H21" />
      <path className="retro-icone-escada" pathLength={1} d="M1.5 13 H5.5 V10.5 H9.5 V8 H13.5 V5.5 H18 V3" />
      <circle className="retro-icone-onda" cx="18" cy="3" r="2.2" />
      <circle className="retro-icone-ponto" cx="18" cy="3" r="2.2" />
    </svg>
  );
}
