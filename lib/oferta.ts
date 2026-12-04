/**
 * Oferta de fim de ano (04/12/2026): 40% OFF no plano ANUAL, no primeiro ano,
 * para quem ainda não assina. O desconto é aplicado dentro do app, pela loja,
 * com o código abaixo. A página /oferta só convence, entrega o código e leva
 * pra loja certa.
 *
 * Fim: 31/12/2026 às 23h59 de Brasília. Passado isso, a página troca sozinha
 * para "Oferta encerrada" (sem código e sem botões de loja).
 */
export const OFERTA_CODIGO = 'FIMDEANO40';
export const OFERTA_FIM = new Date('2026-12-31T23:59:00-03:00');

// Link da Play com o código no final (referrer). NÃO MEXER: é o trecho
// `referrer=convite%3D...` que leva o código pro app no Android. O rastreio de
// cliques do site (components/rastreio-loja.tsx) não toca em link que já tem
// referrer.
export const OFERTA_PLAY =
  'https://play.google.com/store/apps/details?id=com.overlander&referrer=convite%3DFIMDEANO40';
export const OFERTA_APPLE = 'https://apps.apple.com/app/id6745626026';

/** Preços em texto fixo (não calcular). */
export const OFERTA_PLANOS = [
  { nome: 'Pro', de: 'R$ 299,90', por: 'R$ 179,90', destaque: true },
  { nome: 'Plus', de: 'R$ 199,90', por: 'R$ 119,90', destaque: false },
] as const;
