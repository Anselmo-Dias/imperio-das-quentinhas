import { useState } from 'react'
import { moeda } from '../lib/formato'
import { GRUPOS_INLINE, opcoesQueCasam, precoUnitario } from '../lib/regras'
import { SeletorQuantidade } from './SeletorQuantidade'
import type { ItemCarrinho, Produto } from '../types'

type Props = {
  produto: Produto
  termoBusca: string
  aoMontar: (produto: Produto) => void
  aoAdicionar: (item: Omit<ItemCarrinho, 'idUnico'>) => void
}

export function CardProduto({
  produto,
  termoBusca,
  aoMontar,
  aoAdicionar,
}: Props) {
  const montavel = produto.categoria === 'quentinha'
  const esgotado = !produto.disponivel

  const [tamanhoId, setTamanhoId] = useState(produto.tamanhos?.[0]?.id)
  const [inline, setInline] = useState<Record<string, string[]>>(() =>
    padraoInline(produto),
  )
  const [quantidade, setQuantidade] = useState(1)

  const unitario = precoUnitario(produto, tamanhoId, inline)
  const gruposInline = (produto.grupos ?? []).filter((g) =>
    GRUPOS_INLINE.includes(g.id),
  )
  const ingredientesEncontrados = opcoesQueCasam(produto, termoBusca)

  function adicionar() {
    aoAdicionar({
      produto,
      tamanhoSelecionado: tamanhoId,
      opcoesSelecionadas: inline,
      quantidade,
      precoTotal: unitario * quantidade,
    })
    setQuantidade(1)
  }

  return (
    <article
      className={`rounded-2xl border border-black/5 bg-white p-4 shadow-sm ${
        esgotado ? 'opacity-60 grayscale' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-carvao">{produto.nome}</h3>
            {produto.destaque && !esgotado && (
              <span className="rounded-full bg-vermelho px-2 py-0.5 text-xs font-semibold text-white">
                Mais pedido
              </span>
            )}
            {esgotado && (
              <span className="rounded-full bg-carvao px-2 py-0.5 text-xs font-semibold text-white">
                Esgotado hoje
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-snug text-cinza">
            {produto.descricao}
          </p>
          {ingredientesEncontrados.length > 0 && (
            <p className="mt-2 text-sm font-semibold text-verde-escuro">
              Contém: {ingredientesEncontrados.join(', ')}
            </p>
          )}
          {/* Sucos e afins mostram o preço nos botões de tamanho, logo abaixo. */}
          {(montavel || !produto.tamanhos) && (
            <p className="mt-2">
              {produto.tamanhos && (
                <span className="mr-1 text-xs font-semibold text-cinza">
                  a partir de
                </span>
              )}
              <span className="text-xl font-bold text-vermelho tabular-nums">
                {moeda(
                  produto.tamanhos
                    ? Math.min(...produto.tamanhos.map((t) => t.preco))
                    : produto.precoBase,
                )}
              </span>
            </p>
          )}
        </div>
        {produto.imagem && (
          <img
            src={produto.imagem}
            alt={produto.nome}
            loading="lazy"
            className="h-24 w-24 shrink-0 rounded-xl object-cover"
          />
        )}
      </div>

      {esgotado ? (
        <p className="mt-4 text-sm font-semibold text-cinza">
          Indisponível hoje. Volte amanhã!
        </p>
      ) : montavel ? (
        <button
          type="button"
          onClick={() => aoMontar(produto)}
          className="mt-4 h-12 w-full rounded-xl bg-verde text-base font-semibold text-white shadow-sm transition active:scale-[0.99]"
        >
          Montar minha quentinha
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          {produto.tamanhos && (
            <div className="flex flex-wrap gap-2">
              {produto.tamanhos.map((tamanho) => {
                const ativo = tamanho.id === tamanhoId
                return (
                  <button
                    key={tamanho.id}
                    type="button"
                    onClick={() => setTamanhoId(tamanho.id)}
                    aria-pressed={ativo}
                    className={`h-11 flex-1 rounded-xl border-2 px-3 text-sm font-bold transition ${
                      ativo
                        ? 'border-verde-escuro bg-verde-claro/40 text-carvao'
                        : 'border-black/10 bg-white text-cinza'
                    }`}
                  >
                    <span className="block">{tamanho.nome}</span>
                    <span className="block text-xs font-semibold text-vermelho tabular-nums">
                      {moeda(tamanho.preco)}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {gruposInline.map((grupo) => (
            <div key={grupo.id} className="flex flex-wrap gap-2">
              {grupo.itens.map((opcao) => {
                const ativo = (inline[grupo.id] ?? []).includes(opcao.id)
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    onClick={() =>
                      setInline({ ...inline, [grupo.id]: [opcao.id] })
                    }
                    aria-pressed={ativo}
                    className={`h-11 flex-1 rounded-xl border-2 px-3 text-sm font-bold transition ${
                      ativo
                        ? 'border-verde-escuro bg-verde-claro/40 text-carvao'
                        : 'border-black/10 bg-white text-cinza'
                    }`}
                  >
                    {opcao.nome}
                    {opcao.precoAdicional > 0 && (
                      <span className="ml-1 text-xs font-semibold text-vermelho tabular-nums">
                        +{moeda(opcao.precoAdicional)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          ))}

          <div className="flex items-center justify-between gap-3">
            <SeletorQuantidade
              valor={quantidade}
              aoAlterar={setQuantidade}
              compacto
            />
            <button
              type="button"
              onClick={adicionar}
              className="h-12 min-w-0 flex-1 rounded-xl bg-verde px-3 text-base font-semibold whitespace-nowrap text-white shadow-sm transition active:scale-[0.99]"
            >
              Adicionar
            </button>
          </div>
        </div>
      )}
    </article>
  )
}

/** Pré-seleciona a primeira opção dos grupos exibidos no próprio card. */
function padraoInline(produto: Produto): Record<string, string[]> {
  const padrao: Record<string, string[]> = {}
  for (const grupo of produto.grupos ?? []) {
    if (GRUPOS_INLINE.includes(grupo.id) && grupo.itens[0]) {
      padrao[grupo.id] = [grupo.itens[0].id]
    }
  }
  return padrao
}
