// ========== 交易相关工具函数 ==========
// 这里的函数都是"纯函数"：输入什么就输出什么，不依赖外部状态

import { nanoid } from 'nanoid' // 快速生成一串独一无二、简短的随机字符串 ID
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
  date?: string // 可选，默认今天
}): Transaction {
  return {
    id: nanoid(), // 自动生成唯一 ID
    kind: params.kind,
    amount: Math.round(params.amount * 100) / 100, // 保留 2 位小数
    category: params.category,
    note: params.note.trim() || '一笔交易', // 空备注给默认值
    date: params.date || new Date().toISOString().slice(0, 19), // 默认"现在"，精确到秒
    //                                                  ↑ 19 字符 = "YYYY-MM-DDTHH:MM:SS"
  }
}



/**
 * 计算总收入
 */
export function getTotalIncome(transactions: Transaction[]): number {
  let sum = 0
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].kind === 'income') {
      sum = sum + transactions[i].amount
    }
  }
  return sum
}



/**
 * 计算总支出
 */
export function getTotalExpense(transactions: Transaction[]): number {
  let sum = 0
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].kind === 'expense') {
      sum = sum + transactions[i].amount
    }
  }
  return sum
}

/**
 * 计算结余（收入 - 支出）
 */
export function getBalance(transactions: Transaction[]): number {
  return getTotalIncome(transactions) - getTotalExpense(transactions)
}

// ============================================================
// ========== 手动实现的数组操作（不依赖内置方法） ==========
// 约定：
//   1) 所有函数都不修改原数组（不可变），返回一个新数组
//   2) 不调用 .filter / .map / .reduce / .slice / .splice / .push / .pop
//      .shift / .unshift / .concat / .find / .findIndex / .indexOf
//      .includes / .reverse / .sort / .every / .some / .flat / .flatMap
//   3) 仅用 for 循环 + 索引赋值，下标越界 / 找不到 id 等情况都不会报错
// ============================================================

/**
 * ① 添加一条数据到列表末尾
 * - 空列表也能正常添加
 * - 不会修改原数组，因为用的是Redux风格
 * 状态保存在Context里面，要改State，必须返回一个新的State，不能直接改旧的State
 */
export function addTransaction(list: Transaction[], item: Transaction): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    result[i] = list[i]
  }
  result[list.length] = item
  return result
}




/**
 * ② 按 id 删除某一条数据
 * - 找不到 id 时返回原列表的副本（不报错）
 */
export function deleteById(list: Transaction[], id: string): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    if (list[i].id !== id) {
      result[result.length] = list[i]
    }
  }
  return result
}




/**
 * ③ 在指定 id 后面插入若干条新数据
 * - 找不到目标 id 时，把新数据追加到末尾（不报错）
 * - 目标 id 出现多次时，仅在第一次出现的位置后面插入
 * - 新数据数组为空时，返回原列表的副本
 */
export function insertAfterId(
  list: Transaction[],
  afterId: string,
  items: Transaction[]
): Transaction[] {
  const result: Transaction[] = []
  let inserted = false // 是否已经插入过，避免多次插入

  for (let i = 0; i < list.length; i++) {
    result[result.length] = list[i]
    if (!inserted && list[i].id === afterId) {
      for (let j = 0; j < items.length; j++) {
        result[result.length] = items[j]
      }
      inserted = true
    }
  }


  
  // 兜底：目标 id 不存在 / 列表为空，把新数据全部追加到末尾
  if (!inserted) {
    for (let j = 0; j < items.length; j++) {
      result[result.length] = items[j]
    }
  }
  return result
}





/**
 * ④ 按 amount 从大到小重新排列数组
 * - 冒泡排序手写实现
 * - 金额相同时保持原顺序（稳定排序）
 * - 空数组 / 单元素数组也能正常返回副本
 */
export function sortByAmountDesc(list: Transaction[]): Transaction[] {
  // 先把原数组拷贝一份（手写拷贝，不使用 .slice / 展开运算符）
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    result[i] = list[i]
  }

  // 冒泡排序：大的往上冒
  const n = result.length
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      const left = result[j]
      const right = result[j + 1]
      if (left.amount < right.amount) {
        result[j] = right
        result[j + 1] = left
      }
    }
  }
  return result
}






/**
 * ⑤ 截取下标范围 [start, end) 的数组内容
 * - start 默认为 0
 * - end 默认为 list.length
 * - start < 0 自动夹到 0；end > list.length 自动夹到 list.length
 * - start >= end 返回空数组
 * - start 越界返回空数组
 */
export function sliceRange(list: Transaction[], start: number, end: number): Transaction[] {
  // 边界夹紧（clamp）
  const s = start < 0 ? 0 : start
  const e = end > list.length ? list.length : end

  // 起点超出范围 / 起点 >= 终点：返回空数组
  if (s >= list.length || s >= e) {
    return []
  }

  const result: Transaction[] = []
  for (let i = s; i < e; i++) {
    result[result.length] = list[i]
  }
  return result
}






/**
 * ⑥ 删除下标为 index 的那条数据
 * - index 越界（负数或 >= list.length）时不报错，返回原列表副本
 * - 空列表直接返回空
 */
export function deleteAtIndex(list: Transaction[], index: number): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    if (i !== index) {
      result[result.length] = list[i]
    }
  }
  return result
}






