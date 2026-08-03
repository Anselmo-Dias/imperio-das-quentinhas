# Império das Quentinhas — catálogo digital

Catálogo de pedidos que substitui a imagem de cardápio enviada por WhatsApp.
O cliente monta a quentinha item por item e o pedido chega no WhatsApp já
formatado e validado.

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview  # serve o build
```

Não há backend, login, pagamento nem armazenamento local. O carrinho vive em
memória durante a sessão e o fluxo termina no WhatsApp
`(79) 9 8841-1101`.

## Fotos dos pratos

As imagens em `public/imagens/` foram baixadas do próprio cardápio online do
estabelecimento (`imperio-das-quentinhas.ola.click`) e servidas localmente — o
catálogo não depende do CDN deles e continua funcionando offline.

Uma exceção: a foto de **Suco da fruta** que eles usam é uma imagem de banco
**com marca d'água da iStock**, sem licença. Ficou de fora. Para incluir, é
preciso uma foto própria ou uma imagem licenciada.

Também não há foto de **Coca-Cola 2L** nem **Guaraná 2L** — esses dois itens
existem no cardápio impresso, mas não estão no cardápio online, então não havia
imagem para baixar. Os cards funcionam normalmente sem foto.

## Onde mexer no cardápio

Tudo está em **`src/data/catalogo.ts`** — arquivo só de dados, sem lógica.
Para trocar um prato, mudar preço ou marcar algo como esgotado hoje, basta
editar esse arquivo.

> **Todos os preços estão em centavos** (`R$ 18,00` => `1800`). Nunca use
> float para preço: a formatação para tela é feita por
> `Intl.NumberFormat('pt-BR', …)` em `src/lib/formato.ts`.

Para marcar um item como esgotado, troque `disponivel: true` por `false` — ele
continua aparecendo no cardápio, em cinza, com o selo "Esgotado hoje".

### Parâmetros no topo do `catalogo.ts`

| Constante | Valor na demo | O que controla |
|---|---|---|
| `LIMITE_ACOMPANHAMENTOS_P` | `2` | Acompanhamentos inclusos na quentinha P |
| `LIMITE_ACOMPANHAMENTOS_G` | `3` | Acompanhamentos inclusos na quentinha G |
| `TAXA_ENTREGA` | `300` | Taxa mínima de entrega (R$ 3,00) |
| `HORARIO_ABERTURA` / `HORARIO_FECHAMENTO` | `10` / `15` | Badge "Aberto agora / Fechado" |
| `DIAS_FUNCIONAMENTO` | seg–sáb | Dias em que o badge fica aberto |
| `ACRESCIMO_SEM_GELO` | `100` | Acréscimo do suco sem gelo (R$ 1,00) |

## Estrutura

Tipografia **Poppins** e ícones **lucide-react**. A fonte vem do pacote
`@fontsource/poppins` (empacotada no build, sem Google Fonts) para não quebrar
o requisito de funcionar offline. Só os pesos 400/500/600/700 são carregados —
por isso o CSS não usa `font-black` (900), que seria sintetizado pelo
navegador.

```
src/
  types.ts                    tipos do domínio
  data/catalogo.ts            cardápio + parâmetros ajustáveis (só dados)
  lib/formato.ts              moeda, parsing de troco, data
  lib/regras.ts               preço, limites por tamanho, validação, busca
  lib/whatsapp.ts             montagem da mensagem e da URL wa.me
  estado/CarrinhoContext.tsx  carrinho em memória
  componentes/                cabeçalho, card, barra do carrinho, qtd, toast
  telas/                      Catalogo, Montagem, Carrinho, Checkout
```

## Pendências a validar com o cliente antes da demo

Cada item abaixo já está implementado com um valor provisório, isolado em uma
constante — ajustar depois é mudar um número, não refatorar.

1. **Quantos acompanhamentos entram na P e na G?** Demo: P = 2, G = 3
   (`LIMITE_ACOMPANHAMENTOS_P` / `_G`). Ao trocar de G para P, as seleções
   excedentes são cortadas automaticamente.
2. **Pode escolher arroz *e* macarrão?** Hoje sim — são grupos separados, cada
   um com `max: 1`. Se for um ou outro, os dois viram um único grupo.
3. **"Sem gelo +R$ 1,00" vale para todos os tamanhos de suco?** Hoje sim, o
   acréscimo é fixo em `ACRESCIMO_SEM_GELO` para 300ml, 500ml e 1L.
4. **Horário exato de funcionamento?** Demo: 10h–15h, segunda a sábado.
5. **Taxa de entrega por bairro?** Hoje é um valor único "a partir de
   R$ 3,00", com aviso no carrinho de que o atendente confirma o final.
6. **O cardápio muda todo dia?** Hoje a lista é fixa.

### Divergências entre o cardápio impresso e o cardápio online

O cardápio online (`ola.click`) tem itens que **não** estão no cardápio
impresso e por isso não foram incluídos aqui: Coca-Cola Zero 1L, Coca-Cola
Zero lata, Suco de maracujá e Suco de goiaba. Na direção contrária, Coca-Cola
2L e Guaraná 2L estão no impresso mas não no online. Vale alinhar qual das
duas listas é a válida.

## Fase 2 (não construída)

O `catalogo.ts` é isolado e sem lógica justamente para que estas evoluções não
exijam refatoração: painel administrativo para o cardápio do dia, taxa de
entrega por bairro, fotos reais dos pratos e cardápio variável por dia da
semana.
