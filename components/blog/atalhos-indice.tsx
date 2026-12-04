'use client';

import { registrarOrigem } from './cta-contextual';

/**
 * Atalhos no pé do índice de tópicos (04/12/2026, pedido do Rangel).
 *
 * Ficam FORA da lista numerada, separados por um fio: a lista continua sendo
 * um índice, e quem já sabe o que quer resolve ali mesmo, no topo da página.
 *
 * Cada um manda a posição 'indice', diferente do cartão do meio do texto. É de
 * propósito: daqui a algumas semanas isso responde se o atalho do topo SOMA
 * com o cartão do meio ou se só rouba o clique dele.
 */
export function AtalhosIndice({
  artigo,
  rotaHref,
  rotaTexto,
}: {
  artigo: string;
  rotaHref?: string;
  rotaTexto?: string;
}) {
  const classe =
    'inline-flex items-center gap-1 text-gt-orange-text font-medium hover:underline';
  return (
    <div className="mt-4 pt-4 border-t border-gt-border flex flex-wrap gap-x-6 gap-y-2">
      {rotaHref && (
        <a
          href={rotaHref}
          className={classe}
          onClick={() =>
            registrarOrigem({ artigo, cta: 'rota', posicao: 'indice', destino: rotaHref })
          }
        >
          {rotaTexto ?? 'Ver a rota completa'} →
        </a>
      )}
      <a
        href="/baixar"
        className={classe}
        onClick={() =>
          registrarOrigem({ artigo, cta: 'app', posicao: 'indice', destino: '/baixar' })
        }
      >
        Baixar o app →
      </a>
    </div>
  );
}
