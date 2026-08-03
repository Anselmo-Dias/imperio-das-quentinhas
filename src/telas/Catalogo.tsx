import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CATALOGO } from '../data/catalogo'
import { CardProduto } from '../componentes/CardProduto'
import { correspondeBusca } from '../lib/regras'
import type { Categoria, ItemCarrinho, Produto } from '../types'

type Filtro = 'tudo' | Categoria

const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: 'tudo', rotulo: 'Tudo' },
  { id: 'quentinha', rotulo: 'Quentinhas' },
  { id: 'bebida', rotulo: 'Bebidas' },
  { id: 'porcao', rotulo: 'Porções' },
  { id: 'sobremesa', rotulo: 'Sobremesas' },
]

type Props = {
  aoMontar: (produto: Produto) => void
  aoAdicionar: (item: Omit<ItemCarrinho, 'idUnico'>) => void
}

export function Catalogo({ aoMontar, aoAdicionar }: Props) {
  const [filtro, setFiltro] = useState<Filtro>('tudo')
  const [busca, setBusca] = useState('')

  // Filtro e busca são independentes e se combinam.
  const produtos = useMemo(
    () =>
      CATALOGO.filter(
        (produto) =>
          (filtro === 'tudo' || produto.categoria === filtro) &&
          correspondeBusca(produto, busca),
      ),
    [filtro, busca],
  )

  return (
    <div className="mx-auto max-w-3xl pb-28">
      <div className="bg-creme px-4 pt-3 pb-2">
        <div className="relative">
          <Search
            aria-hidden
            size={18}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-cinza"
          />
          <input
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar prato ou ingrediente"
            aria-label="Buscar prato ou ingrediente"
            className="h-12 w-full rounded-xl border-2 border-black/10 bg-white pr-4 pl-10 text-base font-semibold outline-none placeholder:font-normal placeholder:text-cinza/70 focus:border-verde"
          />
        </div>

        <div className="rolagem-oculta -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
          {FILTROS.map((opcao) => {
            const ativo = opcao.id === filtro
            return (
              <button
                key={opcao.id}
                type="button"
                onClick={() => setFiltro(opcao.id)}
                aria-pressed={ativo}
                className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition ${
                  ativo
                    ? 'bg-vermelho text-white shadow-sm'
                    : 'bg-white text-cinza ring-1 ring-black/10'
                }`}
              >
                {opcao.rotulo}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3 px-4 pt-2">
        {produtos.length === 0 ? (
          <p className="py-12 text-center text-base font-semibold text-cinza">
            Nada encontrado para "{busca}".
          </p>
        ) : (
          produtos.map((produto) => (
            <CardProduto
              key={produto.id}
              produto={produto}
              termoBusca={busca}
              aoMontar={aoMontar}
              aoAdicionar={aoAdicionar}
            />
          ))
        )}
      </div>

    </div>
  )
}
