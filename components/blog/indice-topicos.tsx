import type { Topico } from '@/lib/layout-piloto';
import { AtalhosIndice } from './atalhos-indice';

/**
 * Índice de tópicos no começo do artigo (04/12/2026).
 *
 * Dois motivos: no celular a pessoa vê o escopo inteiro em três segundos e
 * pula pro pedaço que resolve o problema dela; e o Google costuma usar essa
 * lista pra mostrar atalhos dentro do resultado da busca, o que puxa clique.
 *
 * Fica DEPOIS do cartão de rota, pra não empurrar o caminho pro app pra baixo.
 *
 * No pé dele, fora da lista numerada, entram os dois atalhos (rota e app):
 * a lista segue sendo um índice e quem já decidiu resolve no topo da página.
 */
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
  if (topicos.length < 3) return null;
  return (
    <nav
      className="mb-10 bg-gt-card border border-gt-border rounded-lg p-5 font-sans"
      aria-label="Neste artigo"
    >
      <p className="text-sm font-semibold text-gt-text mb-3">Neste artigo</p>
      <ol className="grid gap-1.5 list-none p-0 m-0">
        {topicos.map((t, i) => (
          <li key={t.id} className="flex gap-2 items-baseline">
            <span className="text-gt-text-muted text-sm tabular-nums">{i + 1}.</span>
            <a
              href={`#${t.id}`}
              className="text-gt-orange-text hover:underline leading-snug"
            >
              {t.texto}
            </a>
          </li>
        ))}
      </ol>
      <AtalhosIndice artigo={artigo} rotaHref={rotaHref} rotaTexto={rotaTexto} />
    </nav>
  );
}
