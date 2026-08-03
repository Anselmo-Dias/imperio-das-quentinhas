import { ESTABELECIMENTO } from '../data/catalogo'
import { dataDeHoje } from '../lib/formato'
import { estaAberto } from '../lib/regras'

export function Cabecalho() {
  const aberto = estaAberto()

  return (
    <header className="sticky top-0 z-30 bg-verde shadow-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <img
          src={ESTABELECIMENTO.logo}
          alt=""
          className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm sm:h-14 sm:w-14"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-base leading-tight font-bold tracking-tight text-vermelho sm:text-2xl">
            {ESTABELECIMENTO.nome}
          </h1>
          <p className="truncate text-xs font-semibold text-carvao/80 sm:text-sm">
            {dataDeHoje()}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm ${
            aberto ? 'bg-white text-verde-escuro' : 'bg-carvao text-white'
          }`}
        >
          <span
            className={`mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle ${
              aberto ? 'bg-verde-escuro' : 'bg-white/70'
            }`}
          />
          {/* Em 375px "Aberto agora" empurraria o nome para duas linhas. */}
          <span className="sm:hidden">{aberto ? 'Aberto' : 'Fechado'}</span>
          <span className="hidden sm:inline">
            {aberto ? 'Aberto agora' : 'Fechado'}
          </span>
        </span>
      </div>
    </header>
  )
}
