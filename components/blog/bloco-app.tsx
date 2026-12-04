import Image from 'next/image';
import { BotaoBaixar } from '@/components/rotas/botao-baixar';

/**
 * Bloco do app no fim da leitura (04/12/2026).
 *
 * É o que a página de rota tem e o artigo não tinha: uma chamada DENTRO do
 * conteúdo, no momento em que a pessoa acabou de ler. Antes, a única chamada
 * de verdade ficava depois dos botões de compartilhar, das tags, do card do
 * autor e da newsletter.
 *
 * 04/12, segunda versão, duas correções do Rangel:
 *
 * 1. SAÍRAM OS SELOS DAS LOJAS. Tinha botão "Baixar o app grátis" e, logo
 *    abaixo, os dois selos — três caminhos para a mesma coisa, empilhados.
 *    Ficou só o botão. Os selos seguem no /baixar e na página de rota, que é
 *    onde eles fazem sentido.
 *
 * 2. O TEXTO PASSOU A DEPENDER DO PILAR. A primeira versão dizia "Leva essa
 *    viagem no bolso" em TODOS os artigos, inclusive em "Pode morar dentro do
 *    carro?" e "Carro superaquecendo", onde não existe viagem nenhuma. Foi
 *    escrito pensando em artigo de destino e aplicado em tudo.
 *
 * 04/12, terceira versão, refinamento do Rangel em cima do pilar preparação:
 * ele leu o artigo do Passaporte Rota Biker e o rodapé dizia "na hora que
 * acontecer", que não falava de nada relacionado. O pilar junta dois tipos
 * bem diferentes de artigo — "o que fazer quando dá errado" (carro quebrou,
 * superaquecendo, atolou) e "o que resolver antes de sair" (passaporte,
 * documentos, seguro, o que levar) — e o texto só servia ao primeiro.
 *
 * A saída foi dele: trocar o TEMPO do verbo. "Se acontecer" em vez de "quando
 * acontecer" transforma a frase em preparo e não em acidente, e aí ela serve
 * aos 35 artigos do pilar.
 *
 * O rodapé puxa pro MAPA BAIXADO e pro preparo; o cartão de Radar no meio do
 * texto, nos 5 artigos que têm um, puxa pro "o que tem por perto AGORA". Foi
 * de propósito: se os dois dissessem a mesma coisa, viraria eco na mesma
 * página.
 *
 * O princípio dos três textos: amarrar no que a pessoa ACABOU de ler. "Do
 * artigo pro roteiro" e "o que você acabou de ler vale na estrada" só fazem
 * sentido ali, no fim daquele texto — e é isso que separa de propaganda.
 */
type Pilar = 'destinos' | 'preparacao' | 'vida-overlander';

const TEXTO: Record<Pilar, { titulo: string; frase: string }> = {
  destinos: {
    titulo: 'Do artigo pro roteiro',
    frase:
      'O GT transforma o que você acabou de ler num roteiro de verdade, com as paradas no mapa e as distâncias entre elas. Dá pra ajustar tudo antes de sair.',
  },
  preparacao: {
    titulo: 'Imprevisto não avisa',
    frase:
      'Antes de sair, baixe o mapa da região e leve o trajeto no celular. Se acontecer alguma coisa no caminho, você já sabe o que tem por perto, mesmo sem sinal.',
  },
  'vida-overlander': {
    titulo: 'Onde parar hoje',
    frase:
      'É a decisão que mais pesa em quem roda todo dia. O Radar do GT mostra postos, campings e áreas de descanso perto de você, com o relato de quem já parou ali.',
  },
};

export function BlocoApp({ pilar }: { pilar?: string | null }) {
  const chave: Pilar =
    pilar === 'destinos' || pilar === 'vida-overlander' ? pilar : 'preparacao';
  const { titulo, frase } = TEXTO[chave];
  return (
    <aside
      className="mt-12 bg-gt-card border border-gt-border border-l-4 border-l-gt-orange rounded-lg p-6 font-sans"
      aria-label={titulo}
      data-posicao="bloco-app-fim"
    >
      <div className="flex items-start gap-4">
        <Image
          src="/images/icone-app.png"
          alt=""
          width={56}
          height={56}
          aria-hidden="true"
          className="hidden sm:block w-14 h-14 rounded-xl flex-shrink-0"
        />
        <div>
          <p className="text-lg font-medium text-gt-text mb-2">{titulo}</p>
          <p className="text-gt-text-muted leading-relaxed mb-5">{frase}</p>
          <BotaoBaixar />
        </div>
      </div>
    </aside>
  );
}
