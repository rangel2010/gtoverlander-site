import type { ReactNode } from 'react';

/**
 * Temporada de contribuição (13/12/2026), na página de planos.
 *
 * A cada 3 meses, os melhores colaboradores ganham 1 ano de assinatura Pro e os
 * 3 primeiros levam a medalha de campeão da temporada. A primeira começa em
 * 1º de janeiro de 2027.
 *
 * Regras do texto (briefing de 13/12): nenhum número de ganhadores, de pontos ou
 * de pontuação mínima (muda no painel sem aviso); não chamar de concurso nem de
 * sorteio; não falar em viagem ganha; só pontua validação feita NO LOCAL, lugar
 * cadastrado quando outra pessoa confirma, e amigo que usa o app.
 *
 * Bloco sempre em verde escuro (não segue o modo claro/escuro): é o destaque da
 * página. Desenhos em SVG próprio, nas cores da marca; nada de emoji.
 */

const CREME = '#f3efe6';
const LARANJA = '#E06226';
const VERDE_CLARO = '#2f5a41';

export interface TextosTemporada {
  kicker: string;
  titulo: string;
  lead1: string;
  lead2: string;
  premio: string;
  medalha: string;
  a1t: string;
  a1d: string;
  a2t: string;
  a2d: string;
  a3t: string;
  a3d: string;
  todos: string;
  cta: string;
}

/** Passou por um lugar: estrada até o horizonte e o pin confirmado. */
function DesenhoValidar() {
  return (
    <svg viewBox="0 0 240 150" className="w-full h-auto" aria-hidden>
      <circle cx="186" cy="44" r="18" fill={LARANJA} opacity="0.9" />
      <path d="M0 98 C40 70 70 80 100 70 C130 60 160 72 240 58 L240 150 L0 150Z" fill={VERDE_CLARO} />
      <path d="M0 112 C50 92 90 100 130 92 C170 84 200 96 240 86 L240 150 L0 150Z" fill="#244a34" />
      <path d="M92 150 C104 128 112 112 124 98 L130 98 C128 114 130 130 150 150Z" fill="#1a3326" />
      <path d="M121 146 L124 132 M126 122 L127 112 M128 105 L128.5 100" stroke={CREME} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <g transform="translate(58 18)">
        <path d="M24 0 C10.7 0 0 10.4 0 23.3 C0 40.8 24 64 24 64 C24 64 48 40.8 48 23.3 C48 10.4 37.3 0 24 0Z" fill={LARANJA} />
        <circle cx="24" cy="23" r="14" fill={CREME} />
        <path d="M17 23.5 L22 28.5 L31.5 18" stroke={LARANJA} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <ellipse cx="82" cy="86" rx="12" ry="3" fill="#0f2419" opacity="0.6" />
      <path d="M168 78 l6 -10 l6 10Z M190 82 l5 -8 l5 8Z" fill="#1a3326" />
    </svg>
  );
}

/** Achou um lugar novo: mapa dobrado, trilha tracejada e um pin novo. */
function DesenhoCadastrar() {
  return (
    <svg viewBox="0 0 240 150" className="w-full h-auto" aria-hidden>
      <g transform="translate(34 22)">
        <path d="M0 14 L54 0 L118 14 L172 0 L172 100 L118 114 L54 100 L0 114Z" fill={VERDE_CLARO} />
        <path d="M54 0 L54 100 M118 14 L118 114" stroke="#1a3326" strokeWidth="2" />
        <path d="M12 92 C34 80 30 56 58 56 C86 56 80 84 108 78 C126 74 128 52 146 44" stroke={CREME} strokeWidth="2.5" fill="none" strokeDasharray="5 6" strokeLinecap="round" opacity="0.8" />
        <circle cx="12" cy="92" r="4" fill={CREME} />
        <path d="M30 30 l8 -12 l8 12Z" fill="#1a3326" />
        <path d="M78 98 c6 -8 14 -8 20 0" stroke="#1a3326" strokeWidth="3" fill="none" />
      </g>
      <g transform="translate(160 8)">
        <path d="M22 0 C9.8 0 0 9.5 0 21.4 C0 37.4 22 58.6 22 58.6 C22 58.6 44 37.4 44 21.4 C44 9.5 34.2 0 22 0Z" fill={LARANJA} />
        <circle cx="22" cy="21" r="13" fill={CREME} />
        <path d="M22 14 L22 28 M15 21 L29 21" stroke={LARANJA} strokeWidth="3.6" strokeLinecap="round" />
      </g>
      <path d="M212 12 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2Z" fill={CREME} opacity="0.85" />
      <path d="M150 26 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5Z" fill={CREME} opacity="0.6" />
    </svg>
  );
}

