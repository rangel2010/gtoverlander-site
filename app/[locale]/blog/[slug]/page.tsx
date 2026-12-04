import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
// Link do i18n (não o de 'next/link'): sem ele, artigo em ES/EN gera link
// interno sem o prefixo /es ou /en e cai em 404 na rota PT.
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Headphones, Map as MapIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShareButtons } from '@/components/blog/share-buttons';
import {
  getPostBySlug,
  getAllPosts,
  getRelatedPosts,
  findPostTranslationsBySlug,
} from '@/lib/sanity/queries';
import { slugParecido } from '@/lib/sanity/slug-parecido';
import { urlForImage } from '@/lib/sanity/image';
import { pillarTitle } from '@/lib/sanity/types';
import { NewsletterBlog } from '@/components/sections/newsletter-blog';
import { CommentSection } from '@/components/blog/comments/comment-section';
import { APPROVED_COMMENTS_QUERY } from '@/lib/comments';
import { sanityClient } from '@/lib/sanity/client';
import type { CommentDTO } from '@/lib/comments';
import {
  articleLd,
  breadcrumbLd,
  jsonLdScriptProps,
  DEFAULT_AUTHOR_BIO, postModifiedAt } from '@/lib/seo';
import { getTranslations } from 'next-intl/server';
import { getRotasDoArtigo, getFichaRota, cidade } from '@/lib/rotas';
import type { FichaRota } from '@/lib/rotas';
import { MAPAS, MARCA_MAPA, getPontosMapa } from '@/lib/mapas';
import { MapaPontos } from '@/components/blog/mapa-pontos';
import { CtaContextual } from '@/components/blog/cta-contextual';
import { PILOTOS, dividirAntesDoTitulo } from '@/lib/cta-pilotos';
import { temLayoutNovo, topicosDoCorpo, slugDeTitulo } from '@/lib/layout-piloto';
import { IndiceTopicos } from '@/components/blog/indice-topicos';
import { BlocoApp } from '@/components/blog/bloco-app';

interface PageProps {
  params: { slug: string; locale: string };
}

