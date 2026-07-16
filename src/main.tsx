import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.tsx'
import { ThemeProvider } from './contexts/ThemeContext.tsx'
import { TransactionsProvider } from './contexts/TransactionsContext.tsx'

// 引入性能监控
import { reportWebVitals } from './utils/reportWebVitals'

import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <TransactionsProvider>
          <App />
        </TransactionsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)

// 启动性能监控
reportWebVitals()