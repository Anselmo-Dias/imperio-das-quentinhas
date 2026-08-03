import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Poppins empacotada no projeto (nada de Google Fonts) para o catálogo
// continuar funcionando offline depois do primeiro carregamento.
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
