export type Categoria = 'quentinha' | 'bebida' | 'porcao' | 'sobremesa'

export type GrupoOpcao = {
  id: string
  nome: string // "Proteína"
  descricao?: string // "Selecione 1 opção"
  min: number // mínimo de seleções obrigatórias
  max: number // máximo permitido
  obrigatorio: boolean
  itens: ItemOpcao[]
}

export type ItemOpcao = {
  id: string
  nome: string
  precoAdicional: number // em centavos. 0 quando incluso
  disponivel: boolean // permite "esgotado hoje"
  descricao?: string // texto curto explicando o prato
}

export type Tamanho = {
  id: string
  nome: string
  preco: number
  imagem?: string // foto específica do tamanho, quando existir
}

export type Produto = {
  id: string
  nome: string
  categoria: Categoria
  descricao: string
  precoBase: number // em centavos
  imagem?: string
  disponivel: boolean
  tamanhos?: Tamanho[]
  grupos?: GrupoOpcao[]
  destaque?: boolean
}

export type ItemCarrinho = {
  idUnico: string
  produto: Produto
  tamanhoSelecionado?: string
  opcoesSelecionadas: Record<string, string[]> // grupoId -> [itemOpcaoId]
  quantidade: number
  observacao?: string
  precoTotal: number // em centavos, já multiplicado pela quantidade
}

export type TipoPedido = 'entrega' | 'retirada'

export type FormaPagamento = 'cartao' | 'dinheiro' | 'pix'

export type DadosCheckout = {
  nome: string
  tipoPedido: TipoPedido
  endereco: string
  referencia: string
  formaPagamento: FormaPagamento
  trocoPara: number | null // em centavos
}
