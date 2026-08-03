import {
  DIAS_FUNCIONAMENTO,
  GRUPO_ACOMPANHAMENTOS_ID,
  HORARIO_ABERTURA,
  HORARIO_FECHAMENTO,
  LIMITE_ACOMPANHAMENTOS_POR_TAMANHO,
} from '../data/catalogo'
import type { GrupoOpcao, ItemCarrinho, Produto } from '../types'

/**
 * Limite efetivo de seleções de um grupo.
 * Para acompanhamentos, o limite depende do tamanho escolhido.
 */
export function maxEfetivo(grupo: GrupoOpcao, tamanhoId?: string): number {
  if (grupo.id === GRUPO_ACOMPANHAMENTOS_ID && tamanhoId) {
    return LIMITE_ACOMPANHAMENTOS_POR_TAMANHO[tamanhoId] ?? grupo.max
  }
  return grupo.max
}

/** Preço unitário do item já montado, em centavos. */
export function precoUnitario(
  produto: Produto,
  tamanhoId: string | undefined,
  opcoes: Record<string, string[]>,
): number {
  const tamanho = produto.tamanhos?.find((t) => t.id === tamanhoId)
  let total = tamanho ? tamanho.preco : produto.precoBase

  // O preço da quentinha vem do tamanho; ingredientes inclusos somam 0.
  for (const grupo of produto.grupos ?? []) {
    for (const opcaoId of opcoes[grupo.id] ?? []) {
      const opcao = grupo.itens.find((i) => i.id === opcaoId)
      if (opcao) total += opcao.precoAdicional
    }
  }
  return total
}

/**
 * Primeiro grupo obrigatório ainda não satisfeito.
 * Devolve null quando o item pode ser adicionado ao carrinho.
 */
export function grupoPendente(
  produto: Produto,
  opcoes: Record<string, string[]>,
): GrupoOpcao | null {
  for (const grupo of produto.grupos ?? []) {
    const escolhidos = opcoes[grupo.id]?.length ?? 0
    if (grupo.obrigatorio && escolhidos < grupo.min) return grupo
  }
  return null
}

/** Texto do botão desabilitado: "Escolha a proteína para continuar". */
export function mensagemPendencia(grupo: GrupoOpcao): string {
  return `Escolha ${artigoDe(grupo.nome)} para continuar`
}

function artigoDe(nome: string): string {
  const femininos = ['Proteína', 'Massa', 'Bebida']
  const artigo = femininos.includes(nome) ? 'a' : 'o'
  return `${artigo} ${nome.toLowerCase()}`
}

/**
 * Grupos que não viram lista com marcadores: aparecem entre parênteses
 * ao lado do nome do produto (ex.: "Suco de laranja 500ml (sem gelo)").
 */
export const GRUPOS_INLINE = ['gelo']

/** "(sem gelo)" — sufixo dos grupos inline, ou string vazia. */
export function sufixoInline(item: ItemCarrinho): string {
  const nomes: string[] = []
  for (const grupo of item.produto.grupos ?? []) {
    if (!GRUPOS_INLINE.includes(grupo.id)) continue
    for (const id of item.opcoesSelecionadas[grupo.id] ?? []) {
      const opcao = grupo.itens.find((i) => i.id === id)
      if (opcao) nomes.push(opcao.nome.toLowerCase())
    }
  }
  return nomes.length > 0 ? ` (${nomes.join(', ')})` : ''
}

/** "Carne de sol acebolada, Arroz temperado, Farofa" — resumo linear da montagem. */
export function resumoMontagem(item: ItemCarrinho): string {
  const partes: string[] = []
  for (const grupo of item.produto.grupos ?? []) {
    if (GRUPOS_INLINE.includes(grupo.id)) continue
    const nomes = (item.opcoesSelecionadas[grupo.id] ?? [])
      .map((id) => grupo.itens.find((i) => i.id === id)?.nome)
      .filter((n): n is string => Boolean(n))
    partes.push(...nomes)
  }
  return partes.join(', ')
}

/** Nome completo do item para exibição: "Quentinha G — Grande". */
export function nomeComTamanho(item: ItemCarrinho): string {
  const tamanho = item.produto.tamanhos?.find(
    (t) => t.id === item.tamanhoSelecionado,
  )
  return tamanho ? `${item.produto.nome} ${tamanho.nome}` : item.produto.nome
}

export function estaAberto(agora = new Date()): boolean {
  const diaOk = DIAS_FUNCIONAMENTO.includes(agora.getDay())
  const hora = agora.getHours()
  return diaOk && hora >= HORARIO_ABERTURA && hora < HORARIO_FECHAMENTO
}

/** Busca livre: casa no nome, na descrição e nos ingredientes do produto. */
export function correspondeBusca(produto: Produto, termo: string): boolean {
  const alvo = normalizar(termo)
  if (alvo === '') return true

  const campos = [produto.nome, produto.descricao]
  for (const grupo of produto.grupos ?? []) {
    campos.push(grupo.nome)
    for (const item of grupo.itens) {
      campos.push(item.nome)
      if (item.descricao) campos.push(item.descricao)
    }
  }
  for (const tamanho of produto.tamanhos ?? []) campos.push(tamanho.nome)

  return campos.some((campo) => normalizar(campo).includes(alvo))
}

/** Ingredientes que casam com a busca — usados para destacar dentro do card. */
export function opcoesQueCasam(produto: Produto, termo: string): string[] {
  const alvo = normalizar(termo)
  if (alvo === '') return []
  const encontrados: string[] = []
  for (const grupo of produto.grupos ?? []) {
    for (const item of grupo.itens) {
      if (normalizar(item.nome).includes(alvo)) encontrados.push(item.nome)
    }
  }
  return encontrados
}

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
}
