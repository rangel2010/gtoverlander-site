import { getLocale, getTranslations } from 'next-intl/server';
import { getStats } from '@/lib/stats';
import { ScrollReveal } from '@/components/scroll-reveal';
import { CardRecurso } from '@/components/sections/card-recurso';

// c2 era o Help Overlander, desligado em 04/09/2026. Chaves mantidas nos JSONs
// pra quando a feature voltar — ver HELP_OVERLANDER_ATIVO.
//
// 21/11/2026: os cards eram só ícone + uma frase, rasos perto do resto da home.
// Agora cada um tem a tela do app, uma promessa e 3 pontos do que dá pra fazer
// (tirados das páginas de cada recurso). A etiqueta "Novidade" saiu.
const CARDS = [
  { chave: 'c1', href: '/recursos/gt-social', imagem: '/images/app/celular-rotas-comunidade.webp' },
  { chave: 'c3', href: '/recursos/explorer', imagem: '/images/app/celular-conquistas.webp' },
  { chave: 'c4', href: '/recursos/shopping', imagem: '/images/app/celular-shopping.webp' },
];

export async function PilarComunidade() {
  const t = await getTranslations('home.pilarComunidade');
  // Nº de viajantes vem da API, o mesmo contador do topo da home.
  const [locale, stats] = await Promise.all([getLocale(), getStats()]);
  const viajantes = new Intl.NumberFormat(locale).format(stats.usuarios);

  return (
    <section className="bg-gt-card py-20 md:py-28 border-t border-gt-border">
      <div className="container-wide">

        {/* Cabeçalho centralizado */}
        <ScrollReveal>
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.18em] text-gt-orange-text mb-4 font-sans">
              {t('label')}
            </p>
            <h2 className="text-4xl md:text-5xl text-gt-text mb-5 leading-tight">
              {t('titulo')}
            </h2>
            <p className="text-gt-text-muted leading-relaxed font-sans max-w-2xl mx-auto">
              {t('desc')}
            </p>
            <p className="mt-4 text-sm font-sans text-gt-text">
              <span className="text-gt-orange-text font-semibold">{viajantes}</span>{' '}
              {t('contador')}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CARDS.map((c, idx) => (
            <ScrollReveal key={c.chave} delay={idx * 80} className="h-full">
              {/* O card inteiro é o link: alvo grande é mais fácil de acertar
                  no celular do que um texto de uma linha. */}
              <CardRecurso
                href={c.href}
                imagem={c.imagem}
                imgAlt={t(`${c.chave}imgAlt`)}
                titulo={t(`${c.chave}titulo`)}
                promessa={t(`${c.chave}promessa`)}
                pontos={[t(`${c.chave}p1`), t(`${c.chave}p2`), t(`${c.chave}p3`)]}
                saibaMais={t('saibaMais')}
                surface="bg"
              />
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
}
