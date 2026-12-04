import { BotaoBaixar, SelosLojas } from '@/components/rotas/botao-baixar';

/**
 * Bloco do app no fim da leitura (04/12/2026).
 *
 * É o que a página de rota tem e o artigo não tinha: botão e selos das lojas
 * DENTRO do conteúdo, no momento em que a pessoa acabou de ler. Antes, a única
 * chamada de verdade ficava depois dos botões de compartilhar, das tags, do
 * card do autor e da newsletter — quem chegava ali já tinha desistido.
 *
 * Os selos são os mesmos da página de rota, de propósito: o rastreio de clique
 * na loja (components/rastreio-loja.tsx) já pega qualquer link de loja da
 * página e guarda de onde veio.
 */
export function BlocoApp({
  titulo,
  frase,
}: {
  titulo: string;
  frase: string;
}) {
  return (
    <aside
      className="mt-12 bg-gt-card border border-gt-border border-l-4 border-l-gt-orange rounded-lg p-6 font-sans"
      aria-label={titulo}
      data-posicao="bloco-app-fim"
    >
      <p className="text-lg font-semibold text-gt-text mb-2">{titulo}</p>
      <p className="text-gt-text-muted leading-relaxed mb-5">{frase}</p>
      <div className="flex flex-col gap-4">
        <BotaoBaixar className="self-start" />
        <SelosLojas />
      </div>
    </aside>
  );
}
