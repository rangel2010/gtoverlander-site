'use client';

import { registrarOrigem } from './cta-contextual';

/**
 * Atalhos no pé do índice de tópicos (04/12/2026, pedido do Rangel).
 *
 * Ficam FORA da lista numerada, separados por um fio: a lista continua sendo
 * um índice, e quem já sabe o que quer resolve ali mesmo, no topo da página.
 *
 * 04/12, segunda versão: eram dois links de texto, viraram botões — o da rota
 * cheio, o do app vazado. A diferença de peso é proposital: a página de rota
 * converte 17,3% na busca orgânica contra 3,9% do artigo, então ela é a oferta
 * mais forte que temos pra fazer.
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
  const base =
    'inline-flex items-center justify-center font-semibold text-sm px-5 py-2.5 rounded-md transition-colors no-underline';
  return (
    <div className="mt-5 pt-4 border-t border-gt-border flex flex-wrap gap-2.5">
      {rotaHref && (
        <a
          href={rotaHref}
          className={`${base} bg-gt-orange text-white hover:opacity-90`}
          onClick={() =>
            registrarOrigem({ artigo, cta: 'rota', posicao: 'indice', destino: rotaHref })
          }
        >
          {rotaTexto ?? 'Ver a rota completa'}
        </a>
      )}
      <a
        href="/baixar"
        className={`${base} border border-gt-border-strong text-gt-text hover:bg-gt-card-hover`}
        onClick={() =>
          registrarOrigem({ artigo, cta: 'app', posicao: 'indice', destino: '/baixar' })
        }
      >
        Baixar o app
      </a>
    </div>
  );
}
