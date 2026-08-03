// ========== 图表数据处理 ==========
// 把交易数据转成图表需要的格式
//
// 注意：本文件不再使用 Array.prototype 的内置方法
// 改用 utils/transaction.ts 中手写的 filterWhere / mapEach，
// 以及在必要的地方直接写 for 循环

import dayjs from 'dayjs'
import type { Transaction } from '../types'
import { filterWhere, mapEach } from './transaction'

/**
 * 按类别统计支出金额（用于饼图）
 * @returns 类似 [{ name: '餐饮', value: 500 }, ...]
 */
export function getExpenseByCategory(transactions: Transaction[]) {
  // 1. 只统计支出（手写 filterWhere 替代 .filter(...)）
  const expenses = filterWhere(transactions, (t) => t.kind === 'expense')

  // 2. 类别中文映射
  const categoryMap: Record<string, string> = {
    food: '餐饮',
    transport: '交通',
    shopping: '购物',
    entertainment: '娱乐',
    other: '其他',
  }




  
  // 3. 按类别聚合（手写 for 循环，替代 .forEach(...)）
  const result: Record<string, number> = {}
  for (let i = 0; i < expenses.length; i++) {
    const t = expenses[i]
    const key = categoryMap[t.category] || '其他'
    const prev = result[key]
    result[key] = prev === undefined ? t.amount : prev + t.amount
  }

  // 4. 转成 recharts 要的格式（手写 mapEach 替代 Object.entries(...).map(...)）
  const entries: [string, number][] = []
  for (const key in result) {
    entries[entries.length] = [key, result[key]]
  }
  return mapEach(entries, ([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100, // 保留 2 位小数
  }))
}

/**
 * 最近 6 个月支出趋势（用于折线图）
 * @returns 类似 [{ month: '2026-02', amount: 800 }, ...]
 */
export function getMonthlyExpenseTrend(transactions: Transaction[]) {
  // 1. 生成最近 6 个月的月份数组（包括当月）
  //    手写 push 替代 months.push(...)
  const months: string[] = []
  for (let i = 5; i >= 0; i--) {
    months[months.length] = dayjs().subtract(i, 'month').format('YYYY-MM')
  }

  // 2. 初始化每个月为 0（手写 for 替代 months.forEach(...)）
  const result: Record<string, number> = {}
  for (let i = 0; i < months.length; i++) {
    result[months[i]] = 0
  }

  // 3. 遍历交易，累加支出
  //    把"过滤 + 累加"合并为一个手写循环，避免两次遍历
  for (let i = 0; i < transactions.length; i++) {
    const t = transactions[i]
    if (t.kind !== 'expense') continue
    const month = dayjs(t.date).format('YYYY-MM')
    if (result[month] !== undefined) {
      result[month] = result[month] + t.amount
    }
  }

  // 4. 转成 recharts 格式（手写 mapEach 替代 months.map(...)）
  return mapEach(months, (m) => ({
    month: m,
    amount: Math.round(result[m] * 100) / 100,
  }))
}
