import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { OfertaPagina } from '@/components/oferta/oferta-pagina';
import { OFERTA_FIM } from '@/lib/oferta';

/**
 * /oferta — Oferta de fim de ano (40% OFF no anual), criada em 04/12/2026.
 * Divulgada no Instagram e por e-mail (?utm_source=instagram / email).
 *
 * Página SÓ POR LINK: fora do menu, do rodapé e do sitemap, com noindex. Cobre o
 * cabeçalho e o rodapé do site. Só português; /en/oferta e /es/oferta respondem
 * com o mesmo texto, pra quem tem o navegador em outra língua não cair num 404.
 * Regras e dados da oferta: lib/oferta.ts.
 */

// Refeita a cada 5 min: depois do fim, o próprio servidor já entrega "encerrada".
export const revalidate = 300;

const IMG = 'https://www.gtoverlander.com.br/oferta/compartilhar.png?v=1';

export const metadata: Metadata = {
  title: { absolute: 'Oferta de fim de ano · 40% OFF no GT Overlander' },
  description: 'Seu ano na estrada com 40% OFF no plano anual do GT Overlander, no primeiro ano. Use o código FIMDEANO40.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Seu ano na estrada com 40% OFF',
    description: 'No plano anual do GT Overlander, no primeiro ano. Código FIMDEANO40, por tempo limitado.',
    type: 'website',
    images: [{ url: IMG, width: 1200, height: 630, type: 'image/png', alt: 'Seu ano na estrada com 40% OFF · código FIMDEANO40' }],
  },
  twitter: { card: 'summary_large_image', images: [IMG] },
  alternates: { canonical: 'https://www.gtoverlander.com.br/oferta' },
};

export default function OfertaPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  return <OfertaPagina encerradaNoServidor={Date.now() >= OFERTA_FIM.getTime()} />;
}
