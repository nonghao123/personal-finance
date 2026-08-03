//排序工具函数
import type { Transaction } from '../types'

/**
 * 排序方式
 * - 'date-desc'  最新优先（默认）
 * - 'date-asc'   最旧优先
 * - 'amount-desc' 金额从高到低
 * - 'amount-asc'  金额从低到高
 */
export type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'


/**
 * 默认排序：最新优先
 */
export const defaultSort: SortOption = 'date-desc'



/**
 * 排序选项的中文标签
 */
export const sortLabels: Record<SortOption, string> = {
  'date-desc': '📅 最新优先',
  'date-asc': '📅 最旧优先',
  'amount-desc': '💰 金额从高到低',
  'amount-asc': '💰 金额从低到高',
}


/**
 * 对交易列表排序（不修改原数组）
 * @param transactions 要排序的列表
 * @param option 排序方式
 * @returns 排序后的新数组
 */
export function sortTransactions(
  transactions: Transaction[],
  option: SortOption
): Transaction[] {
  // 1. 用 [...transactions] 创建副本（不修改原数组）
  const copy = [...transactions]

  // 2. 根据 option 用不同的比较函数
  switch (option) {
    case 'date-desc':
      // 日期降序：b - a（让 b 排前面）
      return copy.sort((a, b) => b.date.localeCompare(a.date))

    case 'date-asc':
      // 日期升序：a - b
      return copy.sort((a, b) => a.date.localeCompare(b.date))

    case 'amount-desc':
      // 金额降序
      return copy.sort((a, b) => b.amount - a.amount)

    case 'amount-asc':
      // 金额升序
      return copy.sort((a, b) => a.amount - b.amount)

    default:
      return copy
  }
}