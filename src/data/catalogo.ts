import type { Produto } from '../types'

/**
 * FONTE DE VERDADE DO CARDÁPIO.
 *
 * Este arquivo é só dados — nenhuma lógica de tela mora aqui.
 * Para trocar preço, prato ou marcar algo como esgotado, edite apenas este arquivo.
 *
 * TODOS OS PREÇOS ESTÃO EM CENTAVOS (inteiros). R$ 18,00 => 1800.
 * Nunca use float para preço.
 */

// ---------------------------------------------------------------------------
// PARÂMETROS AJUSTÁVEIS
// ---------------------------------------------------------------------------

/** ⚠️ A CONFIRMAR COM O CLIENTE: quantos acompanhamentos entram em cada tamanho. */
export const LIMITE_ACOMPANHAMENTOS_P = 2
export const LIMITE_ACOMPANHAMENTOS_G = 3

/** Mapa usado pela tela de montagem para saber o limite do tamanho escolhido. */
export const LIMITE_ACOMPANHAMENTOS_POR_TAMANHO: Record<string, number> = {
  p: LIMITE_ACOMPANHAMENTOS_P,
  g: LIMITE_ACOMPANHAMENTOS_G,
}

/** Id do grupo cujo limite varia conforme o tamanho da quentinha. */
export const GRUPO_ACOMPANHAMENTOS_ID = 'acompanhamentos'

/** Taxa de entrega mínima. O valor final é confirmado pelo atendente. */
export const TAXA_ENTREGA = 300

/** ⚠️ A CONFIRMAR COM O CLIENTE: horário exato de funcionamento. */
export const HORARIO_ABERTURA = 10 // 10h
export const HORARIO_FECHAMENTO = 15 // 15h
/** Dias de funcionamento: 0 = domingo ... 6 = sábado. Segunda a sábado. */
export const DIAS_FUNCIONAMENTO = [1, 2, 3, 4, 5, 6]

/** Acréscimo cobrado no suco sem gelo. */
export const ACRESCIMO_SEM_GELO = 100

// ---------------------------------------------------------------------------
// ESTABELECIMENTO
// ---------------------------------------------------------------------------

export const ESTABELECIMENTO = {
  nome: 'Império das Quentinhas',
  logo: '/imagens/logo.webp',
  cidade: 'Aracaju/SE',
  whatsapp: '5579988411101',
  whatsappExibicao: '(79) 9 8841-1101',
  telefone: '(79) 9 9646-1394',
  pixChave: '(79) 9 8841-1101',
  pixNome: 'RENATA MARQUES',
  pagamentos: 'Cartão (débito e crédito), Dinheiro e PIX',
  funcionamento: 'Segunda a sábado e feriados, das 10h às 15h',
  lema: 'DEUS É FIEL',
}

// ---------------------------------------------------------------------------
// GRUPOS DE OPÇÃO REUTILIZÁVEIS
// ---------------------------------------------------------------------------

const grupoGelo = {
  id: 'gelo',
  nome: 'Gelo',
  descricao: 'Escolha 1',
  min: 1,
  max: 1,
  obrigatorio: true,
  itens: [
    { id: 'com-gelo', nome: 'Com gelo', precoAdicional: 0, disponivel: true },
    {
      id: 'sem-gelo',
      nome: 'Sem gelo',
      precoAdicional: ACRESCIMO_SEM_GELO,
      disponivel: true,
    },
  ],
}

// ---------------------------------------------------------------------------
// CATÁLOGO
// ---------------------------------------------------------------------------