/**
 * ⑦ 修改下标为 index 的那条数据的 category
 * - index 越界时不报错，返回原列表副本
 * - 不会修改原数组里的对象（浅拷贝出新对象再替换字段）
 */
export function updateCategoryAtIndex(
  list: Transaction[],
  index: number,
  newCategory: TransactionCategory
): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    if (i === index) {
      // 手写"对象复制 + 改一个字段"，只改 category，其余字段照抄
      const old = list[i]
      const updated: Transaction = {
        id: old.id,
        kind: old.kind,
        amount: old.amount,
        category: newCategory,
        note: old.note,
        date: old.date,
      }
      result[result.length] = updated
    } else {
      result[result.length] = list[i]
    }
  }
  return result
}






/**
 * ⑧ 反转数组
 * - 空数组 / 单元素都能正常返回
 */
export function reverseList(list: Transaction[]): Transaction[] {
  const result: Transaction[] = []
  for (let i = list.length - 1; i >= 0; i--) {
    result[result.length] = list[i]
  }
  return result
}






/**
 * ⑨ 清空数组
 * - 返回一个全新的空数组，不修改原数组
 * - 仍然接收原列表参数，保持 API 形状一致（"清空哪个列表"语义清晰）
 */
export function clearList(list: Transaction[]): Transaction[] {
  // 用 void 表达式"消化"掉形参，避免 no-unused-vars 报错，
  // 同时又不会让运行时分心去维护这个不会用到的引用。
  void list
  return []
}





/**
 * ⑩ 过滤出 amount 大于阈值的交易
 * - 阈值可以是小数
 * - 没有符合条件的返回空数组（不是 undefined）
 */
export function filterByAmountGreaterThan(
  list: Transaction[],
  threshold: number
): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    if (list[i].amount > threshold) {
      result[result.length] = list[i]
    }
  }
  return result
}







/**
 * ⑪ 筛选 date 为指定日期的交易
 * - 入参 dateStr 只要匹配 ISO 字符串的前 10 位即可（例如 "2026-07-10"）
 *   即便完整字段是 "2026-07-10T09:00:00.000Z" 也能匹配上
 */
export function filterByDate(list: Transaction[], dateStr: string): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    // 只取日期部分（YYYY-MM-DD），避免受到时分秒影响
    const itemDate = list[i].date.slice(0, 10)
    if (itemDate === dateStr) {
      result[result.length] = list[i]
    }
  }
  return result
}







// ============================================================
// ========== 供 reducer / 调用方复用的辅助方法 ==========
// （同样是手写实现，方便把项目里所有 .filter / .map / .find / .push 等替换掉）
// ============================================================

/**
 * ⑫ 在列表开头插入一条数据（追加到最前面）
 * - 替代 `return [item, ...list]` 这种 spread 写法
 * - 空列表也能正常返回 [item]
 */
export function prependTransaction(list: Transaction[], item: Transaction): Transaction[] {
  const result: Transaction[] = []
  result[0] = item
  for (let i = 0; i < list.length; i++) {
    result[i + 1] = list[i]
  }
  return result
}






/**
 * ⑬ 按 id 查找单条数据
 * - 找不到时返回 undefined（不是 null，便于 `if (!tx)`）
 */
export function findById(list: Transaction[], id: string): Transaction | undefined {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i]
    }
  }
  return undefined
}





/**
 * ⑭ 按 id 把某一条数据整体替换成新对象
 * - 找不到 id 时返回原列表副本（不报错）
 * - 不会修改原数组里的对象
 */
export function updateById(list: Transaction[], next: Transaction): Transaction[] {
  const result: Transaction[] = []
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === next.id) {
      result[result.length] = next
    } else {
      result[result.length] = list[i]
    }
  }
  return result
}





/**
 * ⑮ 通用过滤：通过回调决定哪些元素保留
 * - 等价于 `Array.prototype.filter`，但完全用 for 循环手写
 * - 回调签名 (item, index) => boolean，返回 true 表示保留
 */
export function filterWhere<T>(
  list: T[],
  keep: (item: T, index: number) => boolean
): T[] {
  const result: T[] = []
  for (let i = 0; i < list.length; i++) {
    if (keep(list[i], i)) {
      result[result.length] = list[i]
    }
  }
  return result
}




/**
 * ⑯ 通用映射：通过回调把每个元素转成新形状
 * - 等价于 `Array.prototype.map`，但完全用 for 循环手写
 * - 回调签名 (item, index) => 新元素
 */
export function mapEach<T, R>(
  list: T[],
  transform: (item: T, index: number) => R
): R[] {
  const result: R[] = []
  for (let i = 0; i < list.length; i++) {
    result[result.length] = transform(list[i], i)
  }
  return result
}





/**
 * ⑰ 通用累加：通过回调把列表归约为单个值
 * - 等价于 `Array.prototype.reduce`，但完全用 for 循环手写
 * - 注意：不传初始值也能跑（用列表第一个元素作为初值）
 */
export function reduceEach<T, R>(
  list: T[],
  combine: (acc: R, item: T, index: number) => R,
  initial: R
): R {
  let acc = initial
  for (let i = 0; i < list.length; i++) {
    acc = combine(acc, list[i], i)
  }
  return acc
}
