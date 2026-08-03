const formatador = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/** Recebe centavos (inteiro) e devolve "R$ 18,00". */
export function moeda(centavos: number): string {
  return formatador.format(centavos / 100)
}

/** "18,00" -> 1800. Aceita o que o usuário digitar no campo de troco. */
export function paraCentavos(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.]/g, '').replace(/\./g, '').replace(',', '.')
  if (limpo === '') return null
  const valor = Number(limpo)
  if (Number.isNaN(valor)) return null
  return Math.round(valor * 100)
}

/** "Segunda-feira, 03/08" — usado no cabeçalho como cardápio do dia. */
export function dataDeHoje(): string {
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
  }).format(new Date())
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