// Pré-renderiza todos os posts publicados em build
export async function generateStaticParams({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const posts = await getAllPosts(locale as import('@/lib/sanity/types').BlogLocale);
  return posts.map((p) => ({ slug: p.slug }));
}

// Revalida a cada 60s pra pegar posts editados
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = (params.locale ?? 'pt') as import('@/lib/sanity/types').BlogLocale;
  const post = await getPostBySlug(params.slug, locale);
  if (!post) return { title: 'Post não encontrado' };

  const imageUrl = urlForImage(post.coverImage)?.width(1200).height(630).url();

  return {
    // O layout acrescenta " · GT Overlander" (16 caracteres). O Google corta
    // o título por volta de 60; se o título do post já ocupa esse espaço, o
    // sufixo só empurra o fim da frase pra fora. Nesses casos, sai sem sufixo.
    title: post.title.length > 44 ? { absolute: post.title } : post.title,
    description: post.description,
    // Blog posts são escritos nativamente por locale — só gera hreflang
    // dos idiomas que realmente existem (via linkedTranslations), evitando
    // que o Google indexe /en/blog/slug-pt que não existe e gera 404.
    alternates: (() => {
      const www = 'https://www.gtoverlander.com.br';
      const canonicalPath = locale === 'pt' ? `/blog/${params.slug}` : `/${locale}/blog/${params.slug}`;
      const languages: Record<string, string> = {};

      // pt-BR / x-default: usa o slug real do post em PT — a própria página
      // se locale já for pt, ou o slug da tradução linkada, se existir.
      // Nunca reaproveita o slug de outro idioma sob o caminho sem prefixo
      // (bug anterior: gerava /blog/slug-en e /blog/slug-es, que não existem
      // e viram 404 — visto no relatório de indexação do Search Console).
      const ptSlug =
        locale === 'pt'
          ? params.slug
          : post.linkedTranslations?.find((t) => t.locale === 'pt')?.slug;
      if (ptSlug) {
        languages['pt-BR'] = `${www}/blog/${ptSlug}`;
        languages['x-default'] = `${www}/blog/${ptSlug}`;
      }

      // Adiciona hreflang só dos idiomas que têm tradução linkada
      for (const t of post.linkedTranslations ?? []) {
        if (t.locale === 'en') languages['en'] = `${www}/en/blog/${t.slug}`;
        if (t.locale === 'es') languages['es'] = `${www}/es/blog/${t.slug}`;
      }
      // A própria página também entra na lista (11/10/2026). As traduções
      // linkadas nunca incluem o post atual, então os artigos em en/es saíam
      // sem se declarar — 124 de 130 no sitemap. O Google pede que cada
      // versão liste a si mesma; sem isso pode ignorar o conjunto inteiro.
      if (locale === 'en' || locale === 'es') languages[locale] = `${www}${canonicalPath}`;
      return { canonical: `${www}${canonicalPath}`, languages };
    })(),
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: postModifiedAt(post),
      authors: [post.authorName],
      images: imageUrl ? [{ url: imageUrl, width: 1200, height: 630, alt: post.coverImageAlt }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

const DATE_LOCALES: Record<string, string> = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };

function formatDate(iso: string, locale = 'pt') {
  return new Date(iso).toLocaleDateString(DATE_LOCALES[locale] ?? 'pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Componentes customizados pra renderizar markdown com a paleta GT
/** Texto puro de dentro de um título, pra montar a âncora do índice. */
function textoDosFilhos(n: React.ReactNode): string {
  if (n === null || n === undefined || typeof n === 'boolean') return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(textoDosFilhos).join('');
  const filho = (n as { props?: { children?: React.ReactNode } }).props?.children;
  return filho === undefined ? '' : textoDosFilhos(filho);
}

const markdownComponents = {
  // "# " no corpo do post vira H2: a página já tem o H1 (o título do post).
  // Onze posts antigos começam o texto com um "# título" e ficavam com dois H1.
  // O id vem do mesmo cálculo do índice de tópicos (lib/layout-piloto.ts), e
  // o scroll-mt deixa o título visível quando a âncora salta até ele.
  h1: ({ children }: { children?: React.ReactNode }) => (
    <h2 id={slugDeTitulo(textoDosFilhos(children))} className="scroll-mt-24 text-3xl md:text-4xl text-gt-text mt-12 mb-6">{children}</h2>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 id={slugDeTitulo(textoDosFilhos(children))} className="scroll-mt-24 text-2xl md:text-3xl text-gt-text mt-12 mb-5">{children}</h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="font-sans text-xl font-medium text-gt-text mt-8 mb-4 normal-case">
      {children}
    </h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="text-gt-text leading-relaxed mb-5 font-sans">{children}</p>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="border-l-2 border-gt-orange pl-5 my-6 italic text-gt-text-muted font-sans">
      {children}
    </blockquote>
  ),
  a: ({ children, href }: { children?: React.ReactNode; href?: string }) => {
    const isExternal = href?.startsWith('http');
    return (
      <a
        href={href}
        {...(isExternal
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
        className="text-gt-orange-text hover:underline"
      >
        {children}
      </a>
    );
  },
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-medium text-gt-text">{children}</strong>
  ),
  em: ({ children }: { children?: React.ReactNode }) => (
    <em className="italic">{children}</em>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="list-disc pl-6 mb-5 text-gt-text font-sans space-y-2">
      {children}
    </ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="list-decimal pl-6 mb-5 text-gt-text font-sans space-y-2">
      {children}
    </ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="leading-relaxed">{children}</li>
  ),
  hr: () => <hr className="my-10 border-gt-border" />,
  code: ({ children }: { children?: React.ReactNode }) => (
    <code className="bg-gt-card text-gt-text px-1.5 py-0.5 rounded text-sm font-mono">
      {children}
    </code>
  ),
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="my-8 overflow-x-auto">
      <table className="w-full border-collapse font-sans text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => (
    <thead className="border-b border-gt-border-strong text-gt-text-muted">
      {children}
    </thead>
  ),
  th: ({ children }: { children?: React.ReactNode }) => (
    <th className="text-left py-3 px-4 font-medium">{children}</th>
  ),
  td: ({ children }: { children?: React.ReactNode }) => (
    <td className="py-3 px-4 border-b border-gt-border text-gt-text">
      {children}
    </td>
  ),
  img: ({ src, alt }: { src?: string; alt?: string }) => (
    <figure className="my-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt || ''}
        className="rounded-lg w-full"
      />
      {alt && (
        <figcaption className="text-sm text-gt-text-dim mt-3 text-center font-sans italic">
          {alt}
        </figcaption>
      )}
    </figure>
  ),
};

export default async function PostPage({ params }: PageProps) {
  const locale = (params.locale ?? 'pt') as import('@/lib/sanity/types').BlogLocale;
  const post = await getPostBySlug(params.slug, locale);

  if (!post) {
    // O slug pode existir, só em outro idioma. /blog/<slug-en>,
    // /es/blog/<slug-en> e /en/blog/<slug-es> vieram de dois bugs antigos (o
    // hreflang montando URL sem prefixo, e os links do blog perdendo o prefixo
    // de locale) — o Search Console tem 281 dessas em "Não encontrado (404)".
    // Mandar o visitante pro artigo certo é melhor que devolver erro, e libera
    // o orçamento de rastreamento gasto nelas.
    // 06/10/2026: se o artigo tem tradução no idioma pedido, vai pra ela
    // (quem abriu /en/... quer ler em inglês); senão, pro idioma original.
    const achado = await findPostTranslationsBySlug(params.slug);
    if (achado && achado.locale !== locale) {
      const traducao = achado.translations.find((t) => t.locale === locale);
      if (traducao && (await getPostBySlug(traducao.slug, locale))) {
        permanentRedirect(locale === 'pt' ? `/blog/${traducao.slug}` : `/${locale}/blog/${traducao.slug}`);
      }
      permanentRedirect(
        achado.locale === 'pt'
          ? `/blog/${params.slug}`
          : `/${achado.locale}/blog/${params.slug}`
      );
    }
    // Slug antigo ou com erro de digitação: vai pro artigo mais parecido,
    // quando não há dúvida (lib/sanity/slug-parecido.ts).
    const parecido = await slugParecido(params.slug, locale);
    if (parecido) {
      permanentRedirect(locale === 'pt' ? `/blog/${parecido}` : `/${locale}/blog/${parecido}`);
    }
    notFound();
  }

  const related = await getRelatedPosts(post.slug, post.category, locale);

  // Caminho de volta blog → página da rota (06/10/2026). Páginas de rota são só
  // em português, então o cartão só aparece no artigo em PT.
  const rotasDoArtigo = locale === 'pt' ? await getRotasDoArtigo(post._id) : [];
  const fichasDoArtigo = await Promise.all(rotasDoArtigo.map((r) => getFichaRota(r.appRouteId)));
  const rotasProntas = rotasDoArtigo
    .map((rota, i) => ({ rota, ficha: fichasDoArtigo[i] }))
    .filter((c) => c.ficha);

  // URL absoluta pra compartilhamento. PT não leva prefixo (localePrefix
  // 'as-needed'); EN e ES levam, senão o link compartilhado cai em 404.
  const shareUrl =
    locale === 'pt'
      ? `https://www.gtoverlander.com.br/blog/${post.slug}`
      : `https://www.gtoverlander.com.br/${locale}/blog/${post.slug}`;
  const tc = await getTranslations('common');

  // Busca os comentários já aprovados no servidor, pra virem prontos no HTML
  // (bom pro Google indexar, e some com a "piscada" de conteúdo vazio).
  const initialComments =
    locale === 'pt' && post.commentsEnabled && sanityClient
      ? await sanityClient.fetch<CommentDTO[]>(APPROVED_COMMENTS_QUERY, {
          postId: post._id,
        })
      : [];
  // Mapa de pontos no meio do texto (19/10/2026): uma linha "[[mapa:<chave>]]"
  // no corpo marca onde ele entra. Sem a linha, o corpo sai inteiro como antes.
  // Se o mapa não carregar, a linha some e o texto segue normal.
  const marca = post.body?.match(MARCA_MAPA);
  const chaveMapa = marca?.[1];
  const pontosMapa = chaveMapa ? await getPontosMapa(chaveMapa) : null;
  const [corpoAntes, corpoDepois] = marca
    ? [post.body.slice(0, marca.index), post.body.slice((marca.index ?? 0) + marca[0].length)]
    : [post.body, ''];

  // Pilotos da ponte blog → app (08/11/2026): cartão depois da resposta, só em PT.
  // Layout novo do artigo (04/12/2026): índice de tópicos, bloco do app no fim
  // da leitura e CTA final na frente da newsletter. Por enquanto só na lista
  // de pilotos de lib/layout-piloto.ts.
  const layoutNovo = temLayoutNovo(post.slug, locale);
  const topicos = layoutNovo ? topicosDoCorpo(post.body ?? '') : [];
  // A mesma seção de sempre, agora guardada numa variável pra poder entrar
  // ANTES da newsletter no layout novo. Atrás dela, quem terminava o artigo
  // passava por compartilhar, tags, autor, comentários e newsletter antes de
  // ver a primeira chamada de verdade.
  const ctaFinalSecao = (
    <section className="bg-gt-bg py-12 md:py-16 border-t border-gt-border">
      <div className="container-narrow text-center">
        <h2 className="text-2xl md:text-3xl text-gt-text mb-4">
          Pronto pra rodar essa rota?
        </h2>
        <p className="text-gt-text-muted mb-6 font-sans">
          Baixa o GT e começa a planejar agora.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Button href="/baixar">{tc('baixarGratis')}</Button>
          <Button href="/planos" variant="outline">
            {tc('explorarPlanos')}
          </Button>
        </div>
      </div>
    </section>
  );
  const piloto = locale === 'pt' ? PILOTOS[post.slug] : undefined;
  const cartaoRotaTopo = piloto?.cartaoRotaTopo ?? 'manter';
  const rotaDoPiloto = piloto?.variante === 'rota' ? rotasProntas[0] : undefined;
  const ctaPiloto =
    piloto && (piloto.variante !== 'rota' || rotaDoPiloto) ? (
      <CtaContextual
        variante={piloto.variante}
        artigo={post.slug}
        posicao={piloto.posicao}
        titulo={piloto.titulo}
        frase={
          rotaDoPiloto
            ? `A rota de ${cidade(rotaDoPiloto.ficha!.origem.nome)} a ${cidade(rotaDoPiloto.ficha!.destino.nome)} já está pronta no GT: ${rotaDoPiloto.ficha!.km.toLocaleString('pt-BR')} km${rotaDoPiloto.ficha!.dias ? `, ${rotaDoPiloto.ficha!.dias} ${rotaDoPiloto.ficha!.dias === 1 ? 'dia' : 'dias'}` : ''}, parada por parada.`
            : piloto.frase ?? ''
        }
        botao={piloto.botao}
        href={rotaDoPiloto ? `/rotas/${rotaDoPiloto.rota.slug}` : piloto.destino ?? '/baixar'}
      />
    ) : null;
  // Onde o cartão entra: no trecho de texto que tiver o título de referência.
  let [antesA, antesB] = [corpoAntes, ''];
  let [depoisA, depoisB] = [corpoDepois, ''];
  let ctaNoAntes = false;
  let ctaNoDepois = false;
  if (ctaPiloto && piloto) {
    const d1 = dividirAntesDoTitulo(corpoAntes, piloto.antesDe);
    if (d1) { [antesA, antesB] = d1; ctaNoAntes = true; }
    else {
      const d2 = dividirAntesDoTitulo(corpoDepois, piloto.antesDe);
      if (d2) { [depoisA, depoisB] = d2; ctaNoDepois = true; }
    }
  }
  // Cartão de rota (desenhos A + D, escolhidos pelo Rangel em 04/12/2026).
  //
  // Era o quadro mais apagado dos três e manda pra página que converte 17,3%
  // na busca orgânica, contra 3,9% do artigo. Estava invertido. Agora ele
  // ganha a barra laranja da família, o emoji virou ícone de verdade e o link
  // sublinhado virou botão.
  //
  // D é o caso de VÁRIAS rotas, que deixou de ser hipótese em 04/12: o artigo
  // "O que é obrigatório na Argentina" passou a servir as três rotas da Ruta
  // 40. Empilhar três cartões A seria uma parede; vira lista com um "Ver" por
  // linha.
  const linhaDados = (ficha: FichaRota) =>
    [
      `${cidade(ficha.origem.nome)} → ${cidade(ficha.destino.nome)}`,
      `${ficha.km.toLocaleString('pt-BR')} km`,
      ficha.dias ? `${ficha.dias} ${ficha.dias === 1 ? 'dia' : 'dias'}` : null,
      ficha.paradas?.length ? `${ficha.paradas.length} paradas` : null,
    ]
      .filter(Boolean)
      .join(' · ');

  const kickerRotas = (
    <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-gt-orange-text mb-3 font-sans">
      <MapIcon size={14} aria-hidden="true" />
      {rotasProntas.length > 1
        ? `${rotasProntas.length} rotas prontas no app`
        : 'Rota pronta no app'}
    </p>
  );

  const cartaoRotas = (
    <aside
      className="mb-10 bg-gt-card border border-gt-border border-l-4 border-l-gt-orange rounded-lg p-5 md:p-6 font-sans"
      aria-label="Rota pronta no GT Overlander"
    >
      {kickerRotas}

      {rotasProntas.length === 1 ? (
        <>
          <p className="text-[17px] font-medium text-gt-text leading-snug mb-1.5">
            {rotasProntas[0].rota.titulo || rotasProntas[0].ficha!.titulo}
          </p>
          <p className="text-sm text-gt-text-muted mb-5">
            {linhaDados(rotasProntas[0].ficha!)}
          </p>
          <Link
            href={`/rotas/${rotasProntas[0].rota.slug}`}
            className="inline-flex items-center justify-center bg-gt-orange text-white font-semibold text-sm px-6 py-3 rounded-md hover:opacity-90 transition-opacity no-underline"
          >
            Ver a rota parada por parada
          </Link>
        </>
      ) : (
        <ul className="list-none p-0 m-0 border-t border-gt-border">
          {rotasProntas.map(({ rota, ficha }) => (
            <li
              key={rota._id}
              className="flex items-center justify-between gap-4 py-3 border-b border-gt-border last:border-b-0"
            >
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-gt-text leading-snug">
                  {rota.titulo || ficha!.titulo}
                </p>
                <p className="text-[13px] text-gt-text-muted">{linhaDados(ficha!)}</p>
              </div>
              <Link
                href={`/rotas/${rota.slug}`}
                className="flex-shrink-0 inline-flex items-center justify-center border border-gt-border-strong text-gt-orange-text font-semibold text-sm px-5 py-2.5 rounded-md hover:bg-gt-card-hover transition-colors no-underline"
              >
                Ver
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );

  const coverUrl = urlForImage(post.coverImage)
    ?.width(1600)
    .height(900)
    .url();

  return (
    <>
      {/* Schema.org Article + Breadcrumb */}
      <script {...jsonLdScriptProps(articleLd(post, locale))} />
      <script
        {...jsonLdScriptProps(
          breadcrumbLd([
            { name: 'Blog', url: locale === 'pt' ? '/blog' : `/${locale}/blog` },
            { name: pillarTitle(post.category, locale), url: locale === 'pt' ? `/blog/${post.category}` : `/${locale}/blog/${post.category}` },
            { name: post.title, url: locale === 'pt' ? `/blog/${post.slug}` : `/${locale}/blog/${post.slug}` },
          ])
        )}
      />

      <article>
        <header className="bg-gt-bg pt-16 md:pt-20 pb-10 md:pb-14">
          <div className="container-narrow">
            <Link
              href={`/blog/${post.category}`}
              className="text-xs uppercase tracking-wider text-gt-orange-text hover:text-gt-orange-text font-sans inline-block mb-5"
            >
              {pillarTitle(post.category, locale)}
            </Link>
            <h1 className="text-4xl md:text-5xl text-gt-text leading-[1.05] mb-6">
              {post.title}
            </h1>
            <p className="text-lg text-gt-text-muted leading-relaxed mb-8 font-sans">
              {post.description}
            </p>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4 text-sm text-gt-text-dim font-sans">
                <span>{post.authorName}</span>
                <span>·</span>
                <time dateTime={post.publishedAt}>
                  {formatDate(post.publishedAt, locale)}
                </time>
              </div>
              <ShareButtons
                url={shareUrl}
                title={post.title}
                variant="compact"
              />
            </div>
          </div>
        </header>

        {coverUrl && (
          <div className="relative aspect-[16/9] max-w-6xl mx-auto px-6">
            <div className="relative w-full h-full rounded-lg overflow-hidden">
              <Image
                src={coverUrl}
                alt={post.coverImageAlt}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
            </div>
            {post.coverImageCredit && (
              <p className="text-xs text-gt-text-muted mt-2 text-right font-sans">
                {post.coverImageCredit}
              </p>
            )}
          </div>
        )}

        <div className="bg-gt-bg py-12 md:py-16">
          <div className="container-narrow">
            {rotasProntas.length > 0 && cartaoRotaTopo === 'manter' && cartaoRotas}

            {layoutNovo && (
              <IndiceTopicos
                topicos={topicos}
                artigo={post.slug}
                // O atalho da rota só entra quando o cartão de rota NÃO está no
                // topo: senão o mesmo link apareceria duas vezes, coladinho.
                rotaHref={
                  rotasProntas[0] && cartaoRotaTopo !== 'manter'
                    ? `/rotas/${rotasProntas[0].rota.slug}`
                    : undefined
                }
                rotaTexto={rotasProntas[0] ? 'Ver a rota completa' : undefined}
              />
            )}

            {post.audioUrl && (
              <div className="mb-10 bg-gt-card border border-gt-border rounded-lg p-5">
                <p className="flex items-center gap-2 text-sm font-medium text-gt-green font-sans mb-3">
                  <Headphones size={18} className="text-gt-orange-text" aria-hidden="true" />
                  Ouvir o artigo
                </p>
                <audio
                  controls
                  preload="none"
                  src={post.audioUrl}
                  aria-label={`Narração em áudio do artigo: ${post.title}`}
                  className="w-full"
                >
                  Seu navegador não suporta reprodução de áudio.
                </audio>
              </div>
            )}

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {antesA}
            </ReactMarkdown>

            {ctaNoAntes && ctaPiloto}

            {antesB && (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {antesB}
              </ReactMarkdown>
            )}

            {chaveMapa && pontosMapa && (
              <MapaPontos
                pontos={pontosMapa}
                titulo={MAPAS[chaveMapa].titulo}
                original={MAPAS[chaveMapa].original}
              />
            )}

            {depoisA && (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {depoisA}
              </ReactMarkdown>
            )}

            {ctaNoDepois && ctaPiloto}

            {depoisB && (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {depoisB}
              </ReactMarkdown>
            )}

            {rotasProntas.length > 0 && cartaoRotaTopo === 'fim' && (
              <div className="mt-10">{cartaoRotas}</div>
            )}

            {layoutNovo && <BlocoApp pilar={post.category} />}

            <ShareButtons
              url={shareUrl}
              title={post.title}
            />

            {post.tags && post.tags.length > 0 && (
              <div className="mt-12 pt-8 border-t border-gt-border">
                <p className="text-xs uppercase tracking-wider text-gt-text-muted mb-3 font-sans">
                  Tags
                </p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gt-card border border-gt-border rounded-full px-3 py-1 text-gt-text-muted font-sans"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Sobre o autor: reforço de E-E-A-T, usa authorBio do post ou a bio padrão.
                04/12/2026: padronizado na mesma família dos outros quadros do artigo
                (barra laranja, mesmo padding, mesmo kicker, link virou botão). O botão
                é VAZADO de propósito: a bio é credibilidade, não oferta, e o botão cheio
                está reservado pra rota, que é a oferta mais forte da página. */}
            <div className="mt-10 pt-8 border-t border-gt-border">
              <div className="flex items-start gap-4 bg-gt-card border border-gt-border border-l-4 border-l-gt-orange rounded-lg p-5 md:p-6">
                <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0">
                  <Image
                    src="/images/rangel.png"
                    alt={post.authorName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-gt-text-muted mb-2 font-sans">
                    Escrito por
                  </p>
                  <p className="font-sans text-lg font-medium text-gt-text mb-2 normal-case">
                    {post.authorName}
                  </p>
                  <p className="text-sm text-gt-text-muted leading-relaxed font-sans mb-5">
                    {post.authorBio || DEFAULT_AUTHOR_BIO}
                  </p>
                  <Link
                    href="/sobre"
                    className="inline-flex items-center justify-center border border-gt-border-strong text-gt-text font-semibold text-sm px-5 py-2.5 rounded-md hover:bg-gt-card-hover transition-colors no-underline font-sans"
                  >
                    Conheça mais sobre o Rangel
                  </Link>
                </div>
              </div>
            </div>

            {locale === 'pt' && post.commentsEnabled && (
              <CommentSection postId={post._id} initialComments={initialComments} />
            )}
          </div>
        </div>
      </article>

      {layoutNovo ? (
        <>
          {ctaFinalSecao}
          <NewsletterBlog />
        </>
      ) : (
        <>
          <NewsletterBlog />
          {ctaFinalSecao}
        </>
      )}


      {related.length > 0 && (
        <section className="bg-gt-card py-16 md:py-20 border-t border-gt-border">
          <div className="container-wide">
            <h2 className="text-2xl md:text-3xl text-gt-text mb-10">
              Artigos relacionados
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((p) => {
                const url = urlForImage(p.coverImage)
                  ?.width(800)
                  .height(450)
                  .url();
                return (
                  <Link
                    key={p._id}
                    href={`/blog/${p.slug}`}
                    className="bg-gt-card rounded-lg overflow-hidden border border-gt-border hover:border-gt-border-strong transition-colors group"
                  >
                    {url && (
                      <div className="aspect-[16/9] relative">
                        <Image
                          src={url}
                          alt={p.coverImageAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <p className="text-xs uppercase tracking-wider text-gt-orange-text mb-2 font-sans">
                        {pillarTitle(p.category, locale)}
                      </p>
                      <h3 className="font-sans text-base font-medium text-gt-text leading-snug group-hover:text-gt-orange-text transition-colors normal-case">
                        {p.title}
                      </h3>
                    </div>
                  </Link>
              );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
