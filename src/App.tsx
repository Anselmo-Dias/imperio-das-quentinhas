import { useEffect, useState } from 'react'
import { Cabecalho } from './componentes/Cabecalho'
import { BarraCarrinho } from './componentes/BarraCarrinho'
import { Toast } from './componentes/Toast'
import { CarrinhoProvider } from './estado/CarrinhoContext'
import { useCarrinho } from './estado/contexto'
import { Catalogo } from './telas/Catalogo'
import { Montagem } from './telas/Montagem'
import { Carrinho } from './telas/Carrinho'
import { Checkout } from './telas/Checkout'
import type { ItemCarrinho, Produto } from './types'

type Tela =
  | { nome: 'catalogo' }
  | { nome: 'montagem'; produto: Produto; editando?: ItemCarrinho }
  | { nome: 'carrinho' }
  | { nome: 'checkout' }

function Aplicacao() {
  const { adicionar, substituir, limpar } = useCarrinho()
  const [tela, setTela] = useState<Tela>({ nome: 'catalogo' })
  const [toast, setToast] = useState<string | null>(null)

  // Toda troca de tela volta ao topo — sem isso o mobile mantém a rolagem.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tela])

  function adicionarItem(item: Omit<ItemCarrinho, 'idUnico'>) {
    adicionar(item)
    setToast(`Adicionado ao carrinho: ${item.produto.nome}`)
  }

  function confirmarMontagem(item: Omit<ItemCarrinho, 'idUnico'>) {
    if (tela.nome === 'montagem' && tela.editando) {
      substituir(tela.editando.idUnico, item)
      setToast('Item atualizado')
      setTela({ nome: 'carrinho' })
      return
    }
    // Após adicionar, o cliente volta ao cardápio — não empurramos o carrinho.
    adicionarItem(item)
    setTela({ nome: 'catalogo' })
  }

  const aviso = toast && <Toast mensagem={toast} aoFechar={() => setToast(null)} />

  if (tela.nome === 'montagem') {
    return (
      <>
        <Montagem
          produto={tela.produto}
          itemExistente={tela.editando}
          aoVoltar={() =>
            setTela({ nome: tela.editando ? 'carrinho' : 'catalogo' })
          }
          aoConfirmar={confirmarMontagem}
        />
        {aviso}
      </>
    )
  }

  if (tela.nome === 'carrinho') {
    return (
      <>
        <Carrinho
          aoVoltar={() => setTela({ nome: 'catalogo' })}
          aoEditar={(item) =>
            setTela({ nome: 'montagem', produto: item.produto, editando: item })
          }
          aoFinalizar={() => setTela({ nome: 'checkout' })}
        />
        {aviso}
      </>
    )
  }

  if (tela.nome === 'checkout') {
    return (
      <>
        <Checkout
          aoVoltar={() => setTela({ nome: 'carrinho' })}
          aoEnviar={() => {
            limpar()
            setTela({ nome: 'catalogo' })
            setToast('Pedido enviado! Confira a conversa no WhatsApp.')
          }}
        />
        {aviso}
      </>
    )
  }

  return (
    <>
      <Cabecalho />
      <Catalogo
        aoMontar={(produto) => setTela({ nome: 'montagem', produto })}
        aoAdicionar={adicionarItem}
      />
      <BarraCarrinho aoAbrir={() => setTela({ nome: 'carrinho' })} />
      {aviso}
    </>
  )
}

export default function App() {
  return (
    <CarrinhoProvider>
      <Aplicacao />
    </CarrinhoProvider>
  )
}
