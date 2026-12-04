// A rolagem suave é um enfeite de movimento: quem pediu menos movimento ao
// sistema recebe o salto direto, como manda a preferência do usuário.
export function smoothScrollIntoView(
  target: HTMLElement | null,
  options: ScrollIntoViewOptions = {},
) {
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ ...options, behavior: reduce ? "auto" : "smooth" });
}
