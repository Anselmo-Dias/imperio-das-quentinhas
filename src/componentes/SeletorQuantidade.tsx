import { Minus, Plus } from 'lucide-react'

type Props = {
  valor: number
  aoAlterar: (valor: number) => void
  minimo?: number
  compacto?: boolean
}

export function SeletorQuantidade({
  valor,
  aoAlterar,
  minimo = 1,
  compacto = false,
}: Props) {
  // O modo compacto divide a linha com o botão "Adicionar" e precisa ceder espaço.
  const tamanho = compacto ? 'h-10 w-10' : 'h-12 w-12'

  return (
    <div className="flex shrink-0 items-center rounded-full border-2 border-verde-escuro/25 bg-white p-1">
      <button
        type="button"
        aria-label="Diminuir quantidade"
        onClick={() => aoAlterar(valor - 1)}
        disabled={valor <= minimo}
        className={`${tamanho} flex items-center justify-center rounded-full text-verde-escuro transition disabled:opacity-30 active:bg-verde-claro/40`}
      >
        <Minus size={compacto ? 18 : 20} strokeWidth={2.5} />
      </button>
      <span
        aria-live="polite"
        className={`text-center font-semibold tabular-nums ${
          compacto ? 'min-w-6 text-lg' : 'min-w-8 text-xl'
        }`}
      >
        {valor}
      </span>
      <button
        type="button"
        aria-label="Aumentar quantidade"
        onClick={() => aoAlterar(valor + 1)}
        className={`${tamanho} flex items-center justify-center rounded-full text-verde-escuro transition active:bg-verde-claro/40`}
      >
        <Plus size={compacto ? 18 : 20} strokeWidth={2.5} />
      </button>
    </div>
  )
}
