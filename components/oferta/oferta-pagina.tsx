'use client';

import { useEffect, useState } from 'react';
import qrcode from 'qrcode-generator';
import { Link } from '@/i18n/navigation';
import { OFERTA_APPLE, OFERTA_CODIGO, OFERTA_FIM, OFERTA_PLANOS, OFERTA_PLAY } from '@/lib/oferta';

/**
 * Página da oferta de fim de ano. Tudo o que depende do aparelho acontece aqui:
 * - contagem regressiva e troca para "Oferta encerrada" pelo relógio do aparelho;
 * - qual loja aparece primeiro (Android → Play, iPhone → App Store);
 * - no computador (tela larga, sem toque), QR code no lugar dos botões de loja;
 * - botão Copiar e a medição dele.
 *
 * Os cliques nas lojas são contados pelo RastreioLoja (evento clique_loja_site),
 * que já roda no site inteiro. O Copiar tem evento próprio, copiar_codigo_oferta,
 * pra não inflar a contagem de cliques nas lojas.
 */

const LARANJA = '#E06226';
type Aparelho = 'android' | 'iphone' | 'computador' | 'outro';
type Gtag = (...args: unknown[]) => void;

/** utm_* do endereço atual, pra medição separar Instagram de e-mail. */
function utms(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const p = new URLSearchParams(window.location.search);
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) {
      const v = p.get(k);
      if (v) out[k] = v.slice(0, 60);
    }
  } catch {
    // sem parâmetros
  }
  return out;
}

function detectar(): Aparelho {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  // iPad novo se apresenta como Mac, mas tem toque.
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'iphone';
  const semToque = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (semToque && window.innerWidth >= 900) return 'computador';
  return 'outro';
}

