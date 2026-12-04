/**
 * Layout novo do artigo (04/12/2026, aprovado pelo Rangel).
 *
 * Quatro mudanças que nasceram da comparação entre o blog e as páginas de
 * rota: índice de tópicos no começo, cartão de rota no meio do texto, bloco do
 * app com os selos das lojas no fim da leitura, e o CTA final na frente da
 * newsletter em vez de atrás dela.
 *
 * Motivo da medição (28 dias até 03/12): na busca orgânica, página de rota
 * converte 17,3% e artigo do blog 3,9%. O artigo não precisa vender o app,
 * precisa entregar o leitor pra página de rota, que já vende.
 *
 * 04/12/2026, tarde: propagado para TODOS os artigos em português, depois de
 * conferir o piloto no ar na Carretera Austral (índice com as 6 âncoras
 * batendo, atalhos apontando certo, cartão do meio no lugar, CTA final na
 * frente da newsletter).
 *
 * Para voltar ao piloto, é só devolver o corpo de temLayoutNovo para
 * `locale === 'pt' && PILOTO_LAYOUT.has(slug)`.
 */
const PILOTO_LAYOUT = new Set<string>([
  'carretera-austral-de-carro-roteiro-completo',
]);

export function temLayoutNovo(slug: string, locale: string): boolean {
  // PILOTO_LAYOUT fica guardado para poder voltar atrás em um artigo só.
  void PILOTO_LAYOUT;
  return locale === 'pt';
}

/** Endereço de âncora a partir do texto do título. Igual no índice e no H2. */
export function slugDeTitulo(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
}

export interface Topico {
  id: string;
  texto: string;
}

/**
 * Títulos de seção do corpo, na ordem. Pega "## " e também "# ", porque onze
 * posts antigos começam com "# " e o modelo já os rebaixa pra H2.
 * Ignora o que estiver dentro de bloco de código.
 */
export function topicosDoCorpo(md: string): Topico[] {
  if (!md) return [];
  const topicos: Topico[] = [];
  const vistos = new Set<string>();
  let dentroDeCodigo = false;
  for (const linha of md.split('\n')) {
    if (/^```/.test(linha)) { dentroDeCodigo = !dentroDeCodigo; continue; }
    if (dentroDeCodigo) continue;
    const m = linha.match(/^(#{1,2})\s+(.+?)\s*$/);
    if (!m) continue;
    // Tira negrito, itálico e link do texto do título.
    const texto = m[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim();
    if (!texto) continue;
    const id = slugDeTitulo(texto);
    if (!id) continue;
    // Título repetido no mesmo artigo: entra uma vez só no índice e a âncora
    // leva à primeira ocorrência. O H2 gera o id pelo mesmo cálculo, sem
    // contador, pra os dois lados nunca saírem de sincronia.
    if (vistos.has(id)) continue;
    vistos.add(id);
    topicos.push({ id, texto });
  }
  return topicos;
}
