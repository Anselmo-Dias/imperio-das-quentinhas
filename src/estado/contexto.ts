import { createContext, useContext } from 'react'
import type { ItemCarrinho, TipoPedido } from '../types'

export type CarrinhoContextValor = {
  itens: ItemCarrinho[]
  quantidadeTotal: number
  subtotal: number
  taxaEntrega: (tipo: TipoPedido) => number
  total: (tipo: TipoPedido) => number
  adicionar: (item: Omit<ItemCarrinho, 'idUnico'>) => void
  substituir: (idUnico: string, item: Omit<ItemCarrinho, 'idUnico'>) => void
  alterarQuantidade: (idUnico: string, quantidade: number) => void
  remover: (idUnico: string) => void
  limpar: () => void
}

export const CarrinhoContext = createContext<CarrinhoContextValor | null>(null)

export function useCarrinho(): CarrinhoContextValor {
  const contexto = useContext(CarrinhoContext)
  if (!contexto) {
    throw new Error('useCarrinho precisa estar dentro de <CarrinhoProvider>')
  }
  return contexto
}