function useAgora() {
  const [agora, setAgora] = useState<number | null>(null);
  useEffect(() => {
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return agora;
}

function Logo() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/images/logo-gt-contorno.svg" alt="GT Overlander" className="h-10 md:h-12 w-auto block" />;
}

const Kicker = ({ children }: { children: React.ReactNode }) => (
  <p className="font-sans font-bold text-xs md:text-sm uppercase tracking-[0.2em]" style={{ color: '#ee8a55' }}>
    {children}
  </p>
);

function Contagem({ agora }: { agora: number | null }) {
  let texto = '—';
  if (agora !== null) {
    const falta = Math.max(0, OFERTA_FIM.getTime() - agora);
    const d = Math.floor(falta / 86_400_000);
    const h = Math.floor((falta % 86_400_000) / 3_600_000);
    const m = Math.floor((falta % 3_600_000) / 60_000);
    const s = Math.floor((falta % 60_000) / 1000);
    const p = (n: number) => String(n).padStart(2, '0');
    texto = `${d}d ${p(h)}:${p(m)}:${p(s)}`;
  }
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-2xl border px-4 sm:px-5 py-4 bg-[#1b3a2a]"
      style={{ borderColor: LARANJA }}
    >
      <span className="font-sans text-[#f3efe6] text-[clamp(0.85rem,4vw,1rem)] md:text-lg whitespace-nowrap">
        ⏳ <span className="sm:hidden">Termina em</span>
        <span className="hidden sm:inline">A oferta termina em</span>
      </span>
      <span className="font-sans font-extrabold tabular-nums whitespace-nowrap text-[clamp(1.15rem,6.4vw,1.6rem)] sm:text-3xl md:text-4xl" style={{ color: LARANJA }}>
        {texto}
      </span>
    </div>
  );
}

function Precos() {
  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-5 pt-3">
      {OFERTA_PLANOS.map((p) => (
        <div
          key={p.nome}
          className={`relative rounded-2xl px-5 sm:px-6 pt-6 pb-5 bg-[#1b3a2a] ${p.destaque ? 'border-2' : 'border border-[#2a4a35]'}`}
          style={p.destaque ? { borderColor: LARANJA } : undefined}
        >
          {p.destaque && (
            <span
              className="absolute -top-3.5 left-6 rounded-full px-3 py-1 text-[11px] font-sans font-bold uppercase tracking-[0.15em] text-[#1a120c]"
              style={{ backgroundColor: LARANJA }}
            >
              Mais completo
            </span>
          )}
          <p className="text-right font-sans text-sm text-[#f3efe6]/60 line-through">{p.de}</p>
          <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
            <span className="font-display uppercase text-3xl md:text-4xl" style={{ color: p.destaque ? '#ee8a55' : '#f3efe6' }}>
              {p.nome}
            </span>
            <span className="flex items-baseline gap-2 whitespace-nowrap">
              <span className="font-sans font-extrabold text-[#f3efe6] text-[clamp(1.5rem,8vw,1.875rem)] md:text-4xl lg:text-[2rem] xl:text-4xl tracking-tight">{p.por}</span>
              <span className="font-sans text-sm text-[#f3efe6]/70 whitespace-nowrap">no 1º ano</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Codigo() {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(OFERTA_CODIGO);
      ok = true;
    } catch {
      // Navegador sem acesso à área de transferência: copia pelo jeito antigo.
      const t = document.createElement('textarea');
      t.value = OFERTA_CODIGO;
      t.setAttribute('readonly', '');
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(t);
    }
    if (ok) {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (typeof gtag === 'function') {
      gtag('event', 'copiar_codigo_oferta', {
        codigo: OFERTA_CODIGO,
        pagina: window.location.pathname.slice(0, 80),
        ...utms(),
        transport_type: 'beacon',
      });
    }
  }
  return (
    <div className="rounded-2xl border-2 border-dashed px-4 sm:px-5 py-5 bg-[#1f2418] flex items-center justify-between gap-3" style={{ borderColor: LARANJA }}>
      <div className="min-w-0">
        <Kicker>Seu código</Kicker>
        <p className="font-sans font-extrabold text-[#f3efe6] text-[clamp(1.1rem,6vw,1.875rem)] md:text-4xl tracking-[0.03em] mt-1 select-all">{OFERTA_CODIGO}</p>
      </div>
      <button
        type="button"
        onClick={copiar}
        className="shrink-0 rounded-full bg-[#f3efe6] text-[#122E1F] font-sans font-bold px-4 sm:px-5 py-3 hover:opacity-90 transition-opacity"
        aria-live="polite"
      >
        {copiado ? 'Copiado!' : 'Copiar'}
      </button>
    </div>
  );
}

function BotoesLoja({ aparelho }: { aparelho: Aparelho }) {
  const play = { href: OFERTA_PLAY, rotulo: '▶ Baixar na Google Play' };
  const apple = { href: OFERTA_APPLE, rotulo: 'Baixar na App Store' };
  const [primeiro, segundo] = aparelho === 'iphone' ? [apple, play] : [play, apple];
  return (
    <div className="space-y-3">
      <a
        href={primeiro.href}
        data-posicao="oferta-principal"
        className="block text-center rounded-full font-sans font-bold text-lg text-[#1a120c] px-6 py-4 hover:opacity-90 transition-opacity"
        style={{ backgroundColor: LARANJA }}
      >
        {primeiro.rotulo}
      </a>
      <a
        href={segundo.href}
        data-posicao="oferta-secundario"
        className="block text-center rounded-full font-sans font-bold text-base text-[#f3efe6] px-6 py-3 border-2 border-[#f3efe6]/80 hover:bg-white/5 transition-colors"
      >
        {segundo.rotulo}
      </a>
    </div>
  );
}

/** QR code com o endereço desta mesma página (inclui de onde a pessoa veio). */
function QrCelular() {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    const qr = qrcode(0, 'M');
    qr.addData(window.location.href);
    qr.make();
    const n = qr.getModuleCount();
    const margem = 2;
    let caminho = '';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (qr.isDark(y, x)) caminho += `M${x + margem},${y + margem}h1v1h-1z`;
      }
    }
    const t = n + margem * 2;
    setSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#f3efe6"/><path d="${caminho}" fill="#0b1f14"/></svg>`
    );
  }, []);
  return (
    <div className="rounded-2xl bg-[#1b3a2a] border border-[#2a4a35] p-5 flex items-center gap-6">
      <div
        className="w-44 h-44 shrink-0 rounded-xl overflow-hidden bg-[#f3efe6]"
        role="img"
        aria-label="QR code que abre esta página no celular"
        dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
      />
      <div>
        <Kicker>Continue no celular</Kicker>
        <p className="font-sans font-bold text-[#f3efe6] text-xl leading-snug mt-2">
          Aponte a câmera do celular para continuar.
        </p>
        <p className="font-sans text-[#f3efe6]/70 text-sm mt-2">Ele abre esta mesma página.</p>
      </div>
    </div>
  );
}

