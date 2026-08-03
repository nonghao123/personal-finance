import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.tsx'
import { ThemeProvider } from './Settings/contexts/ThemeContext.tsx'
import { BudgetProvider } from './Settings/contexts/BudgetContext.tsx'
import { TransactionsProvider } from './Transaction/contexts/TransactionsContext.tsx'
import { CategoriesProvider } from './Transaction/contexts/CategoriesContext.tsx'
import { TodoProvider } from './Todo/contexts/TodoContext.tsx' 
import { PomodoroProvider } from './Pomodoro/contexts/PomodoroContext.tsx' 

// 引入性能监控
import { reportWebVitals } from './Home/utils/reportWebVitals.ts'

import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <BudgetProvider>
          <CategoriesProvider>
            <TransactionsProvider>
              <TodoProvider>                    {/* ← 新加这行 */}
                <PomodoroProvider>           {/* ← 新加 */}
                  <App />
                </PomodoroProvider>          {/* ← 新加 */}
              </TodoProvider>
            </TransactionsProvider>
          </CategoriesProvider>
        </BudgetProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)

// 启动性能监控
reportWebVitals()