import { getStats } from '@/lib/stats';
import type { Metadata } from 'next';
import { getPageAlternates } from '@/lib/seo';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { CardRecurso } from '@/components/sections/card-recurso';
import { Button } from '@/components/ui/button';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const titles: Record<string, string> = {
    pt: 'Recursos',
    en: 'Features',
    es: 'Recursos',
  };
  const descs: Record<string, string> = {
    pt: 'Roteiros com IA, base de waypoints, modo offline e comunidade overlander — tudo que você precisa pra viajar por terra.',
    en: 'AI route planning, a waypoint database, offline mode and an overlander community — everything you need to travel overland.',
    es: 'Rutas con IA, base de waypoints, modo offline y comunidad overlander — todo lo que necesitas para viajar por tierra.',
  };
  return {
    title: titles[locale] ?? titles.pt,
    description: descs[locale] ?? descs.pt,
    alternates: getPageAlternates(locale, '/recursos'),
  };
}

// 21/11/2026: os cards eram caixas só de texto. Agora cada um mostra a tela
// do app correspondente (mesmo card da seção Comunidade da home).
interface Feature {
  slug: string;
  titulo: string;
  desc: string;
  imagem: string;
  imgAlt: string;
}

export default async function RecursosPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  // Nº de países vem da API (09/10/2026), não escrito à mão.
  const stats = await getStats();
  const t = await getTranslations('recursos');
  const tc = await getTranslations('common');

  const planejamento: Feature[] = [
    { slug: 'roteiros-ia', titulo: t('planejamento.r1t'), desc: t('planejamento.r1d'), imagem: 'celular-rota-resumo', imgAlt: t('img.roteirosIa') },
    { slug: 'waypoints', titulo: t('planejamento.r2t'), desc: t('planejamento.r2d', { paises: new Intl.NumberFormat(locale).format(stats.paises) }), imagem: 'celular-meus-waypoints', imgAlt: t('img.waypoints') },
    { slug: 'modo-offline', titulo: t('planejamento.r3t'), desc: t('planejamento.r3d'), imagem: 'celular-rota-mapa', imgAlt: t('img.modoOffline') },
  ];

  const comunidade: Feature[] = [
    { slug: 'gt-social', titulo: t('comunidade.r1t'), desc: t('comunidade.r1d'), imagem: 'celular-overlanders', imgAlt: t('img.gtSocial') },
    // r2 era o Help Overlander, desligado em 04/09/2026.
    { slug: 'explorer', titulo: t('comunidade.r3t'), desc: t('comunidade.r3d'), imagem: 'celular-conquistas', imgAlt: t('img.explorer') },
    { slug: 'shopping', titulo: t('comunidade.r4t'), desc: t('comunidade.r4d'), imagem: 'celular-shopping', imgAlt: t('img.shopping') },
  ];

  const saibaMais = t('planejamento.saibaMais');

  return (
    <>
      <section className="dark bg-gt-bg-elevated text-gt-text">
        <div className="container-wide py-16 md:py-24 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.18em] text-gt-text-muted mb-5 font-sans">
            {t('hero.label')}
          </p>
          <h1 className="text-5xl md:text-6xl leading-[0.95] mb-6">
            {t('hero.titulo')}
          </h1>
          <p className="text-base md:text-lg text-gt-text-muted leading-relaxed font-sans">
            {t('hero.desc')}
          </p>
        </div>
      </section>

      <section className="bg-gt-bg py-16 md:py-20 border-t border-gt-border">
        <div className="container-wide">
          <p className="text-xs uppercase tracking-[0.18em] text-gt-orange-text mb-3 font-sans">
            {t('planejamento.label')}
          </p>
          <h2 className="text-3xl md:text-4xl text-gt-text mb-10 leading-tight">
            {t('planejamento.titulo')}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {planejamento.map((f) => (
              <CardRecurso
                key={f.slug}
                href={`/recursos/${f.slug}`}
                imagem={`/images/app/${f.imagem}.webp`}
                imgAlt={f.imgAlt}
                titulo={f.titulo}
                promessa={f.desc}
                saibaMais={saibaMais}
                surface="card"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gt-card py-16 md:py-20 border-t border-gt-border">
        <div className="container-wide">
          <p className="text-xs uppercase tracking-[0.18em] text-gt-orange-text mb-3 font-sans">
            {t('comunidade.label')}
          </p>
          <h2 className="text-3xl md:text-4xl text-gt-text mb-10 leading-tight">
            {t('comunidade.titulo')}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comunidade.map((f) => (
              <CardRecurso
                key={f.slug}
                href={`/recursos/${f.slug}`}
                imagem={`/images/app/${f.imagem}.webp`}
                imgAlt={f.imgAlt}
                titulo={f.titulo}
                promessa={f.desc}
                saibaMais={saibaMais}
                surface="bg"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gt-bg py-16 md:py-20 border-t border-gt-border">
        <div className="container-narrow text-center">
          <h2 className="text-3xl md:text-4xl text-gt-text mb-4">
            {t('cta.titulo')}
          </h2>
          <p className="text-gt-text-muted mb-8 max-w-md mx-auto font-sans">
            {t('cta.desc')}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href="/baixar">{tc('baixarGratis')}</Button>
            <Button href="/planos" variant="outline">
              {tc('explorarPlanos')}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