/** Traga seus amigos: três viajantes lado a lado, ligados pela mesma estrada. */
function DesenhoAmigos() {
  const Pessoa = ({ x, cor, escala = 1 }: { x: number; cor: string; escala?: number }) => (
    <g transform={`translate(${x} ${118 - 70 * escala}) scale(${escala})`}>
      <circle cx="26" cy="18" r="15" fill={cor} />
      <path d="M0 70 C0 46 12 36 26 36 C40 36 52 46 52 70Z" fill={cor} />
    </g>
  );
  return (
    <svg viewBox="0 0 240 150" className="w-full h-auto" aria-hidden>
      <path d="M0 124 C60 112 180 112 240 124 L240 150 L0 150Z" fill={VERDE_CLARO} />
      <path d="M16 136 C80 126 160 126 224 136" stroke={CREME} strokeWidth="2.5" strokeDasharray="8 8" strokeLinecap="round" opacity="0.6" fill="none" />
      <Pessoa x={34} cor="#3d6b50" escala={0.85} />
      <Pessoa x={154} cor="#3d6b50" escala={0.85} />
      <Pessoa x={93} cor={LARANJA} escala={1.05} />
      <g transform="translate(150 22)">
        <circle cx="16" cy="16" r="16" fill={CREME} />
        <path d="M16 8 L16 24 M8 16 L24 16" stroke={LARANJA} strokeWidth="3.6" strokeLinecap="round" />
      </g>
      <path d="M58 30 C52 22 40 26 46 36 L58 46 L70 36 C76 26 64 22 58 30Z" fill={LARANJA} opacity="0.85" transform="translate(-14 -6) scale(0.8)" />
    </svg>
  );
}

/** Medalha de campeão da temporada. */
function DesenhoMedalha() {
  return (
    <svg viewBox="0 0 120 150" className="w-full h-auto" aria-hidden>
      <path d="M30 0 L52 0 L72 52 L52 60Z" fill={LARANJA} />
      <path d="M90 0 L68 0 L48 52 L68 60Z" fill="#b84916" />
      <circle cx="60" cy="98" r="44" fill="#e9b949" />
      <circle cx="60" cy="98" r="35" fill="none" stroke="#c99526" strokeWidth="4" />
      <path d="M60 72 L67.6 87.4 L84.6 89.9 L72.3 101.9 L75.2 118.8 L60 110.8 L44.8 118.8 L47.7 101.9 L35.4 89.9 L52.4 87.4Z" fill="#fff6da" />
    </svg>
  );
}

function Cartao({ desenho, titulo, desc }: { desenho: ReactNode; titulo: string; desc: string }) {
  return (
    <div className="rounded-2xl bg-[#1a3d29] border border-white/10 overflow-hidden flex flex-col">
      <div className="bg-[#16352a] px-6 pt-6 pb-2">{desenho}</div>
      <div className="p-6 pt-5">
        <h4 className="font-display uppercase text-2xl leading-tight" style={{ color: CREME }}>
          {titulo}
        </h4>
        <p className="font-sans text-sm leading-relaxed mt-2.5" style={{ color: 'rgba(243,239,230,0.78)' }}>
          {desc}
        </p>
      </div>
    </div>
  );
}

export function TemporadaContribuicao({ textos, botao }: { textos: TextosTemporada; botao: ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#122E1F] overflow-hidden relative">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle at 85% 0%, rgba(224,98,38,0.22), transparent 45%)' }}
        aria-hidden
      />
      <div className="relative p-7 md:p-12">
        {/* Abertura + prêmio */}
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 lg:gap-14 items-center">
          <div>
            <p className="font-sans font-bold text-xs uppercase tracking-[0.2em]" style={{ color: '#ee8a55' }}>
              {textos.kicker}
            </p>
            <h3 className="font-display uppercase text-4xl md:text-6xl leading-[1.05] mt-4" style={{ color: CREME }}>
              {textos.titulo}
            </h3>
            <p className="font-sans text-base md:text-lg leading-relaxed mt-6" style={{ color: 'rgba(243,239,230,0.88)' }}>
              {textos.lead1}
            </p>
            <p className="font-sans text-base md:text-lg leading-relaxed mt-4 font-semibold" style={{ color: CREME }}>
              {textos.lead2}
            </p>
          </div>
          <div className="rounded-2xl border-2 p-6 md:p-7 flex flex-col sm:flex-row sm:items-center gap-5 bg-[#0d2418]" style={{ borderColor: LARANJA }}>
            <div className="w-20 sm:w-24 lg:w-28 shrink-0">
              <DesenhoMedalha />
            </div>
            <div>
              <p className="font-sans font-semibold text-lg md:text-xl leading-snug" style={{ color: CREME }}>
                {textos.premio}
              </p>
              <p className="font-sans text-sm leading-relaxed mt-2" style={{ color: 'rgba(243,239,230,0.75)' }}>
                {textos.medalha}
              </p>
            </div>
          </div>
        </div>

        {/* Os três jeitos de pontuar */}
        <div className="grid md:grid-cols-3 gap-5 mt-10 md:mt-12">
          <Cartao desenho={<DesenhoValidar />} titulo={textos.a1t} desc={textos.a1d} />
          <Cartao desenho={<DesenhoCadastrar />} titulo={textos.a2t} desc={textos.a2d} />
          <Cartao desenho={<DesenhoAmigos />} titulo={textos.a3t} desc={textos.a3d} />
        </div>

        {/* Fecho */}
        <div className="mt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <p className="font-sans text-base leading-relaxed max-w-xl" style={{ color: 'rgba(243,239,230,0.85)' }}>
            {textos.todos}
          </p>
          <div className="shrink-0">{botao}</div>
        </div>
      </div>
    </div>
  );
}
