// ========== 预算 Context ==========
// 集中管理"每月预算"功能
// 让首页、记账页、设置页都能订阅同一个 budget 值

import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../Home/utils/storage'

const DEFAULT_BUDGET = 5000

// Context 形状
interface BudgetContextValue {
  budget: number
  setBudget: (value: number) => void
}

const BudgetContext = createContext<BudgetContextValue>({
  budget: DEFAULT_BUDGET,
  setBudget: () => {},
})

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [budget, setBudgetState] = useState<number>(
    () => loadFromStorage<number>(STORAGE_KEYS.BUDGET, DEFAULT_BUDGET)
  )

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BUDGET, budget)
  }, [budget])

  const setBudget = (value: number) => {
    setBudgetState(value)
  }

  return (
    <BudgetContext.Provider value={{ budget, setBudget }}>
      {children}
    </BudgetContext.Provider>
  )
}

export function useBudget(): BudgetContextValue {
  return useContext(BudgetContext)
}