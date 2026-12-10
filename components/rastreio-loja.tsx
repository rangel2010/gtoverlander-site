'use client';

import { useEffect } from 'react';

/**
 * Medição do clique para as lojas (26/10/2026).
 *
 * Antes, o "clique_loja" era uma regra criada no painel do GA4, fora do código,
 * e cada relatório contava de um jeito (51 eventos-chave, 47 usuários, 53
 * disparos no mesmo mês). Agora o próprio site avisa, com página e posição.
 *
 * Duas coisas acontecem em qualquer link para a loja, em qualquer página,
 * sem precisar mexer em cada botão:
 *
 * 1. Play Store: o link ganha uma etiqueta de origem (`referrer`) com
 *    utm_source=site, utm_medium=<posição do botão> e utm_campaign=<página>.
 *    O Play Console mostra as INSTALAÇÕES por essa etiqueta, que é o número
 *    que faltava. O app só lê `convite=` desse recado
 *    (apps/mobile/lib/convite-da-instalacao.ts, extrairCodigo), então a
 *    etiqueta não vira código de convite. Link que já tem `referrer` (um
 *    convite) não é tocado.
 *    A App Store não tem equivalente sem o código de provedor da conta Apple,
 *    então o link da Apple fica como está e só entra na contagem do GA4.
 *
 * 2. GA4: evento `clique_loja_site` com loja, página e posição. Só dispara se
 *    o GA4 estiver carregado, ou seja, se a pessoa aceitou os cookies.
 *
 * Origem (08/11/2026): se a pessoa chegou por um cartão do blog, o
 * CtaContextual guardou artigo, variante e posição na memória da aba; o clique
 * na loja leva esses três dados no evento (origem_*) e na etiqueta da Play
 * (utm_content = variante, utm_term = artigo).
 *
 * Posição: `data-posicao` no próprio link ou num pai; sem isso, "menu" se
 * estiver no cabeçalho, "rodape" no rodapé, "pagina" no resto.
 */
const PLAY = /^https:\/\/play\.google\.com\/store\/apps\/details/;
const APPLE = /^https:\/\/apps\.apple\.com\//;

type Gtag = (...args: unknown[]) => void;

/**
 * Código de anúncio (10/12/2026). O app mede de que anúncio vem cada conta nova:
 * cada anúncio tem um código (ex.: GTVERAO) cadastrado no painel admin, e o link
 * https://beta.gtoverlander.com.br/a/<CODIGO> conta o clique e manda a pessoa
 * pra loja do aparelho dela levando o código.
 *
 * - `?a=CODIGO` em qualquer página: 3 a 20 letras ou números, vira maiúsculas.
 *   Inválido ou ausente: nada muda.
 * - O código fica na memória da aba (sessionStorage, nunca cookie), pra valer
 *   também nas páginas que a pessoa abrir depois (/baixar, /planos...).
 * - Com código E celular (Android ou iPhone, pelo user agent), todo link de loja
 *   da página passa a apontar pro link do anúncio, inclusive o da Play com o
 *   convite FIMDEANO40 da /oferta (o anúncio entrega a mesma oferta).
 *   Os dois botões usam o mesmo endereço: o link escolhe a loja.
 * - No computador nada muda (o link do anúncio, aberto num computador, devolve
 *   pra /baixar).
 * - O link do anúncio nunca é aberto em segundo plano nem ganha parâmetros:
 *   cada acesso conta como um clique.
 */
const ANUNCIO_BASE = 'https://beta.gtoverlander.com.br/a/';
const ANUNCIO = /^https:\/\/beta\.gtoverlander\.com\.br\/a\//;
const CHAVE_ANUNCIO = 'gt-anuncio';

/** Lê `?a=` da página (e guarda), ou o código já guardado na aba. */
function codigoDoAnuncio(): string | null {
  try {
    const bruto = new URLSearchParams(window.location.search).get('a');
    if (bruto && /^[A-Za-z0-9]{3,20}$/.test(bruto)) {
      const codigo = bruto.toUpperCase();
      sessionStorage.setItem(CHAVE_ANUNCIO, codigo);
      return codigo;
    }
    const guardado = sessionStorage.getItem(CHAVE_ANUNCIO);
    return guardado && /^[A-Z0-9]{3,20}$/.test(guardado) ? guardado : null;
  } catch {
    return null;
  }
}

function ehCelular(): boolean {
  return /android|iphone|ipad|ipod/i.test(navigator.userAgent || '');
}

