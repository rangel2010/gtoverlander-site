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
    titulo: 'Na hora que acontecer, tá no bolso',
    frase:
      'O que você acabou de ler vale na estrada, não em casa. O GT mostra os pontos de apoio mais próximos e funciona com o mapa baixado, mesmo sem sinal.',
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
