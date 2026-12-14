import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { FeatureFaq } from '@/components/sections/feature-faq';
import { PlansCards } from '@/components/sections/plans-cards';
import { productPlansLd, jsonLdScriptProps, getPageAlternates } from '@/lib/seo';
import { ScrollReveal } from '@/components/scroll-reveal';
import { TemporadaContribuicao } from '@/components/sections/temporada-contribuicao';
import { DESAPEGA_ABERTO_A_TODOS, BUSINESS_SIGNUP_URL } from '@/lib/product-config';
import { getRegua, plano, reais } from '@/lib/planos';
import { getTemporada, diaEMes } from '@/lib/temporada';

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const titles: Record<string, string> = {
    pt: 'Planos',
    en: 'Plans',
    es: 'Planes',
  };
  const descs: Record<string, string> = {
    pt: 'Free pra começar. Plus pra quem viaja com frequência. Pro pra quem não para. A partir de R$ 19,90/mês ou R$ 199,90/ano.',
    en: 'Free to start. Plus for frequent travelers. Pro for those who never stop. Plans for every overlander.',
    es: 'Gratis para empezar. Plus para viajeros frecuentes. Pro para quienes nunca paran. Planes para cada overlander.',
  };
  return {
    title: titles[locale] ?? titles.pt,
    description: descs[locale] ?? descs.pt,
    alternates: getPageAlternates(locale, '/planos'),
  };
}

interface PlanFeature {
  label: string;
  values: [string | boolean, string | boolean, string | boolean];
}

function FeatureValue({ value }: { value: string | boolean }) {
  if (value === true) return <span className="text-gt-orange-text">✓</span>;
  if (value === false) return <span className="text-gt-text-dim">—</span>;
  return <span className="text-sm text-gt-text font-sans">{value}</span>;
}

/**
 * Célula de preço da tabela comparativa.
 *
 * Desde 05/09/2026 não há mais riscado nos planos pessoais: o desconto do site
 * acabou junto com a subida do app novo, e o preço de tabela virou o preço
 * cobrado. O valor vem da API (centavos), nunca escrito à mão.
 */
function PriceCell({ label }: { label: string }) {
  return <span className="block text-gt-text">{label}</span>;
}

