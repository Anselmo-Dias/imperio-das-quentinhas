import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { TAXA_ENTREGA } from '../data/catalogo'
import { useCarrinho } from '../estado/contexto'
import { moeda } from '../lib/formato'
import { nomeComTamanho, resumoMontagem, sufixoInline } from '../lib/regras'
import { SeletorQuantidade } from '../componentes/SeletorQuantidade'
import type { ItemCarrinho } from '../types'

type Props = {
  aoVoltar: () => void
  aoEditar: (item: ItemCarrinho) => void
  aoFinalizar: () => void
}

export function Carrinho({ aoVoltar, aoEditar, aoFinalizar }: Props) {
  const { itens, subtotal, alterarQuantidade, remover } = useCarrinho()

  return (
    <div className="min-h-dvh bg-creme pb-36">
      <div className="sticky top-0 z-30 flex items-center gap-3 bg-verde px-3 py-3 shadow-md">
        <button
          type="button"
          onClick={aoVoltar}
          aria-label="Voltar ao cardápio"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/85 text-carvao"
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>
        <h2 className="text-lg font-bold text-vermelho">Seu pedido</h2>
      </div>

      <div className="mx-auto max-w-3xl space-y-3 px-4 pt-4">
        {itens.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="text-base font-bold text-cinza">
              Seu carrinho está vazio.
            </p>
            <button
              type="button"
              onClick={aoVoltar}
              className="mt-4 h-12 rounded-xl bg-verde px-6 text-base font-semibold text-white"
            >
              Ver o cardápio
            </button>
          </div>
        ) : (
          <>
            {itens.map((item) => {
              const montagem = resumoMontagem(item)
              return (
                <article
                  key={item.idUnico}
                  className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-carvao">
                      {item.quantidade}x {nomeComTamanho(item)}
                      {sufixoInline(item)}
                    </h3>
                    <span className="shrink-0 text-lg font-bold text-vermelho tabular-nums">
                      {moeda(item.precoTotal)}
                    </span>
                  </div>

                  {montagem && (
                    <p className="mt-1 text-sm leading-snug text-cinza">
                      {montagem}
                    </p>
                  )}
                  {item.observacao && (
                    <p className="mt-1 text-sm font-semibold text-verde-escuro italic">
                      Obs: {item.observacao}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <SeletorQuantidade
                      valor={item.quantidade}
                      aoAlterar={(valor) => alterarQuantidade(item.idUnico, valor)}
                      compacto
                    />
                    <div className="flex gap-2">
                      {item.produto.categoria === 'quentinha' && (
                        <button
                          type="button"
                          onClick={() => aoEditar(item)}
                          className="flex h-11 items-center gap-1.5 rounded-xl border border-verde-escuro/30 px-3 text-sm font-semibold text-verde-escuro"
                        >
                          <Pencil size={15} />
                          Editar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => remover(item.idUnico)}
                        className="flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-vermelho"
                      >
                        <Trash2 size={15} />
                        Remover
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}

            <section className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
              <dl className="space-y-2 text-base">
                <div className="flex justify-between">
                  <dt className="font-semibold text-cinza">Subtotal</dt>
                  <dd className="font-bold tabular-nums">{moeda(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-semibold text-cinza">Taxa de entrega</dt>
                  <dd className="font-bold tabular-nums">
                    {moeda(TAXA_ENTREGA)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-black/10 pt-2 text-xl">
                  <dt className="font-bold">Total</dt>
                  <dd className="font-bold text-vermelho tabular-nums">
                    {moeda(subtotal + TAXA_ENTREGA)}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-sm leading-snug text-cinza">
                A taxa de entrega parte de {moeda(TAXA_ENTREGA)} e pode variar
                conforme o bairro. O atendente confirma o valor final pelo
                WhatsApp. Na retirada no local não há taxa.
              </p>
            </section>
          </>
        )}
      </div>

      {itens.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-creme/95 p-3 backdrop-blur">
          <button
            type="button"
            onClick={aoFinalizar}
            className="mx-auto flex h-14 w-full max-w-3xl items-center justify-center rounded-2xl bg-vermelho text-lg font-semibold text-white shadow-lg transition active:scale-[0.99]"
          >
            Finalizar pedido
          </button>
        </div>
      )}
    </div>
  )
}
