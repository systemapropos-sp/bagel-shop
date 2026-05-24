import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { TRPCProvider } from '@/providers/trpc'
import { MockProvider } from '@/hooks/useMock'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <TRPCProvider>
      <MockProvider>
        <App />
      </MockProvider>
    </TRPCProvider>
  </BrowserRouter>,
)