export default async function PlanosPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations('planos');
  const tc = await getTranslations('common');

  // Toda a régua vem da API — ver lib/planos.ts e PLANOS_O_QUE_CADA_UM_ENTREGA.md.
  // Nenhum limite escrito à mão aqui.
  const regua = await getRegua();
  // Temporada de contribuição: estado e datas vêm do servidor (14/12/2026).
  const temporada = await getTemporada();
  const kickerTemporada = !temporada
    ? t('contribuicao.kickerSemData')
    : temporada.estado === 'antes'
      ? t('contribuicao.kickerAntes', { data: diaEMes(temporada.inicio, locale) })
      : t(temporada.estreia ? 'contribuicao.kickerEstreia' : 'contribuicao.kickerAberta', {
          data: diaEMes(temporada.ultimoDia, locale),
        });
  const leadTemporada =
    temporada?.estado === 'aberta' && temporada.estreia
      ? `${t('contribuicao.lead1')} ${t('contribuicao.estreiaValendo')}`
      : t('contribuicao.lead1');
  const free = plano(regua, 'free');
  const plus = plano(regua, 'plus');
  const pro = plano(regua, 'pro');

  /**
   * A linha de viagens NÃO usa o mesmo texto nos três planos de propósito.
   * No Free as viagens são gastas (apagar não devolve); no Plus são vagas
   * simultâneas. Mostrar "3 / 15 / ilimitado" faria o leitor achar que é a
   * mesma unidade, que é exatamente a confusão que gera reclamação com razão.
   */
  const features: PlanFeature[] = [
    {
      label: t('comparacao.lViagens'),
      values: [
        t('comparacao.viagensGastas', { n: free.rotasAtivas ?? 0 }),
        t('comparacao.viagensAtivas', { n: plus.rotasAtivas ?? 0 }),
        pro.rotasAtivas === null
          ? t('comparacao.viagensIlimitadas')
          : t('comparacao.viagensAtivas', { n: pro.rotasAtivas }),
      ],
    },
    {
      label: t('comparacao.lEditar'),
      values: [
        free.diasParaEditar === null
          ? t('comparacao.editarSemPrazo')
          : t('comparacao.editarPrazo', { dias: free.diasParaEditar }),
        t('comparacao.editarSemPrazo'),
        t('comparacao.editarSemPrazo'),
      ],
    },
    {
      label: t('comparacao.lPaises'),
      values: [free, plus, pro].map((p) =>
        p.paisesEstrangeiros === 0
          ? t('comparacao.paisesSoOSeu')
          : t('comparacao.paisesMais', { n: p.paisesEstrangeiros }),
      ) as [string, string, string],
    },
    // Linha de anúncios some enquanto o Desapega estiver aberto a todos
    // (ver DESAPEGA_ABERTO_A_TODOS em product-config).
    ...(DESAPEGA_ABERTO_A_TODOS ? [] : [{
      label: t('comparacao.lAnuncios'),
      values: [free, plus, pro].map((p) =>
        p.anunciosSimultaneos === 0
          ? t('comparacao.semAnuncio')
          : t('comparacao.anunciosPorVez', { n: p.anunciosSimultaneos }),
      ) as [string, string, string],
    }]),
    {
      label: t('comparacao.lAparelhos'),
      values: [
        String(free.aparelhos),
        String(plus.aparelhos),
        String(pro.aparelhos),
      ],
    },
  ];

  const iguais = [
    t('comparacao.i1'), t('comparacao.i2'), t('comparacao.i3'),
    t('comparacao.i4'), t('comparacao.i5'), t('comparacao.i6'),
    t('comparacao.i7'), t('comparacao.i8'), t('comparacao.i9'),
    t('comparacao.i10'),
  ];

  const faq = [
    { q: t('faq.q1'), a: t('faq.a1') },
    { q: t('faq.q2'), a: t('faq.a2') },
    { q: t('faq.q3'), a: t('faq.a3') },
    { q: t('faq.q4'), a: t('faq.a4') },
    { q: t('faq.q5'), a: t('faq.a5') },
    { q: t('faq.q6'), a: t('faq.a6') },
    { q: t('faq.q7'), a: t('faq.a7') },
  ];

  return (
    <>
      <script {...jsonLdScriptProps(productPlansLd())} />

      <section className="dark bg-gt-bg-elevated text-gt-text">
        <div className="container-wide py-16 md:py-20 max-w-3xl text-center">
          <h1 className="text-5xl md:text-6xl leading-[0.95] mb-5">
            {t('hero.titulo')}
          </h1>
          <p className="text-base md:text-lg text-gt-text-muted leading-relaxed font-sans">
            {t('hero.desc')}
          </p>
        </div>
      </section>

      <section className="bg-gt-bg py-16 md:py-20 border-t border-gt-border">
        <div className="container-wide">
          <ScrollReveal>
            <PlansCards regua={regua} />
          </ScrollReveal>
        </div>
      </section>

      <section className="bg-gt-card py-16 md:py-20 border-t border-gt-border">
        <div className="container-wide">
          <ScrollReveal>
            <h2 className="text-3xl md:text-4xl text-gt-text mb-3">{t('comparacao.titulo')}</h2>
            <p className="text-gt-text-muted mb-10 max-w-xl font-sans">
              {t('comparacao.desc')}
            </p>
          </ScrollReveal>

          <ScrollReveal>
            <div className="overflow-x-auto bg-gt-bg rounded-lg border border-gt-border">
              <table className="w-full border-collapse min-w-[640px] font-sans">
                <thead>
                  <tr className="border-b border-gt-border-strong">
                    <th className="text-left py-4 px-5 text-sm font-medium text-gt-text-muted">{t('comparacao.thRecursos')}</th>
                    <th className="text-center py-4 px-3 text-sm font-medium text-gt-text w-[18%]">Free</th>
                    <th className="text-center py-4 px-3 text-sm font-medium text-gt-text w-[20%] bg-gt-card">Plus</th>
                    <th className="text-center py-4 px-3 text-sm font-medium text-gt-text w-[18%]">Pro</th>
                  </tr>
                  <tr className="border-b border-gt-border text-xs text-gt-text-muted">
                    <td className="py-3 px-5">{t('comparacao.thMensal')}</td>
                    <td className="text-center py-3 px-3">R$ 0</td>
                    <td className="text-center py-3 px-3 bg-gt-card">
                      <PriceCell label={reais(plus.preco.mensalCentavos, locale)} />
                    </td>
                    <td className="text-center py-3 px-3">
                      <PriceCell label={reais(pro.preco.mensalCentavos, locale)} />
                    </td>
                  </tr>
                  <tr className="border-b border-gt-border text-xs text-gt-text-muted">
                    <td className="py-3 px-5">{t('comparacao.thAnual')}</td>
                    <td className="text-center py-3 px-3">—</td>
                    <td className="text-center py-3 px-3 bg-gt-card">
                      <PriceCell label={reais(plus.preco.anualCentavos, locale)} />
                    </td>
                    <td className="text-center py-3 px-3">
                      <PriceCell label={reais(pro.preco.anualCentavos, locale)} />
                    </td>
                  </tr>
                </thead>
                <tbody>
                  {features.map((f) => (
                    <tr key={f.label} className="border-b border-gt-border last:border-b-0">
                      <td className="py-4 px-5 text-sm text-gt-text">{f.label}</td>
                      <td className="text-center py-4 px-3"><FeatureValue value={f.values[0]} /></td>
                      <td className="text-center py-4 px-3 bg-gt-card"><FeatureValue value={f.values[1]} /></td>
                      <td className="text-center py-4 px-3"><FeatureValue value={f.values[2]} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ScrollReveal>

          {/* O que não muda entre planos sai da tabela e vira lista: 10 linhas
              de ✓✓✓ só engordariam a comparação sem informar nada. */}
          <ScrollReveal>
            <div className="mt-12">
              <h3 className="font-sans text-sm font-medium uppercase tracking-[0.15em] text-gt-text-muted mb-5">
                {t('comparacao.igualTitulo')}
              </h3>
              <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                {iguais.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-gt-text font-sans">
                    <span aria-hidden className="text-gt-orange-text shrink-0">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Temporada de contribuição (13/12/2026): a cada 3 meses, os melhores
              colaboradores ganham 1 ano de assinatura Pro. Substitui a regra
              antiga de viagem por contribuição, que acabou. Sem número nenhum:
              quantos ganham e quantos pontos valem mudam no painel sem aviso. */}
          <ScrollReveal>
            <div className="mt-12">
              <TemporadaContribuicao
                textos={{
                  kicker: kickerTemporada,
                  titulo: t('contribuicao.titulo'),
                  lead1: leadTemporada,
                  lead2: t('contribuicao.lead2'),
                  premio: t('contribuicao.premio'),
                  medalha: t('contribuicao.medalha'),
                  a1t: t('contribuicao.a1t'),
                  a1d: t('contribuicao.a1d'),
                  a2t: t('contribuicao.a2t'),
                  a2d: t('contribuicao.a2d'),
                  a3t: t('contribuicao.a3t'),
                  a3d: t('contribuicao.a3d'),
                  todos: t('contribuicao.todos'),
                  cta: t('contribuicao.cta'),
                }}
                botao={
                  <Button href="/baixar" size="lg">
                    {t('contribuicao.cta')}
                  </Button>
                }
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* bg-gt-bg (não gt-card): a seção anterior é gt-card, e os cards desta
          seção são gt-card. Com a seção também em gt-card, card e fundo ficavam
          da mesma cor e a alternância entre seções sumia. */}
      <section className="bg-gt-bg py-16 md:py-20 border-t border-gt-border">
        <div className="container-wide">
          <ScrollReveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs uppercase tracking-[0.18em] text-gt-text-muted mb-3 font-sans">
                {t('business.label')}
              </p>
              <h2 className="text-3xl md:text-4xl text-gt-text mb-4 leading-tight">{t('business.titulo')}</h2>
              <p className="text-gt-text-muted font-sans leading-relaxed">
                {t('business.desc')}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-5 mb-10">
            <ScrollReveal delay={0}>
              <div className="bg-gt-card rounded-lg p-6 border border-gt-border">
                <p className="text-xs uppercase tracking-wider text-gt-orange-text mb-3 font-sans font-medium">{t('business.w_tag')}</p>
                <h3 className="font-sans text-lg font-medium text-gt-text mb-2 normal-case">{t('business.w_titulo')}</h3>
                <p className="text-sm text-gt-text-muted leading-relaxed font-sans">{t('business.w_desc')}</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={80}>
              <div className="bg-gt-card rounded-lg p-6 border border-gt-border">
                <p className="text-xs uppercase tracking-wider text-gt-orange-text mb-3 font-sans font-medium">{t('business.p_tag')}</p>
                <h3 className="font-sans text-lg font-medium text-gt-text mb-2 normal-case">{t('business.p_titulo')}</h3>
                <p className="text-sm text-gt-text-muted leading-relaxed font-sans">{t('business.p_desc')}</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={160}>
              <div className="bg-gt-card rounded-lg p-6 border border-gt-border">
                <p className="text-xs uppercase tracking-wider text-gt-orange-text mb-3 font-sans font-medium">{t('business.s_tag')}</p>
                <h3 className="font-sans text-lg font-medium text-gt-text mb-2 normal-case">{t('business.s_titulo')}</h3>
                <p className="text-sm text-gt-text-muted leading-relaxed font-sans">{t('business.s_desc')}</p>
              </div>
            </ScrollReveal>
          </div>

          {/* Sem preço (28/09/2026): a Conta Business é convite pra entrar.
              Destaque e upsell são conversa depois, não vitrine. */}
          <ScrollReveal>
            <div className="bg-gt-card border border-gt-border rounded-lg p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10">
              <p className="flex-1 text-gt-text-muted font-sans leading-relaxed">
                {t('business.convite')}{' '}
                <a href="/empresas" className="text-gt-orange-text hover:underline">{t('business.saibaMais')}</a>
              </p>
              <div className="w-full md:w-auto">
                <Button href={BUSINESS_SIGNUP_URL} external className="w-full md:w-auto">{t('business.cta')}</Button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <FeatureFaq items={faq} />

      <section className="bg-gt-card py-16 md:py-20 border-t border-gt-border">
        <div className="container-narrow text-center">
          <ScrollReveal>
            <h2 className="text-3xl md:text-4xl text-gt-text mb-4">{t('cta.titulo')}</h2>
            <p className="text-gt-text-muted mb-8 font-sans">
              {t('cta.desc')}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button href="/baixar">{tc('baixarGratis')}</Button>
       
              <Button href="/contato" variant="outline">{t('cta.ctaFalar')}</Button>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
