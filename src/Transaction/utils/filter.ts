// ========== 交易筛选工具 ==========
// 把"筛选条件"应用到交易列表上
//
// 注意：本文件不再调用 .filter，改用 utils/transaction.ts
// 里手写的 filterWhere / filterByAmountGreaterThan / filterByDate

import type { Transaction, TransactionCategory, TransactionKind } from '../types'
import {
  filterWhere,
  filterByAmountGreaterThan,
  filterByDate,
} from './transaction'

/**
 * 筛选条件：5 个维度
 */
export interface FilterOptions {
  // 搜索关键词（按备注搜索）
  keyword: string
  // 类别（'all' = 全部）
  category: TransactionCategory | 'all'
  // 类型（'all' / 'expense' / 'income'）
  kind: 'all' | TransactionKind
  // 金额阈值：只保留 amount >= minAmount 的记录（0 = 不过滤）
  minAmount: number
  // 精确日期：只保留 date 前 10 位等于 specificDate 的记录（'' = 不过滤）
  specificDate: string
}

/**
 * 默认筛选条件：显示全部
 */
export const defaultFilter: FilterOptions = {
  keyword: '',
  category: 'all',
  kind: 'all',
  minAmount: 0,        // 0 表示"金额阈值不启用"
  specificDate: '',    // 空串表示"按日期过滤不启用"
}

/**
 * 应用筛选条件，返回过滤后的交易列表
 * @param transactions 原始交易列表
 * @param filter 筛选条件
 * @returns 过滤后的交易列表
 */
export function filterTransactions(
  transactions: Transaction[],
  filter: FilterOptions
): Transaction[] {
  // 把 keyword 转成一次小写（手写循环外层算一次，避免每条重复计算）
  const keywordLower = filter.keyword.trim().toLowerCase()

  // 第一步：关键词 + 类别 + 类型 三个条件合并过滤
  const afterBasic = filterWhere(transactions, (t) => {
    // 条件 1：搜索关键词（按备注模糊匹配）
    // - 如果关键词为空，跳过这条检查
    // - 如果关键词不为空，必须包含在备注里（不区分大小写）
    if (keywordLower !== '') {
      // 注意：toLowerCase() 让搜索不区分大小写
      // 注意：includes() 检查字符串是否包含子串
      if (!t.note.toLowerCase().includes(keywordLower)) {
        return false // 不匹配，排除
      }
    }

    // 条件 2：类别筛选
    if (filter.category !== 'all' && t.category !== filter.category) {
      return false // 不匹配，排除
    }

    // 条件 3：类型筛选（支出/收入）
    if (filter.kind !== 'all' && t.kind !== filter.kind) {
      return false // 不匹配，排除
    }

    return true // 3 个条件都通过，保留
  })




  // 第二步：金额阈值（minAmount > 0 时启用）
  const afterAmount = filter.minAmount > 0
    ? filterByAmountGreaterThan(afterBasic, filter.minAmount - 1)
    // ↑ 注意：filterByAmountGreaterThan 用的是 "> threshold"，
    //   而我们要的是 ">= minAmount"，所以传 minAmount - 1
    //   例：minAmount = 200 → threshold = 199 → 保留 amount > 199 的，即 >= 200
    : afterBasic



    
  // 第三步：精确日期（specificDate 非空时启用）
  const afterDate = filter.specificDate !== ''
    ? filterByDate(afterAmount, filter.specificDate)
    : afterAmount

  return afterDate
}