/** Troca os links de loja de dentro de `raiz` pelo link do anúncio. */
function apontarParaAnuncio(raiz: ParentNode, destino: string) {
  raiz.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    if (PLAY.test(a.href) || APPLE.test(a.href)) a.setAttribute('href', destino);
  });
}

function posicaoDo(a: HTMLAnchorElement): string {
  const marcado = a.closest<HTMLElement>('[data-posicao]');
  if (marcado?.dataset.posicao) return marcado.dataset.posicao;
  if (a.closest('header')) return 'menu';
  if (a.closest('footer')) return 'rodape';
  return 'pagina';
}

/** utm_source, utm_medium e utm_campaign do endereço atual, se houver. */
function utmsDaPagina(): Record<string, string> {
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

export function RastreioLoja() {
  useEffect(() => {
    const codigo = codigoDoAnuncio();
    const destinoAnuncio = codigo && ehCelular() ? ANUNCIO_BASE + codigo : null;
    // Botões que aparecem ou trocam de endereço depois (ex.: o "Baixar" que
    // escolhe a loja só no navegador) são pegos pelo observador.
    let observador: MutationObserver | null = null;
    if (destinoAnuncio) {
      apontarParaAnuncio(document, destinoAnuncio);
      observador = new MutationObserver((mudancas) => {
        for (const m of mudancas) {
          if (m.type === 'attributes' && m.target instanceof HTMLAnchorElement) {
            const a = m.target;
            if (PLAY.test(a.href) || APPLE.test(a.href)) a.setAttribute('href', destinoAnuncio);
          } else {
            m.addedNodes.forEach((n) => {
              if (n instanceof HTMLAnchorElement) {
                if (PLAY.test(n.href) || APPLE.test(n.href)) n.setAttribute('href', destinoAnuncio);
              } else if (n instanceof Element) {
                apontarParaAnuncio(n, destinoAnuncio);
              }
            });
          }
        }
      });
      observador.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['href'],
      });
    }

    function aoClicar(e: MouseEvent) {
      const alvo = e.target as Element | null;
      const a = alvo?.closest?.('a') as HTMLAnchorElement | null;
      if (!a || !a.href) return;
      // Garantia: link de loja que escapou da troca é trocado na hora do toque.
      if (destinoAnuncio && (PLAY.test(a.href) || APPLE.test(a.href))) {
        a.setAttribute('href', destinoAnuncio);
      }
      const ehAnuncio = ANUNCIO.test(a.href);
      const ehPlay = PLAY.test(a.href);
      if (!ehAnuncio && !ehPlay && !APPLE.test(a.href)) return;

      const pagina = window.location.pathname.slice(0, 80) || '/';
      const posicao = posicaoDo(a);
      // Origem guardada pelo cartão do blog (CtaContextual), se houver.
      let origem: { artigo?: string; cta?: string; pos?: string } = {};
      try {
        origem = JSON.parse(sessionStorage.getItem('gt-origem') || '{}');
      } catch {
        origem = {};
      }

      if (ehPlay) {
        try {
          const url = new URL(a.href);
          if (!url.searchParams.has('referrer')) {
            const extra = origem.cta
              ? `&utm_content=${origem.cta}&utm_term=${(origem.artigo || '').slice(0, 60)}`
              : '';
            url.searchParams.set(
              'referrer',
              `utm_source=site&utm_medium=${posicao}&utm_campaign=${pagina}${extra}`
            );
            a.href = url.toString();
          }
        } catch {
          // URL estranha: segue sem etiqueta, o clique nunca pode quebrar
        }
      }

      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      if (typeof gtag === 'function') {
        gtag('event', 'clique_loja_site', {
          loja: ehAnuncio ? 'anuncio' : ehPlay ? 'play' : 'apple',
          codigo_anuncio: ehAnuncio ? a.href.slice(ANUNCIO_BASE.length, ANUNCIO_BASE.length + 20) : undefined,
          pagina,
          posicao,
          origem_artigo: origem.artigo,
          origem_cta: origem.cta,
          origem_posicao: origem.pos,
          // utm_* da página (ex.: /oferta?utm_source=instagram), pra separar canais (04/12/2026).
          ...utmsDaPagina(),
          transport_type: 'beacon',
        });
      }
    }
    // Fase de captura: roda antes da navegação, inclusive em link que abre aba nova.
    document.addEventListener('click', aoClicar, true);
    document.addEventListener('auxclick', aoClicar, true);
    return () => {
      observador?.disconnect();
      document.removeEventListener('click', aoClicar, true);
      document.removeEventListener('auxclick', aoClicar, true);
    };
  }, []);
  return null;
}