export const CATALOGO: Produto[] = [
  // --- QUENTINHA -----------------------------------------------------------
  {
    id: 'quentinha',
    nome: 'Quentinha',
    categoria: 'quentinha',
    descricao:
      'Monte a sua: escolha a proteína, o arroz, o feijão e os acompanhamentos. Comida de casa, feita no dia.',
    precoBase: 1800,
    imagem: '/imagens/quentinha-g.webp',
    disponivel: true,
    destaque: true,
    tamanhos: [
      { id: 'p', nome: 'P', preco: 1800, imagem: '/imagens/quentinha-p.webp' },
      { id: 'g', nome: 'G', preco: 2300, imagem: '/imagens/quentinha-g.webp' },
    ],
    grupos: [
      {
        id: 'proteina',
        nome: 'Proteína',
        descricao: 'Escolha 1',
        min: 1,
        max: 1,
        obrigatorio: true,
        itens: [
          {
            id: 'frango-milanesa',
            nome: 'Frango à milanesa',
            precoAdicional: 0,
            disponivel: true,
            descricao: 'Filé de frango empanado e frito',
          },
          {
            id: 'carne-de-sol',
            nome: 'Carne de sol acebolada',
            precoAdicional: 0,
            disponivel: true,
            descricao: 'Carne de sol desfiada com cebola',
          },
          {
            id: 'panqueca-frango',
            nome: 'Panqueca de frango',
            precoAdicional: 0,
            disponivel: true,
            descricao: 'Massa recheada com frango ao molho',
          },
          {
            id: 'figado',
            nome: 'Fígado ao molho',
            precoAdicional: 0,
            disponivel: true,
            descricao: 'Fígado acebolado ao molho',
          },
        ],
      },
      {
        id: 'feijao',
        nome: 'Feijão',
        descricao: 'Escolha até 1',
        min: 0,
        max: 1,
        obrigatorio: false,
        itens: [
          {
            id: 'feijao-tropeiro',
            nome: 'Feijão tropeiro',
            precoAdicional: 0,
            disponivel: true,
          },
          {
            id: 'feijao-caldo',
            nome: 'Feijão de caldo',
            precoAdicional: 0,
            disponivel: true,
          },
        ],
      },
      {
        id: 'arroz',
        nome: 'Arroz',
        descricao: 'Escolha até 1',
        min: 0,
        max: 1,
        obrigatorio: false,
        itens: [
          {
            id: 'arroz-branco',
            nome: 'Arroz branco',
            precoAdicional: 0,
            disponivel: true,
          },
          {
            id: 'arroz-temperado',
            nome: 'Arroz temperado',
            precoAdicional: 0,
            disponivel: true,
          },
        ],
      },
      {
        id: 'massa',
        nome: 'Massa',
        descricao: 'Escolha até 1',
        min: 0,
        max: 1,
        obrigatorio: false,
        itens: [
          {
            id: 'macarrao',
            nome: 'Macarrão',
            precoAdicional: 0,
            disponivel: true,
          },
        ],
      },
      {
        id: GRUPO_ACOMPANHAMENTOS_ID,
        nome: 'Acompanhamentos',
        // O limite real depende do tamanho — ver LIMITE_ACOMPANHAMENTOS_POR_TAMANHO.
        descricao: 'Escolha os acompanhamentos',
        min: 0,
        max: LIMITE_ACOMPANHAMENTOS_G,
        obrigatorio: false,
        itens: [
          {
            id: 'vinagrete',
            nome: 'Salada de vinagrete',
            precoAdicional: 0,
            disponivel: true,
          },
          {
            id: 'maionese',
            nome: 'Salada de maionese',
            precoAdicional: 0,
            disponivel: true,
          },
          {
            id: 'pure-abobora',
            nome: 'Purê de abóbora',
            precoAdicional: 0,
            disponivel: true,
          },
          {
            id: 'farofa',
            nome: 'Farofa',
            precoAdicional: 0,
            disponivel: true,
          },
        ],
      },
    ],
  },

  // --- BEBIDAS: REFRIGERANTES ---------------------------------------------
  {
    id: 'coca-2l',
    nome: 'Coca-Cola 2L',
    categoria: 'bebida',
    descricao: 'Refrigerante gelado, garrafa de 2 litros',
    precoBase: 1300,
    disponivel: true,
  },
  {
    id: 'guarana-2l',
    nome: 'Guaraná 2L',
    categoria: 'bebida',
    descricao: 'Refrigerante gelado, garrafa de 2 litros',
    precoBase: 1200,
    disponivel: true,
  },
  {
    id: 'coca-1l',
    nome: 'Coca-Cola 1L',
    categoria: 'bebida',
    descricao: 'Refrigerante gelado, garrafa de 1 litro',
    precoBase: 900,
    imagem: '/imagens/coca-1l.webp',
    disponivel: true,
  },
  {
    id: 'guarana-1l',
    nome: 'Guaraná 1L',
    categoria: 'bebida',
    descricao: 'Refrigerante gelado, garrafa de 1 litro',
    precoBase: 800,
    imagem: '/imagens/guarana-1l.webp',
    disponivel: true,
  },
  {
    id: 'coca-lata',
    nome: 'Coca-Cola lata',
    categoria: 'bebida',
    descricao: 'Refrigerante gelado, lata 350ml',
    precoBase: 500,
    imagem: '/imagens/coca-lata.webp',
    disponivel: true,
  },
  {
    id: 'guarana-lata',
    nome: 'Guaraná lata',
    categoria: 'bebida',
    descricao: 'Refrigerante gelado, lata 350ml',
    precoBase: 500,
    imagem: '/imagens/guarana-lata.webp',
    disponivel: true,
  },

  // --- BEBIDAS: SUCOS ------------------------------------------------------
  {
    id: 'suco-fruta',
    nome: 'Suco da fruta',
    categoria: 'bebida',
    descricao: 'Suco natural feito na hora',
    precoBase: 400,
    disponivel: true,
    tamanhos: [
      { id: '300ml', nome: '300ml', preco: 400 },
      { id: '500ml', nome: '500ml', preco: 700 },
      { id: '1l', nome: '1 litro', preco: 1200 },
    ],
    grupos: [grupoGelo],
  },
  {
    id: 'suco-laranja',
    nome: 'Suco de laranja',
    categoria: 'bebida',
    descricao: 'Laranja espremida na hora',
    precoBase: 400,
    imagem: '/imagens/suco-laranja.webp',
    disponivel: true,
    tamanhos: [
      { id: '300ml', nome: '300ml', preco: 400 },
      { id: '500ml', nome: '500ml', preco: 700 },
      { id: '1l', nome: '1 litro', preco: 1200 },
    ],
    grupos: [grupoGelo],
  },

  // --- PORÇÕES -------------------------------------------------------------
  {
    id: 'batata-frita',
    nome: 'Batata frita',
    categoria: 'porcao',
    descricao: 'Porção de batata frita crocante',
    precoBase: 1400,
    imagem: '/imagens/batata-frita.webp',
    disponivel: true,
  },

  // --- SOBREMESAS ----------------------------------------------------------
  {
    id: 'cremosinho',
    nome: 'Cremosinho',
    categoria: 'sobremesa',
    descricao: 'Sobremesa gelada da casa',
    precoBase: 250,
    imagem: '/imagens/cremosinho.webp',
    disponivel: true,
  },
]
