import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { TAXA_ENTREGA } from '../data/catalogo'
import { CarrinhoContext, type CarrinhoContextValor } from './contexto'
import type { ItemCarrinho, TipoPedido } from '../types'

let contador = 0
function novoId(): string {
  contador += 1
  return `item-${contador}`
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([])

  const adicionar = useCallback((item: Omit<ItemCarrinho, 'idUnico'>) => {
    setItens((atuais) => [...atuais, { ...item, idUnico: novoId() }])
  }, [])

  const substituir = useCallback(
    (idUnico: string, item: Omit<ItemCarrinho, 'idUnico'>) => {
      setItens((atuais) =>
        atuais.map((atual) =>
          atual.idUnico === idUnico ? { ...item, idUnico } : atual,
        ),
      )
    },
    [],
  )

  const alterarQuantidade = useCallback((idUnico: string, quantidade: number) => {
    setItens((atuais) =>
      atuais.flatMap((item) => {
        if (item.idUnico !== idUnico) return [item]
        if (quantidade < 1) return []
        const unitario = item.precoTotal / item.quantidade
        return [{ ...item, quantidade, precoTotal: unitario * quantidade }]
      }),
    )
  }, [])

  const remover = useCallback((idUnico: string) => {
    setItens((atuais) => atuais.filter((item) => item.idUnico !== idUnico))
  }, [])

  const limpar = useCallback(() => setItens([]), [])

  const valor = useMemo<CarrinhoContextValor>(() => {
    const subtotal = itens.reduce((soma, item) => soma + item.precoTotal, 0)
    const taxaEntrega = (tipo: TipoPedido) =>
      tipo === 'entrega' && itens.length > 0 ? TAXA_ENTREGA : 0
    return {
      itens,
      quantidadeTotal: itens.reduce((soma, item) => soma + item.quantidade, 0),
      subtotal,
      taxaEntrega,
      total: (tipo: TipoPedido) => subtotal + taxaEntrega(tipo),
      adicionar,
      substituir,
      alterarQuantidade,
      remover,
      limpar,
    }
  }, [itens, adicionar, substituir, alterarQuantidade, remover, limpar])

  return (
    <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>
  )
}
