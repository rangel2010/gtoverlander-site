/**
 * Temporada de contribuição, lida do servidor (14/12/2026).
 *
 * GET /backend/public/temporada devolve o estado ("antes" ou "aberta") e as
 * datas da temporada da vez. A página de planos usa isso pra escrever a linha
 * de cima do bloco da temporada: assim ela acompanha o servidor sozinha, sem
 * editar a página a cada trimestre, e nunca diz uma data diferente do app.
 *
 * A resposta também traz pontos, ganhadores e piso (`regra`). NÃO USAR na
 * landing: esses números mudam no painel sem aviso.
 *
 * Se o servidor não responder, a página mostra só "Temporada de contribuição",
 * sem data.
 */

const BASE =
  process.env.API_BASE ??
  process.env.NEXT_PUBLIC_API_BASE ??
  'https://beta.gtoverlander.com.br/backend';

/** A temporada de estreia começa em 1º/12/2026 (horário de Brasília). */
const INICIO_ESTREIA = '2026-12-01';

export interface Temporada {
  estado: 'antes' | 'aberta';
  inicio: Date;
  ultimoDia: Date;
  /** true quando é a temporada de estreia (1º/12/2026 a 31/03/2027). */
  estreia: boolean;
}

/** Data no horário de Brasília, no formato AAAA-MM-DD. */
function diaEmBrasilia(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(d);
}

export async function getTemporada(): Promise<Temporada | null> {
  try {
    const r = await fetch(`${BASE}/public/temporada`, {
      // 10 min: quando o servidor virar a temporada, a página acompanha rápido.
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) return null;
    const d = (await r.json()) as {
      estado?: string;
      temporada?: { inicio?: string; ultimoDia?: string };
    };
    const inicio = new Date(d.temporada?.inicio ?? '');
    const ultimoDia = new Date(d.temporada?.ultimoDia ?? '');
    if (isNaN(inicio.getTime()) || isNaN(ultimoDia.getTime())) return null;
    if (d.estado !== 'antes' && d.estado !== 'aberta') return null;
    return {
      estado: d.estado,
      inicio,
      ultimoDia,
      estreia: diaEmBrasilia(inicio) === INICIO_ESTREIA,
    };
  } catch {
    return null;
  }
}

/** "31 de março" / "March 31" / "31 de marzo", no horário de Brasília. */
export function diaEMes(d: Date, locale: string): string {
  const texto = new Intl.DateTimeFormat(locale, {
    timeZone: 'America/Sao_Paulo',
    day: 'numeric',
    month: 'long',
  }).format(d);
  // Em português, dia 1 se escreve "1º".
  return locale.startsWith('pt') ? texto.replace(/^1 de/, '1º de') : texto;
}
