import { ShoppingBag } from 'lucide-react'
import { useCarrinho } from '../estado/contexto'
import { moeda } from '../lib/formato'

type Props = {
  aoAbrir: () => void
}

export function BarraCarrinho({ aoAbrir }: Props) {
  const { quantidadeTotal, subtotal } = useCarrinho()

  if (quantidadeTotal === 0) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-creme/95 p-3 backdrop-blur">
      <button
        type="button"
        onClick={aoAbrir}
        className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between gap-3 rounded-2xl bg-vermelho px-5 text-white shadow-lg transition active:scale-[0.99]"
      >
        <span className="flex items-center gap-2 text-base font-semibold">
          <ShoppingBag size={18} />
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-vermelho tabular-nums">
            {quantidadeTotal}
          </span>
          Ver carrinho
        </span>
        <span className="text-lg font-bold tabular-nums">{moeda(subtotal)}</span>
      </button>
    </div>
  )
}
