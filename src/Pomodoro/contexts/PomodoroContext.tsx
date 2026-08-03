// ========== 番茄钟数据 Context ==========
// 只管"历史记录"，计时逻辑在页面里（因为定时器不能持久化）

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'

import type { PomodoroRecord } from '../types/pomodoro'
import { pomodorosReducer } from '../reducers/pomodoros'
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../Home/utils/storage'

interface PomodoroContextValue {
  records: PomodoroRecord[]              // 所有历史记录
  addRecord: (record: PomodoroRecord) => void  // 加一条
  clearRecords: () => void              // 清空
}

const PomodoroContext = createContext<PomodoroContextValue | null>(null)

// 一次性迁移：把老数据里"分钟"为单位的 duration 改成"秒"
// 用 flag 标记，避免每次启动都重复迁移
const MIGRATED_FLAG = 'app:pomodoros:migrated-duration-to-seconds'

function loadAndMigrateRecords(fallback: PomodoroRecord[]): PomodoroRecord[] {
  const records = loadFromStorage<PomodoroRecord[]>(STORAGE_KEYS.POMODOROS, fallback)
  if (records.length === 0) return records

  // 已迁移过：直接返回
  try {
    if (localStorage.getItem(MIGRATED_FLAG) === '1') return records
  } catch { /* localStorage 不可用时忽略 */ }

  // 老数据：duration 单位是分钟；新数据：单位是秒
  // 启发式：老记录里只要有任何一条的 duration < 60，就当全是分钟，乘 60
  // （新数据里小于 60 秒的记录很罕见，且 0 乘 60 还是 0，< 60 的 1 秒也几乎不会出现）
  const looksLikeMinutes = records.some((r) => r.duration > 0 && r.duration < 60)
  if (!looksLikeMinutes) {
    try { localStorage.setItem(MIGRATED_FLAG, '1') } catch { /* ignore */ }
    return records
  }

  const migrated = records.map((r) => ({ ...r, duration: r.duration * 60 }))
  saveToStorage(STORAGE_KEYS.POMODOROS, migrated)
  try { localStorage.setItem(MIGRATED_FLAG, '1') } catch { /* ignore */ }
  return migrated
}











export function PomodoroProvider({ children }: { children: ReactNode }) {
  const [records, dispatch] = useReducer(
    pomodorosReducer,
    [],  // 默认空数组（不需要 fallback 数据）
    loadAndMigrateRecords,
  )

  // 自动保存到 localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.POMODOROS, records)
  }, [records])

  // 用 useCallback 稳定函数引用，避免 Pomodoro 页面 useEffect 反复重启
  const addRecord = useCallback(
    (record: PomodoroRecord) => dispatch({ type: 'ADD_RECORD', payload: record }),
    []
  )
  const clearRecords = useCallback(
    () => dispatch({ type: 'CLEAR_RECORDS' }),
    []
  )

  // 用 useMemo 稳定 value 对象，records 变化时 value 才变（这才合理）
  const value = useMemo<PomodoroContextValue>(
    () => ({ records, addRecord, clearRecords }),
    [records, addRecord, clearRecords]
  )

  return (
    <PomodoroContext.Provider value={value}>
      {children}
    </PomodoroContext.Provider>
  )
}

export function usePomodoro() {
  const ctx = useContext(PomodoroContext)
  if (!ctx) {
    throw new Error('usePomodoro 必须在 PomodoroProvider 内部使用')
  }
  return ctx
}
