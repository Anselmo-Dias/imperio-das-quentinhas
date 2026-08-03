import { useEffect } from 'react'

type Props = {
  mensagem: string
  aoFechar: () => void
}

export function Toast({ mensagem, aoFechar }: Props) {
  useEffect(() => {
    const id = setTimeout(aoFechar, 2600)
    return () => clearTimeout(id)
  }, [mensagem, aoFechar])

  return (
    <div
      role="status"
      aria-live="polite"
      className="animar-toast fixed bottom-28 left-1/2 z-50 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl bg-carvao px-5 py-4 text-center text-base font-bold text-white shadow-xl"
    >
      {mensagem}
    </div>
  )
}
