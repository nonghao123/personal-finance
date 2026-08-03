// ========== 数据导入 / 导出工具 ==========
// 集中处理"备份 / 还原"功能
// 用户可以一键导出所有数据为 JSON，需要时再导入回来

import { loadFromStorage, saveToStorage, STORAGE_KEYS } from './storage'

// 导出文件的版本号（以后格式变更时用来判断如何兼容老备份）
const EXPORT_VERSION = 1

// 一份完整备份的结构（duck typing，避免跨模块 type-only import）
export interface BackupPayload {
  version: number
  exportedAt: string
  transactions: unknown[]
  todos: unknown[]
  pomodoros: unknown[]
  budget: number
}

// 把当前所有数据收集起来
function collectAll(): BackupPayload {
  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    transactions: loadFromStorage<unknown[]>(STORAGE_KEYS.TRANSACTIONS, []),
    todos: loadFromStorage<unknown[]>(STORAGE_KEYS.TODOS, []),
    pomodoros: loadFromStorage<unknown[]>(STORAGE_KEYS.POMODOROS, []),
    budget: loadFromStorage<number>(STORAGE_KEYS.BUDGET, 5000),
  }
}

// ===== 导出 =====
// 触发浏览器下载一份 JSON 文件
export function exportAllData(): void {
  const data = collectAll()
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)  // 2026-08-03
  a.href = url
  a.download = `lifehub-backup-${stamp}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ===== 导入 =====
// 从 JSON 文件恢复数据。会先校验基本结构，再覆盖本地存储。
// 返回恢复的统计信息，调用方决定是否刷新页面让 Context 重新读取。
export interface ImportSummary {
  transactions: number
  todos: number
  pomodoros: number
  budget: number
}

export function importAllData(jsonText: string): ImportSummary {
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonText)
  } catch {
    throw new Error('文件不是合法的 JSON')
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('备份文件格式错误')
  }

  const obj = parsed as Partial<BackupPayload>

  // 校验：必须有 transactions/todos/pomodoros 三个数组字段
  if (
    !Array.isArray(obj.transactions) ||
    !Array.isArray(obj.todos) ||
    !Array.isArray(obj.pomodoros)
  ) {
    throw new Error('备份文件缺少必要的数据字段')
  }

  // 逐个写入 localStorage（之后调用方刷新页面，Context 会重读）
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, obj.transactions)
  saveToStorage(STORAGE_KEYS.TODOS, obj.todos)
  saveToStorage(STORAGE_KEYS.POMODOROS, obj.pomodoros)
  saveToStorage(STORAGE_KEYS.BUDGET, typeof obj.budget === 'number' ? obj.budget : 5000)

  return {
    transactions: obj.transactions.length,
    todos: obj.todos.length,
    pomodoros: obj.pomodoros.length,
    budget: typeof obj.budget === 'number' ? obj.budget : 5000,
  }
}