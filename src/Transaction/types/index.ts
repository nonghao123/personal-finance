// ========== 交易记录类型 ==========
// 定义数据形状的地方。它告诉代码：
//"一个 Todo 长这样：一个标题、一个状态、一个优先级..."

// "type" 在 TS 里是保留字，所以用 kind（种类）
export type TransactionKind = 'expense' | 'income'




// 交易类别
// 注意：从字面量联合放宽为 string，保留历史 6 个值作为系统默认。
// 用户可以在"分类管理"里新增任意字符串分类。
export type TransactionCategory = string

// 系统内置分类的 id（用于在 UI 上识别默认分类，便于做"不可删除"等限制）
export const SYSTEM_CATEGORIES = [
  'food',
  'transport',
  'shopping',
  'entertainment',
  'salary',
  'other',
] as const

export type SystemCategoryId = typeof SYSTEM_CATEGORIES[number]




// 一笔交易的完整结，TypeScript 的 interface 就是规定"这一行数据有哪些列"
export interface Transaction {
  id: string                    // 唯一 ID（用 nanoid 生成）
  kind: TransactionKind         // 'expense' 支出 / 'income' 收入
  amount: number                // 金额（单位：元，保留 2 位小数）
  category: TransactionCategory // 类别
  note: string                  // 备注
  date: string                  // 交易日期（ISO 字符串，例如 "2026-07-15"）
}

// 单个分类的"配置项"，包含图标、颜色、属于支出还是收入
export interface CategoryConfig {
  id: string                    // 分类 id（同 TransactionCategory）
  label: string                 // 显示名（"餐饮"、"交通"……）
  icon: string                  // emoji 图标
  bg: string                    // 卡片背景色
  color: string                 // 文字 / 数字颜色
  kind: TransactionKind         // 'expense' 支出分类 / 'income' 收入分类
  isSystem: boolean             // 是否系统默认（系统默认不可删除）
}