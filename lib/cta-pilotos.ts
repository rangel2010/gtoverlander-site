/**
 * Pilotos da ponte blog → app (08/11/2026, aprovado pelo Rangel na proposta
 * claude/GT_Overlander_Site_Posicionamento_Proposta_07nov.md, v2).
 *
 * Cada piloto põe um cartão DEPOIS da resposta que a pessoa buscou, sem mexer
 * no texto, no título nem no endereço do artigo. O ponto de entrada é o título
 * de seção (##) ANTES do qual o cartão aparece. Se o título mudar no Studio, o
 * cartão simplesmente não aparece (nada quebra) — por isso conferir aqui.
 *
 * Só em português: as páginas de rota e a de waypoints são PT.
 */
export type VarianteCta = 'rota' | 'copiloto' | 'radar';

export interface PilotoCta {
  variante: VarianteCta;
  /** Texto do título "## ..." antes do qual o cartão entra. */
  antesDe: string;
  /** Nome curto da posição, vai pra medição. */
  posicao: string;
  titulo: string;
  /** Na variante 'rota', a frase é montada com os dados da rota. */
  frase?: string;
  botao: string;
  /** Destino fixo (copiloto e radar). A variante 'rota' usa a rota do artigo. */
  destino?: string;
  /** O que fazer com o cartão "Essa viagem tem rota pronta" do topo. */
  cartaoRotaTopo: 'manter' | 'ocultar' | 'fim';
}

