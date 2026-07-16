// ========== 交易状态的 Reducer ==========
// 作用：把"修改 transactions"的所有逻辑集中在一处

import type { Transaction } from '../types'

// ===== 第一步：定义所有可能的 Action =====

// 添加一条交易
export type AddAction = {
  type: 'ADD'
  payload: Transaction
}

// 删除一条交易（payload 携带要删的 id）
export type DeleteAction = {
  type: 'DELETE'
  payload: { id: string }
}

// 清空所有交易
export type ClearAction = {
  type: 'CLEAR'
}

// 编辑一条交易（payload 携带完整新数据）
export type UpdateAction = {
  type: 'UPDATE'
  payload: Transaction
}

// 所有 action 的并集（dispatch 只接受这些类型之一）
export type TransactionAction = AddAction | DeleteAction | ClearAction | UpdateAction

// ===== 第二步：定义 Reducer 函数 =====
// 纯函数：(state, action) => newState
// 不修改原 state、不发请求、不操作 localStorage（这些是组件的工作）
export function transactionsReducer(
  state: Transaction[],
  action: TransactionAction
): Transaction[] {
  switch (action.type) {
    case 'ADD':
      // 新交易放最前面
      return [action.payload, ...state]

    case 'DELETE':
      // 过滤掉 id 匹配的那条
      return state.filter((t) => t.id !== action.payload.id)

    case 'CLEAR':
      return []

    case 'UPDATE':
      // 把 id 匹配的那条替换成新数据
      return state.map((t) =>
        t.id === action.payload.id ? action.payload : t
      )

    default:
      // 兜底：未识别的 action 必须返回原 state
      // 这是 reducer 函数的铁律
      return state
  }
}
