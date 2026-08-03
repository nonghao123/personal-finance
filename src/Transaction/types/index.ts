// ========== 交易记录类型 ==========
// 定义数据形状的地方。它告诉代码：
//"一个 Todo 长这样：一个标题、一个状态、一个优先级..."

// "type" 在 TS 里是保留字，所以用 kind（种类）
export type TransactionKind = 'expense' | 'income'




// 交易类别
export type TransactionCategory =
  | 'food'          // 餐饮
  | 'transport'     // 交通
  | 'shopping'      // 购物
  | 'entertainment' // 娱乐
  | 'salary'        // 工资
  | 'other'         // 其他




// 一笔交易的完整结，TypeScript 的 interface 就是规定"这一行数据有哪些列"
export interface Transaction {
  id: string                    // 唯一 ID（用 nanoid 生成）
  kind: TransactionKind         // 'expense' 支出 / 'income' 收入
  amount: number                // 金额（单位：元，保留 2 位小数）
  category: TransactionCategory // 类别
  note: string                  // 备注
  date: string                  // 交易日期（ISO 字符串，例如 "2026-07-15"）
}
