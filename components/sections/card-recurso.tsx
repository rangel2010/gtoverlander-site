import Image from 'next/image';
// Link do i18n, não o de 'next/link' — mantém o prefixo /es e /en.
import { Link } from '@/i18n/navigation';

/**
 * Card de recurso com a tela do app (21/11/2026). Usado na seção Comunidade da
 * home e no hub /recursos, que antes eram caixas só de texto.
 *
 * A tela aparece "espiando" no topo do card: o celular inteiro (680x1296)
 * deixaria o card alto demais, então mostramos a parte de cima e o resto some
 * num degradê pra cor do card. unoptimized pra não gastar a cota de imagem.
 */
export function CardRecurso({
  href,
  imagem,
  imgAlt,
  titulo,
  promessa,
  pontos,
  saibaMais,
  surface = 'bg',
}: {
  href: string;
  imagem: string;
  imgAlt: string;
  titulo: string;
  promessa: string;
  pontos?: string[];
  saibaMais: string;
  /** 'bg' quando a seção é gt-card (card fica gt-bg), e vice-versa. */
  surface?: 'bg' | 'card';
}) {
  const fundo = surface === 'card' ? 'bg-gt-card' : 'bg-gt-bg';
  const degrade = surface === 'card' ? 'from-gt-card' : 'from-gt-bg';

  return (
    <Link
      href={href}
      className={`${fundo} rounded-xl border border-gt-border h-full flex flex-col overflow-hidden group hover:border-gt-orange transition-colors`}
    >
      {/* Tela do app */}
      <div className="relative h-56 md:h-64 overflow-hidden bg-gt-orange/[0.06]">
        <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(ellipse_at_top,rgba(192,77,24,0.16),transparent_70%)] pointer-events-none" />
        <Image
          src={imagem}
          alt={imgAlt}
          width={680}
          height={1296}
          unoptimized
          loading="lazy"
          className="relative mx-auto mt-6 w-[170px] md:w-[190px] h-auto drop-shadow-[0_18px_25px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:-translate-y-1.5"
        />
        <div className={`absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t ${degrade} to-transparent pointer-events-none`} />
      </div>

      {/* Texto */}
      <div className="p-7 pt-5 flex flex-col flex-1">
        <h3 className="text-xl md:text-2xl text-gt-text mb-2 leading-snug group-hover:text-gt-orange-text transition-colors">
          {titulo}
        </h3>
        <p className="text-sm text-gt-text font-medium leading-relaxed font-sans mb-4">
          {promessa}
        </p>
        {pontos && pontos.length > 0 && (
          <ul className="space-y-2.5 mb-6">
            {pontos.map((p, i) => (
              <li key={i} className="flex items-start gap-2.5 font-sans">
                <span className="text-gt-orange-text mt-0.5 flex-shrink-0 font-medium">→</span>
                <span className="text-sm text-gt-text-muted leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto text-gt-orange-text text-sm font-medium font-sans">
          {saibaMais}
        </span>
      </div>
    </Link>
  );
}
