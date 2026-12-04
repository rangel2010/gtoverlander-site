'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Topico } from '@/lib/layout-piloto';
import { AtalhosIndice } from './atalhos-indice';

/**
 * Índice de tópicos no começo do artigo (04/12/2026).
 *
 * Dois motivos: no celular a pessoa vê o escopo inteiro em três segundos e
 * pula pro pedaço que resolve o problema dela; e o Google costuma usar essa
 * lista pra mostrar atalhos dentro do resultado da busca.
 *
 * 04/12, segunda versão (desenhos B + D, escolhidos pelo Rangel):
 *
 * B, o índice lê como índice. Antes TODOS os itens eram laranja, o que fazia a
 * caixa parecer lista de links promocionais. Agora o texto é a cor normal e o
 * laranja só aparece no hover. A diferença é grande e custa nada.
 *
 * D, recolhido no celular. O artigo da BR-319 tem 11 seções: no celular isso
 * era um bloco de uns 320 px entre a foto de capa e o primeiro parágrafo.
 * Agora mostra 3 e um botão. No computador (sm pra cima) a lista inteira
 * aparece sempre e o botão nem existe.
 *
 * Os itens escondidos continuam no HTML, só com display none no celular — e os
 * títulos de seção em si nunca saem da página, que é o que o Google lê.
 */
const VISIVEIS_NO_CELULAR = 3;

export function IndiceTopicos({
  topicos,
  artigo,
  rotaHref,
  rotaTexto,
}: {
  topicos: Topico[];
  artigo: string;
  rotaHref?: string;
  rotaTexto?: string;
}) {
  const [aberto, setAberto] = useState(false);
  if (topicos.length < 3) return null;
  const temRecolhidos = topicos.length > VISIVEIS_NO_CELULAR;
  return (
    <nav
      className="mb-10 bg-gt-card border border-gt-border rounded-lg p-5 md:p-6 font-sans"
      aria-label="Neste artigo"
    >
      <p className="text-[11px] uppercase tracking-[0.18em] text-gt-text-muted mb-4">
        Neste artigo
      </p>
      <ol className="list-none p-0 m-0">
        {topicos.map((t, i) => {
          const escondido = temRecolhidos && !aberto && i >= VISIVEIS_NO_CELULAR;
          return (
            <li
              key={t.id}
              className={`${escondido ? 'hidden sm:flex' : 'flex'} gap-2.5 items-baseline py-[3px]`}
            >
              <span className="text-[13px] tabular-nums text-gt-text-muted flex-shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <a
                href={`#${t.id}`}
                className="text-[15px] leading-snug text-gt-text hover:text-gt-orange-text transition-colors"
              >
                {t.texto}
              </a>
            </li>
          );
        })}
      </ol>

      {temRecolhidos && !aberto && (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="sm:hidden mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gt-orange-text"
        >
          Ver os {topicos.length} tópicos
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}

      <AtalhosIndice artigo={artigo} rotaHref={rotaHref} rotaTexto={rotaTexto} />
    </nav>
  );
}
