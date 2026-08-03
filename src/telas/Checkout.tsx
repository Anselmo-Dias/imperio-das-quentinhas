import { ArrowLeft, Check, Copy, Send } from 'lucide-react'
import { useState } from 'react'
import { ESTABELECIMENTO } from '../data/catalogo'
import { useCarrinho } from '../estado/contexto'
import { moeda, paraCentavos } from '../lib/formato'
import { estaAberto } from '../lib/regras'
import { montarMensagem, urlWhatsApp } from '../lib/whatsapp'
import type { DadosCheckout, FormaPagamento, TipoPedido } from '../types'

type Props = {
  aoVoltar: () => void
  aoEnviar: () => void
}

export function Checkout({ aoVoltar, aoEnviar }: Props) {
  const { itens, subtotal, taxaEntrega, total } = useCarrinho()

  const [nome, setNome] = useState('')
  const [tipoPedido, setTipoPedido] = useState<TipoPedido>('entrega')
  const [endereco, setEndereco] = useState('')
  const [referencia, setReferencia] = useState('')
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('pix')
  const [trocoTexto, setTrocoTexto] = useState('')
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [pixCopiado, setPixCopiado] = useState(false)

  const aberto = estaAberto()
  const taxa = taxaEntrega(tipoPedido)
  const totalPedido = total(tipoPedido)
  const trocoPara = paraCentavos(trocoTexto)
  const troco = trocoPara !== null ? trocoPara - totalPedido : null

  const erros = {
    nome: nome.trim() === '',
    endereco: tipoPedido === 'entrega' && endereco.trim() === '',
    referencia: tipoPedido === 'entrega' && referencia.trim() === '',
    troco:
      formaPagamento === 'dinheiro' &&
      trocoTexto.trim() !== '' &&
      (trocoPara === null || trocoPara < totalPedido),
  }
  const valido = !Object.values(erros).some(Boolean)

  function enviar() {
    setTentouEnviar(true)
    if (!valido || itens.length === 0) return

    const dados: DadosCheckout = {
      nome,
      tipoPedido,
      endereco,
      referencia,
      formaPagamento,
      trocoPara: formaPagamento === 'dinheiro' ? trocoPara : null,
    }
    const mensagem = montarMensagem(dados, {
      itens,
      subtotal,
      taxaEntrega: taxa,
      total: totalPedido,
    })
    window.open(urlWhatsApp(mensagem), '_blank', 'noopener,noreferrer')
    aoEnviar()
  }

  async function copiarPix() {
    try {
      await navigator.clipboard.writeText(ESTABELECIMENTO.pixChave)
      setPixCopiado(true)
      setTimeout(() => setPixCopiado(false), 2000)
    } catch {
      setPixCopiado(false)
    }
  }

  return (
    <div className="min-h-dvh bg-creme pb-40">
      <div className="sticky top-0 z-30 flex items-center gap-3 bg-verde px-3 py-3 shadow-md">
        <button
          type="button"
          onClick={aoVoltar}
          aria-label="Voltar ao carrinho"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/85 text-carvao"
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>
        <h2 className="text-lg font-bold text-vermelho">Seus dados</h2>
      </div>

      <div className="mx-auto max-w-3xl space-y-4 px-4 pt-4">
        {/* Tipo de pedido */}
        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          <h3 className="text-base font-bold text-carvao">Como você prefere?</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <BotaoEscolha
              ativo={tipoPedido === 'entrega'}
              onClick={() => setTipoPedido('entrega')}
              titulo="Entrega"
              subtitulo={`+ ${moeda(taxa || 300)}`}
            />
            <BotaoEscolha
              ativo={tipoPedido === 'retirada'}
              onClick={() => setTipoPedido('retirada')}
              titulo="Retirada"
              subtitulo="sem taxa"
            />
          </div>
        </section>

        {/* Dados do cliente */}
        <section className="space-y-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          <Campo
            rotulo="Nome completo"
            valor={nome}
            aoAlterar={setNome}
            placeholder="Como podemos te chamar?"
            erro={tentouEnviar && erros.nome ? 'Informe seu nome' : undefined}
          />
          {tipoPedido === 'entrega' && (
            <>
              <Campo
                rotulo="Endereço completo"
                valor={endereco}
                aoAlterar={setEndereco}
                placeholder="Rua, número, bairro"
                erro={
                  tentouEnviar && erros.endereco
                    ? 'Informe o endereço da entrega'
                    : undefined
                }
              />
              <Campo
                rotulo="Ponto de referência"
                valor={referencia}
                aoAlterar={setReferencia}
                placeholder="Ex.: em frente à praça, portão azul"
                erro={
                  tentouEnviar && erros.referencia
                    ? 'O ponto de referência é essencial para a entrega'
                    : undefined
                }
              />
            </>
          )}
        </section>

        {/* Pagamento */}
        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          <h3 className="text-base font-bold text-carvao">Forma de pagamento</h3>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <BotaoEscolha
              ativo={formaPagamento === 'pix'}
              onClick={() => setFormaPagamento('pix')}
              titulo="PIX"
            />
            <BotaoEscolha
              ativo={formaPagamento === 'dinheiro'}
              onClick={() => setFormaPagamento('dinheiro')}
              titulo="Dinheiro"
            />
            <BotaoEscolha
              ativo={formaPagamento === 'cartao'}
              onClick={() => setFormaPagamento('cartao')}
              titulo="Cartão"
            />
          </div>

          {formaPagamento === 'pix' && (
            <div className="mt-4 rounded-xl bg-verde-claro/30 p-4">
              <p className="text-sm font-semibold text-cinza">Chave PIX</p>
              <p className="text-lg font-bold text-carvao">
                {ESTABELECIMENTO.pixChave}
              </p>
              <p className="text-sm font-bold text-cinza">
                {ESTABELECIMENTO.pixNome}
              </p>
              <button
                type="button"
                onClick={copiarPix}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-verde-escuro text-base font-semibold text-white"
              >
                {pixCopiado ? <Check size={18} /> : <Copy size={18} />}
                {pixCopiado ? 'Chave copiada!' : 'Copiar chave PIX'}
              </button>
            </div>
          )}

          {formaPagamento === 'cartao' && (
            <p className="mt-4 rounded-xl bg-verde-claro/30 p-4 text-sm leading-snug font-semibold text-carvao/85">
              A maquininha vai junto na entrega. Aceitamos débito e crédito.
            </p>
          )}

          {formaPagamento === 'dinheiro' && (
            <div className="mt-4 space-y-2">
              <Campo
                rotulo="Precisa de troco para quanto?"
                valor={trocoTexto}
                aoAlterar={setTrocoTexto}
                placeholder="Ex.: 50,00 (deixe vazio se não precisa)"
                modo="decimal"
                erro={
                  erros.troco
                    ? `O valor precisa ser maior que o total (${moeda(totalPedido)})`
                    : undefined
                }
              />
              {troco !== null && troco >= 0 && !erros.troco && (
                <p className="rounded-xl bg-verde-claro/30 px-4 py-3 text-base font-semibold text-carvao">
                  Seu troco: {moeda(troco)}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Resumo */}
        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          <dl className="space-y-2 text-base">
            <div className="flex justify-between">
              <dt className="font-semibold text-cinza">Subtotal</dt>
              <dd className="font-bold tabular-nums">{moeda(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-semibold text-cinza">
                {tipoPedido === 'entrega' ? 'Taxa de entrega' : 'Retirada'}
              </dt>
              <dd className="font-bold tabular-nums">
                {tipoPedido === 'entrega' ? moeda(taxa) : 'Grátis'}
              </dd>
            </div>
            <div className="flex justify-between border-t border-black/10 pt-2 text-xl">
              <dt className="font-bold">Total</dt>
              <dd className="font-bold text-vermelho tabular-nums">
                {moeda(totalPedido)}
              </dd>
            </div>
          </dl>
        </section>

        {!aberto && (
          <p className="rounded-2xl bg-carvao px-4 py-4 text-center text-sm leading-snug font-bold text-white">
            Estamos fechados. Seu pedido será atendido no próximo horário de
            funcionamento.
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-creme/95 p-3 backdrop-blur">
        <button
          type="button"
          onClick={enviar}
          className="mx-auto flex h-14 w-full max-w-3xl items-center justify-center gap-2 rounded-2xl bg-verde-escuro text-base font-semibold text-white shadow-lg transition active:scale-[0.99]"
        >
          <Send size={18} />
          Enviar pedido pelo WhatsApp
        </button>
      </div>
    </div>
  )
}

type BotaoEscolhaProps = {
  ativo: boolean
  onClick: () => void
  titulo: string
  subtitulo?: string
}

function BotaoEscolha({ ativo, onClick, titulo, subtitulo }: BotaoEscolhaProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`min-h-14 rounded-xl border-2 px-2 py-2 text-center transition ${
        ativo
          ? 'border-verde-escuro bg-verde-claro/40'
          : 'border-black/10 bg-white'
      }`}
    >
      <span className="block text-base font-semibold text-carvao">{titulo}</span>
      {subtitulo && (
        <span className="block text-xs font-semibold text-cinza tabular-nums">
          {subtitulo}
        </span>
      )}
    </button>
  )
}

type CampoProps = {
  rotulo: string
  valor: string
  aoAlterar: (valor: string) => void
  placeholder?: string
  erro?: string
  modo?: 'text' | 'decimal'
}

function Campo({
  rotulo,
  valor,
  aoAlterar,
  placeholder,
  erro,
  modo = 'text',
}: CampoProps) {
  return (
    <label className="block">
      <span className="block text-sm font-bold text-carvao">{rotulo}</span>
      <input
        type="text"
        inputMode={modo === 'decimal' ? 'decimal' : 'text'}
        value={valor}
        onChange={(evento) => aoAlterar(evento.target.value)}
        placeholder={placeholder}
        className={`mt-1 h-12 w-full rounded-xl border-2 bg-white px-3 text-base outline-none placeholder:text-cinza/60 focus:border-verde ${
          erro ? 'border-vermelho' : 'border-black/10'
        }`}
      />
      {erro && <span className="text-sm font-bold text-vermelho">{erro}</span>}
    </label>
  )
}
