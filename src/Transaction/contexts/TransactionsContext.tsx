// ========== 交易数据 Context ==========
//记账的数据层，存数据提供操作自动保存
// 把 useReducer 包装成 Context，所有页面都能直接拿到

import { createContext, useContext, useEffect, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { Transaction } from '../types'
import { transactionsReducer } from '../reducers/transactions'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../Home/utils/storage'



// Context 的"形状"
interface TransactionsContextValue {
  transactions: Transaction[]
  addTransaction: (tx: Transaction) => void
  deleteTransaction: (id: string) => void
  updateTransaction: (tx: Transaction) => void
  clearAllTransactions: () => void
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null)

const fallbackTransactions: Transaction[] = [
  { id: 'init-1', kind: 'expense', amount: 45.5,  category: 'food',      note: '午餐 - 麦当劳', date: '2026-07-15T12:30:00.000Z' },
  { id: 'init-2', kind: 'income',  amount: 8000,  category: 'salary',    note: '7月工资',     date: '2026-07-10T09:00:00.000Z' },
  { id: 'init-3', kind: 'expense', amount: 28,    category: 'transport', note: '地铁充值',    date: '2026-07-12T18:45:00.000Z' },
]

// Provider 组件
export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, dispatch] = useReducer(
    transactionsReducer,
    fallbackTransactions,
    (initial) => loadFromStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, initial)
  )

  // 自动保存
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions)
  }, [transactions])



  
  // 包装 dispatch，给外部更友好的 API
  const value: TransactionsContextValue = {
    transactions,
    addTransaction: (tx) => dispatch({ type: 'ADD', payload: tx }),
    deleteTransaction: (id) => dispatch({ type: 'DELETE', payload: { id } }),
    updateTransaction: (tx) => dispatch({ type: 'UPDATE', payload: tx }),
    clearAllTransactions: () => dispatch({ type: 'CLEAR' }),
  }

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  )
}

// 自定义 Hook
export function useTransactions() {
  const ctx = useContext(TransactionsContext)
  if (!ctx) {
    throw new Error('useTransactions 必须在 TransactionsProvider 内部使用')
  }
  return ctx
}