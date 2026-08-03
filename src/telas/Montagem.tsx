import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { moeda } from '../lib/formato'
import {
  grupoPendente,
  maxEfetivo,
  mensagemPendencia,
  precoUnitario,
} from '../lib/regras'
import { SeletorQuantidade } from '../componentes/SeletorQuantidade'
import type { GrupoOpcao, ItemCarrinho, Produto } from '../types'

const MAX_OBSERVACAO = 200

/** Legenda dos tamanhos da quentinha — só apresentação. */
const LEGENDA_TAMANHO: Record<string, string> = {
  p: 'Pequena',
  g: 'Grande',
}

type Props = {
  produto: Produto
  /** Preenchido quando o usuário está editando um item já no carrinho. */
  itemExistente?: ItemCarrinho
  aoVoltar: () => void
  aoConfirmar: (item: Omit<ItemCarrinho, 'idUnico'>) => void
}

export function Montagem({
  produto,
  itemExistente,
  aoVoltar,
  aoConfirmar,
}: Props) {
  const [tamanhoId, setTamanhoId] = useState<string | undefined>(
    itemExistente?.tamanhoSelecionado,
  )
  const [opcoes, setOpcoes] = useState<Record<string, string[]>>(
    itemExistente?.opcoesSelecionadas ?? {},
  )
  const [quantidade, setQuantidade] = useState(itemExistente?.quantidade ?? 1)
  const [observacao, setObservacao] = useState(itemExistente?.observacao ?? '')

  const grupos = produto.grupos ?? []
  const unitario = precoUnitario(produto, tamanhoId, opcoes)
  const total = unitario * quantidade
  const pendente = tamanhoId ? grupoPendente(produto, opcoes) : null
  const podeAdicionar = Boolean(tamanhoId) && !pendente

  function escolherTamanho(novoId: string) {
    setTamanhoId(novoId)
    // Trocar para um tamanho menor pode estourar o limite de acompanhamentos.
    setOpcoes((atuais) => {
      const ajustadas: Record<string, string[]> = {}
      for (const grupo of grupos) {
        const escolhidos = atuais[grupo.id] ?? []
        ajustadas[grupo.id] = escolhidos.slice(0, maxEfetivo(grupo, novoId))
      }
      return ajustadas
    })
  }

  function alternar(grupo: GrupoOpcao, opcaoId: string) {
    const limite = maxEfetivo(grupo, tamanhoId)
    setOpcoes((atuais) => {
      const escolhidos = atuais[grupo.id] ?? []

      if (escolhidos.includes(opcaoId)) {
        // Não deixa desmarcar a última opção de um grupo obrigatório.
        if (grupo.obrigatorio && escolhidos.length <= grupo.min) return atuais
        return { ...atuais, [grupo.id]: escolhidos.filter((id) => id !== opcaoId) }
      }
      if (limite === 1) {
        return { ...atuais, [grupo.id]: [opcaoId] }
      }
      if (escolhidos.length >= limite) return atuais
      return { ...atuais, [grupo.id]: [...escolhidos, opcaoId] }
    })
  }

  function confirmar() {
    if (!podeAdicionar) return
    aoConfirmar({
      produto,
      tamanhoSelecionado: tamanhoId,
      opcoesSelecionadas: opcoes,
      quantidade,
      observacao: observacao.trim() || undefined,
      precoTotal: total,
    })
  }

  return (
    <div className="min-h-dvh bg-creme pb-40">
      <div className="sticky top-0 z-30 flex items-center gap-3 bg-verde px-3 py-3 shadow-md">
        <button
          type="button"
          onClick={aoVoltar}
          aria-label="Voltar ao cardápio"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/85 text-carvao"
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>
        <h2 className="truncate text-lg font-bold text-vermelho">
          {itemExistente ? 'Editar quentinha' : 'Montar quentinha'}
        </h2>
      </div>

      <div className="mx-auto max-w-3xl space-y-4 px-4 pt-4">
        {/* Passo 1 — tamanho */}
        <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
          <div className="flex items-baseline gap-2">
            <h3 className="text-base font-bold text-carvao">
              1. Escolha o tamanho
            </h3>
            <span className="rounded-full bg-vermelho px-2 py-0.5 text-xs font-semibold text-white">
              Obrigatório
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(produto.tamanhos ?? []).map((tamanho) => {
              const ativo = tamanho.id === tamanhoId
              return (
                <button
                  key={tamanho.id}
                  type="button"
                  onClick={() => escolherTamanho(tamanho.id)}
                  aria-pressed={ativo}
                  className={`rounded-2xl border-2 px-3 py-4 text-center transition ${
                    ativo
                      ? 'border-verde-escuro bg-verde-claro/40'
                      : 'border-black/10 bg-white'
                  }`}
                >
                  {tamanho.imagem && (
                    <img
                      src={tamanho.imagem}
                      alt={`Quentinha ${tamanho.nome}`}
                      className="mx-auto mb-2 h-20 w-20 rounded-full object-cover"
                    />
                  )}
                  <span className="block text-2xl font-bold text-carvao">
                    {tamanho.nome}
                  </span>
                  <span className="block text-sm font-semibold text-cinza">
                    {LEGENDA_TAMANHO[tamanho.id] ?? ''}
                  </span>
                  <span className="mt-1 block text-xl font-bold text-vermelho tabular-nums">
                    {moeda(tamanho.preco)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {!tamanhoId ? (
          <p className="rounded-2xl bg-verde-claro/35 px-4 py-6 text-center text-base font-bold text-carvao/80">
            Escolha o tamanho para montar sua quentinha.
          </p>
        ) : (
          grupos.map((grupo, indice) => (
            <GrupoDeOpcoes
              key={grupo.id}
              grupo={grupo}
              passo={indice + 2}
              limite={maxEfetivo(grupo, tamanhoId)}
              escolhidos={opcoes[grupo.id] ?? []}
              aoAlternar={(opcaoId) => alternar(grupo, opcaoId)}
            />
          ))
        )}

        {tamanhoId && (
          <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
            <h3 className="text-base font-bold text-carvao">
              Alguma observação?
            </h3>
            <textarea
              value={observacao}
              maxLength={MAX_OBSERVACAO}
              onChange={(evento) => setObservacao(evento.target.value)}
              rows={3}
              placeholder="Ex.: sem cebola, pouco sal, capricha na farofa"
              className="mt-2 w-full resize-none rounded-xl border-2 border-black/10 bg-white p-3 text-base outline-none placeholder:text-cinza/70 focus:border-verde"
            />
            <p className="text-right text-xs font-semibold text-cinza tabular-nums">
              {observacao.length}/{MAX_OBSERVACAO}
            </p>
          </section>
        )}
      </div>

      {/* Barra fixa de ação */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-creme/95 p-3 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          {/* O valor total vive fora do botão — o botão só nomeia a ação. */}
          {!podeAdicionar ? (
            <p className="mb-2 text-center text-sm font-bold text-vermelho">
              {tamanhoId && pendente
                ? mensagemPendencia(pendente)
                : 'Escolha o tamanho para continuar'}
            </p>
          ) : (
            <p className="mb-2 flex items-baseline justify-center gap-2">
              <span className="text-sm font-bold text-cinza">Total</span>
              <span className="text-xl font-bold text-vermelho tabular-nums">
                {moeda(total)}
              </span>
            </p>
          )}
          <div className="flex items-center gap-3">
            <SeletorQuantidade valor={quantidade} aoAlterar={setQuantidade} />
            <button
              type="button"
              onClick={confirmar}
              disabled={!podeAdicionar}
              className="h-14 min-w-0 flex-1 rounded-2xl bg-vermelho px-3 text-base font-semibold whitespace-nowrap text-white shadow-lg transition active:scale-[0.99] disabled:bg-cinza/40 disabled:text-white/80 disabled:shadow-none"
            >
              {itemExistente ? 'Salvar alterações' : 'Adicionar ao carrinho'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

type GrupoProps = {
  grupo: GrupoOpcao
  passo: number
  limite: number
  escolhidos: string[]
  aoAlternar: (opcaoId: string) => void
}

function GrupoDeOpcoes({
  grupo,
  passo,
  limite,
  escolhidos,
  aoAlternar,
}: GrupoProps) {
  const noLimite = escolhidos.length >= limite
  const regra = grupo.obrigatorio
    ? `Escolha ${limite}`
    : limite === 1
      ? 'Opcional — escolha 1'
      : `Opcional — escolha até ${limite}`

  return (
    <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className="text-base font-bold text-carvao">
          {passo}. {grupo.nome}
        </h3>
        {grupo.obrigatorio && (
          <span className="rounded-full bg-vermelho px-2 py-0.5 text-xs font-semibold text-white">
            Obrigatório
          </span>
        )}
        <span className="text-sm font-semibold text-cinza">{regra}</span>
        {limite > 1 && (
          <span className="ml-auto text-sm font-semibold text-verde-escuro tabular-nums">
            {escolhidos.length} de {limite} selecionados
          </span>
        )}
      </div>

      <ul className="mt-3 space-y-2">
        {grupo.itens.map((opcao) => {
          const marcado = escolhidos.includes(opcao.id)
          // Ao bater o limite, as demais opções ficam apagadas — sem erro na tela.
          const bloqueado =
            !opcao.disponivel || (!marcado && limite > 1 && noLimite)

          return (
            <li key={opcao.id}>
              <label
                className={`flex min-h-14 items-center gap-3 rounded-xl border-2 px-3 py-2 transition ${
                  marcado
                    ? 'border-verde-escuro bg-verde-claro/30'
                    : 'border-black/10 bg-white'
                } ${bloqueado ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
              >
                <input
                  type={limite === 1 ? 'radio' : 'checkbox'}
                  name={grupo.id}
                  checked={marcado}
                  disabled={bloqueado}
                  // onClick (e não onChange) para que clicar num rádio já
                  // marcado consiga desmarcá-lo em grupos opcionais.
                  onClick={() => aoAlternar(opcao.id)}
                  onChange={() => {}}
                  className="h-6 w-6 shrink-0 accent-[#5f8f2a]"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold text-carvao">
                    {opcao.nome}
                    {!opcao.disponivel && (
                      <span className="ml-2 text-xs font-semibold text-vermelho">
                        Esgotado hoje
                      </span>
                    )}
                  </span>
                  {opcao.descricao && (
                    <span className="block text-sm text-cinza">
                      {opcao.descricao}
                    </span>
                  )}
                </span>
                {opcao.precoAdicional > 0 && (
                  <span className="shrink-0 text-sm font-semibold text-vermelho tabular-nums">
                    +{moeda(opcao.precoAdicional)}
                  </span>
                )}
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