function Passos() {
  const Num = ({ n }: { n: number }) => (
    <span
      className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-sans font-bold text-sm text-[#1a120c]"
      style={{ backgroundColor: LARANJA }}
    >
      {n}
    </span>
  );
  return (
    <div className="rounded-2xl bg-[#1b3a2a] border border-[#2a4a35] p-6">
      <Kicker>Como pegar</Kicker>
      <ol className="mt-5 space-y-5 font-sans text-[#f3efe6] leading-relaxed">
        <li className="flex gap-4">
          <Num n={1} />
          <span>Baixe o app e crie sua conta.</span>
        </li>
        <li className="flex gap-4">
          <Num n={2} />
          <span>
            <strong>Android:</strong> a oferta aparece no cadastro.
            <br />
            <strong>iPhone:</strong> na tela da oferta, toque em “Tenho um código” e informe <strong>{OFERTA_CODIGO}</strong>.
          </span>
        </li>
        <li className="flex gap-4">
          <Num n={3} />
          <span>
            Já tem o app? Abra o app e, em Perfil, informe o código <strong>{OFERTA_CODIGO}</strong>.
          </span>
        </li>
      </ol>
    </div>
  );
}

/**
 * Linhas pequenas do fim. A das 48 horas (06/12/2026): a página conta até 31/12,
 * mas dentro do app cada pessoa tem 48 horas a partir do momento em que vê a
 * oferta. Sem ela, quem volta dias depois acha que foi enganado.
 */
function LinhasFinais() {
  return (
    <div className="space-y-2 font-sans text-sm text-[#f3efe6]/60 text-center lg:text-left">
      <p>Depois que a oferta abrir no app, você tem 48 horas para aproveitar.</p>
      <p>Oferta válida para a primeira assinatura. A cobrança é feita pela loja do seu celular.</p>
    </div>
  );
}

function Encerrada() {
  return (
    <div className="max-w-xl mx-auto px-6 py-16 min-h-[100dvh] flex flex-col justify-center">
      <Logo />
      <div className="mt-10">
        <Kicker>Oferta de fim de ano</Kicker>
        <h1 className="font-display uppercase text-[#f3efe6] text-5xl md:text-6xl leading-[1.05] mt-4">Oferta encerrada</h1>
        <p className="font-sans text-[#f3efe6]/80 text-lg leading-relaxed mt-5">
          A oferta de fim de ano terminou em 31 de dezembro. Obrigado por viajar com o GT Overlander.
        </p>
        <Link
          href="/"
          className="inline-block mt-8 rounded-full font-sans font-bold text-lg text-[#1a120c] px-8 py-4 hover:opacity-90 transition-opacity"
          style={{ backgroundColor: LARANJA }}
        >
          Ir para a página inicial
        </Link>
      </div>
    </div>
  );
}

export function OfertaPagina({ encerradaNoServidor }: { encerradaNoServidor: boolean }) {
  const agora = useAgora();
  const [aparelho, setAparelho] = useState<Aparelho | null>(null);
  useEffect(() => setAparelho(detectar()), []);

  const encerrada = encerradaNoServidor || (agora !== null && agora >= OFERTA_FIM.getTime());

  return (
    // Camada em tela cheia por cima do cabeçalho e do rodapé do site (z-40),
    // abaixo do aviso de cookies (z-50) — mesmo esquema do /convite.
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-[#071610]">
      {encerrada ? (
        <Encerrada />
      ) : (
        <div className="max-w-7xl mx-auto px-5 md:px-10 pt-8 md:pt-14 pb-44 lg:pb-14">
          {/* Folga no fim (pb-44) pro aviso de cookies, que no celular ocupa a
              largura toda embaixo, não cobrir as últimas linhas. */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-8 lg:gap-14">
            {/* Coluna da oferta */}
            <div className="space-y-6 min-w-0">
              <Logo />
              <Kicker>Oferta de fim de ano</Kicker>
              <h1 className="font-display uppercase text-[#f3efe6] leading-[1.02] text-[clamp(2.4rem,14vw,3.4rem)] sm:text-6xl lg:text-7xl">
                Seu ano na estrada com
                <span className="block mt-2 text-[clamp(3.6rem,22vw,5.2rem)] sm:text-8xl lg:text-[9.5rem] leading-none" style={{ color: LARANJA }}>
                  40% OFF
                </span>
              </h1>
              <p className="font-sans text-[#f3efe6]/85 text-lg md:text-xl leading-relaxed">
                No plano anual do GT Overlander, no primeiro ano. Só até o fim da contagem.
              </p>
              <Contagem agora={agora} />
              <Precos />
              {/* No computador as linhas finais ficam aqui, na coluna da esquerda:
                  o aviso de cookies abre no canto de baixo à direita e cobria
                  essas linhas quando ficavam embaixo do "Como pegar" (06/12). */}
              <div className="hidden lg:block">
                <LinhasFinais />
              </div>
            </div>

            {/* Coluna de ação */}
            <div className="space-y-6 lg:pt-4 min-w-0">
              {aparelho === 'computador' && <QrCelular />}
              <Codigo />
              {aparelho === null ? (
                <div className="h-[132px]" aria-hidden />
              ) : (
                aparelho !== 'computador' && <BotoesLoja aparelho={aparelho} />
              )}
              <Passos />
              <div className="lg:hidden">
                <LinhasFinais />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