export const PILOTOS: Record<string, PilotoCta> = {
  // 04/12/2026, segunda leva: artigos de preparação e vida overlander, que não
  // têm rota pra oferecer. Decisão do Rangel: nesses o app É a oferta, mas
  // nomeando O RECURSO que resolve o problema daquele artigo, não repetindo
  // "baixe o app" — que já aparece duas vezes na página (atalho do índice e
  // bloco do fim). Ele resumiu bem: tem um lado educativo, cada cartão ensina
  // uma coisa que o app faz.
  //
  // Onde o app honestamente não ajuda (regra de fronteira, seguro obrigatório,
  // multa, técnica de direção) NÃO entra cartão. Cartão forçado gasta a
  // credibilidade dos outros.

  // --- Radar: onde parar, o que tem por perto ---
  'carro-quebrou-na-estrada-o-que-fazer': {
    variante: 'radar',
    antesDe: 'O que mais quebra e como evitar',
    posicao: 'apos-quem-chamar',
    titulo: 'Parado e sem saber o que tem por perto?',
    frase:
      'O Radar do GT mostra os postos e pontos de apoio mais próximos de onde você está, com o que outros viajantes já contaram sobre cada um.',
    botao: 'Ver o que tem por perto',
    destino: '/recursos/waypoints',
    cartaoRotaTopo: 'manter',
  },
  'dormir-posto-de-gasolina': {
    variante: 'radar',
    antesDe: 'Quando não vale dormir em posto',
    posicao: 'apos-onde-estacionar',
    titulo: 'Achar o posto certo antes de escurecer',
    frase:
      'O Radar do GT mostra postos, campings e áreas de descanso no seu caminho, com o que outros viajantes contaram de cada um.',
    botao: 'Ver pontos no meu caminho',
    destino: '/recursos/waypoints',
    cartaoRotaTopo: 'manter',
  },
  'como-tomar-banho-na-estrada-viajando-de-carro': {
    variante: 'radar',
    antesDe: 'Chuveiro portátil: o que cada tipo resolve',
    posicao: 'apos-onde-tomar-banho',
    titulo: 'Onde dá banho no seu caminho',
    frase:
      'O Radar do GT mostra postos, campings e áreas de descanso perto de você, com o que outros viajantes contaram sobre a estrutura de cada um.',
    botao: 'Ver pontos perto de mim',
    destino: '/recursos/waypoints',
    cartaoRotaTopo: 'manter',
  },
  'morar-dentro-do-carro-o-que-diz-a-lei': {
    variante: 'radar',
    antesDe: 'A rotina, que é o que realmente decide',
    posicao: 'apos-o-endereco',
    titulo: 'A pergunta de todo fim de tarde',
    frase:
      'Onde parar hoje é a decisão que mais pesa nessa rotina. O Radar do GT mostra postos, campings e áreas de descanso perto de você, com o relato de quem já parou ali.',
    botao: 'Ver pontos perto de mim',
    destino: '/recursos/waypoints',
    cartaoRotaTopo: 'manter',
  },
  'carro-superaquecendo-na-estrada-o-que-fazer': {
    variante: 'radar',
    antesDe: 'O que evita quase tudo isso',
    posicao: 'apos-o-que-fazer',
    titulo: 'Esfriou. E agora, até onde dá pra ir?',
    frase:
      'Depois que a temperatura baixa, a dúvida é onde parar de novo. O Radar do GT mostra os postos e pontos de apoio mais próximos no seu caminho.',
    botao: 'Ver o que tem por perto',
    destino: '/recursos/waypoints',
    cartaoRotaTopo: 'manter',
  },

  // --- Copiloto: montar a viagem ---
  'como-planejar-viagem-overland-america-do-sul': {
    variante: 'copiloto',
    antesDe: 'Etapa 4: Preparativos práticos',
    posicao: 'apos-desenhar-o-caminho',
    titulo: 'As três primeiras etapas, de uma vez',
    frase:
      'Descreva a viagem em uma frase e o Copiloto do GT devolve o trajeto montado, com as paradas e o contexto de cada trecho. Dá pra ajustar depois, parada por parada.',
    botao: 'Montar meu roteiro',
    destino: '/baixar',
    cartaoRotaTopo: 'manter',
  },
  'orcamento-viagem-overland-quanto-custa-america-do-sul': {
    variante: 'copiloto',
    antesDe: 'Cuidados práticos pra não estourar',
    posicao: 'apos-categoria-por-categoria',
    titulo: 'A conta começa nos dias e nos quilômetros',
    frase:
      'Antes de somar gasto é preciso saber quantos dias e quantos quilômetros são. Descreva a viagem pro Copiloto do GT e ele devolve o trajeto com as etapas, que é a base de qualquer orçamento.',
    botao: 'Montar meu roteiro',
    destino: '/baixar',
    cartaoRotaTopo: 'manter',
  },
  'quantos-km-por-dia-viagem-de-carro': {
    variante: 'copiloto',
    antesDe: 'Perguntas frequentes',
    posicao: 'apos-o-por-do-sol',
    titulo: 'Quer ver isso aplicado à sua viagem?',
    frase:
      'O Copiloto do GT monta o trajeto dividido em etapas, com estimativa de tempo por trecho, já contando que o dia real rende menos que o do mapa.',
    botao: 'Montar meu roteiro',
    destino: '/baixar',
    cartaoRotaTopo: 'manter',
  },

  // 04/12/2026: entra junto com o layout novo (lib/layout-piloto.ts). O cartão
  // do topo sai, porque o índice de tópicos ocupa esse lugar e a medição do
  // piloto diz que o cartão rende mais depois da resposta.
  'carretera-austral-de-carro-roteiro-completo': {
    variante: 'rota',
    antesDe: 'Veículo, estrada e o que preparar',
    posicao: 'apos-as-duas-versoes',
    titulo: 'Vai rodar a Carretera Austral?',
    botao: 'Ver a rota da Carretera',
    cartaoRotaTopo: 'ocultar',
  },
  'pedagios-uruguai-como-passar': {
    variante: 'rota',
    antesDe: 'Onde estão os pedágios que importam',
    posicao: 'apos-resposta',
    titulo: 'Vai rodar o Uruguai?',
    botao: 'Ver a rota do Uruguai',
    cartaoRotaTopo: 'ocultar',
  },
  'rota-biker-monumentos-mototurismo-brasil': {
    variante: 'copiloto',
    antesDe: 'Por que isso importa pro mototurismo brasileiro',
    posicao: 'apos-roteiro',
    titulo: 'Quer juntar carimbos numa viagem só?',
    frase:
      'Conte ao Copiloto do GT de onde você sai e por quais cidades quer passar: ele monta o trajeto e você adiciona as paradas do caminho.',
    botao: 'Planejar meu passeio de moto',
    destino: '/baixar',
    cartaoRotaTopo: 'fim',
  },
  'dormir-dentro-do-carro-e-seguro-o-que-diz-a-lei': {
    variante: 'radar',
    antesDe: 'Perguntas frequentes',
    posicao: 'apos-onde-parar',
    titulo: 'Onde parar esta noite?',
    frase:
      'O Radar do GT mostra postos, campings e áreas de descanso perto de você, com o que outros viajantes já contaram sobre cada lugar.',
    botao: 'Ver pontos perto de mim',
    destino: '/recursos/waypoints',
    cartaoRotaTopo: 'manter',
  },
};

/** Divide o markdown logo antes da linha "## <titulo>". null se não achar. */
export function dividirAntesDoTitulo(md: string, titulo: string): [string, string] | null {
  if (!md) return null;
  const linhas = md.split('\n');
  const i = linhas.findIndex((l) => /^##\s+/.test(l) && l.replace(/^##\s+/, '').trim() === titulo.trim());
  if (i < 0) return null;
  return [linhas.slice(0, i).join('\n'), linhas.slice(i).join('\n')];
}
