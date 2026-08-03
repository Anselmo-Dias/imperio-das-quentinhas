import { ESTABELECIMENTO } from '../data/catalogo'
import { moeda } from './formato'
import { GRUPOS_INLINE, nomeComTamanho, sufixoInline } from './regras'
import type { DadosCheckout, ItemCarrinho } from '../types'

type ResumoPedido = {
  itens: ItemCarrinho[]
  subtotal: number
  taxaEntrega: number
  total: number
}

/** Monta a mensagem do pedido no formato acordado com o estabelecimento. */
export function montarMensagem(
  dados: DadosCheckout,
  pedido: ResumoPedido,
): string {
  const linhas: string[] = []

  linhas.push(`*NOVO PEDIDO — ${ESTABELECIMENTO.nome}*`)
  linhas.push('')
  linhas.push(`*Cliente:* ${dados.nome.trim()}`)
  linhas.push(`*Tipo:* ${dados.tipoPedido === 'entrega' ? 'Entrega' : 'Retirada'}`)

  if (dados.tipoPedido === 'entrega') {
    if (dados.endereco.trim()) linhas.push(`*Endereço:* ${dados.endereco.trim()}`)
    if (dados.referencia.trim())
      linhas.push(`*Ponto de referência:* ${dados.referencia.trim()}`)
  }

  linhas.push('')
  linhas.push('*ITENS*')
  linhas.push('')

  for (const item of pedido.itens) {
    linhas.push(...linhasDoItem(item))
    linhas.push('')
  }

  linhas.push('------------------------')
  linhas.push(`Subtotal: ${moeda(pedido.subtotal)}`)
  if (dados.tipoPedido === 'entrega') {
    linhas.push(`Taxa de entrega: ${moeda(pedido.taxaEntrega)}`)
  }
  linhas.push(`*TOTAL: ${moeda(pedido.total)}*`)
  linhas.push('')
  linhas.push(`*Pagamento:* ${rotuloPagamento(dados)}`)

  if (dados.formaPagamento === 'dinheiro' && dados.trocoPara !== null) {
    const troco = dados.trocoPara - pedido.total
    const sufixo = troco > 0 ? ` (troco: ${moeda(troco)})` : ''
    linhas.push(`*Troco para:* ${moeda(dados.trocoPara)}${sufixo}`)
  }

  linhas.push('')
  linhas.push('_Pedido gerado pelo catálogo digital_')

  return linhas.join('\n')
}

function linhasDoItem(item: ItemCarrinho): string[] {
  const cabecalho = `${item.quantidade}x ${nomeComTamanho(item)}${sufixoInline(item)} — ${moeda(item.precoTotal)}`
  const linhas = [cabecalho]

  for (const grupo of item.produto.grupos ?? []) {
    if (GRUPOS_INLINE.includes(grupo.id)) continue
    const nomes = (item.opcoesSelecionadas[grupo.id] ?? [])
      .map((id) => grupo.itens.find((i) => i.id === id)?.nome)
      .filter((n): n is string => Boolean(n))
    if (nomes.length > 0) {
      linhas.push(`   • ${grupo.nome}: ${nomes.join(', ')}`)
    }
  }

  const obs = item.observacao?.trim()
  if (obs) linhas.push(`   _Obs: ${obs}_`)

  return linhas
}

function rotuloPagamento(dados: DadosCheckout): string {
  if (dados.formaPagamento === 'cartao') return 'Cartão (maquininha na entrega)'
  if (dados.formaPagamento === 'pix') return 'PIX'
  return 'Dinheiro'
}

export function urlWhatsApp(mensagem: string): string {
  return `https://wa.me/${ESTABELECIMENTO.whatsapp}?text=${encodeURIComponent(mensagem)}`
}
