// ========== 交易相关工具函数 ==========
// 这里的函数都是"纯函数"：输入什么就输出什么，不依赖外部状态

import { nanoid } from 'nanoid'//快速生成一串独一无二、简短的随机字符串 ID
import type { Transaction, TransactionCategory, TransactionKind } from '../types'

/**
 * 构造一条新的交易记录
 * @param params 表单提交的参数
 * @returns 完整的 Transaction 对象
 */

export function createTransaction(params: {
  kind: TransactionKind
  amount: number
  category: TransactionCategory
  note: string
  date?: string  // 可选，默认今天
}): Transaction {
  return {
    id: nanoid(),                                            // 自动生成唯一 ID
    kind: params.kind,
    amount: Math.round(params.amount * 100) / 100,           // 保留 2 位小数
    category: params.category,
    note: params.note.trim() || '一笔交易',                    // 空备注给默认值
    date: params.date || new Date().toISOString().slice(0, 10), // 默认今天
  }
}

/**
 * 计算总收入，filter 过滤、reduce 累加
 */
export function getTotalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.kind === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
}

/**
 * 计算总支出
 */
export function getTotalExpense(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.kind === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
}

/**
 * 计算结余（收入 - 支出）
 */
export function getBalance(transactions: Transaction[]): number {
  return getTotalIncome(transactions) - getTotalExpense(transactions)
}