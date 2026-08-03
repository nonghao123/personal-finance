//Reducer 就是一个**"根据动作改数据"的纯函数**
// ========== Todo 状态的 Reducer ==========
// 跟 transactionsReducer 一样的套路：定义所有"动作" + 处理函数

import type { Todo } from '../types/todo'






// ===== 第一步：定义所有可能的 Action =====
// 添加一条 todo
export type AddAction = {
  type: 'ADD'
  payload: Todo
}

// 删除一条 todo（payload 携带要删的 id）
export type DeleteAction = {
  type: 'DELETE'
  payload: { id: string }
}

// 编辑一条 todo（payload 携带完整新数据）
export type UpdateAction = {
  type: 'UPDATE'
  payload: Todo
}

// 快速修改状态（比如一键"完成"）
// payload 携带 id 和新状态
export type UpdateStatusAction = {
  type: 'UPDATE_STATUS'
  payload: { id: string; status: Todo['status'] }
}

// 清空所有 todo
export type ClearAction = {
  type: 'CLEAR'
}

// 切换完成状态（复选框用）
export type ToggleAction = {
  type: 'TOGGLE'
  payload: { id: string }
}

// 所有 action 的并集
export type TodoAction =
  | AddAction
  | DeleteAction
  | UpdateAction
  | UpdateStatusAction
  | ToggleAction        // ← 新增
  | ClearAction









  


  // ===== 第二步：定义 Reducer 函数 =====
// 纯函数：(state, action) => newState
// 不修改原 state、不发请求、不操作 localStorage（这些是组件的工作）
export function todosReducer(
  state: Todo[],
  action: TodoAction
): Todo[] {
  switch (action.type) {
    case 'ADD':
      // 新 todo 放最前面
      return [action.payload, ...state]

    case 'DELETE':
      // 过滤掉 id 匹配的那条
      return state.filter((t) => t.id !== action.payload.id)

    case 'UPDATE':
      // 把 id 匹配的那条替换成新数据
      return state.map((t) =>
        t.id === action.payload.id ? action.payload : t
      )

    case 'UPDATE_STATUS':
      // 只改状态，其他字段保持不变
      return state.map((t) =>
        t.id === action.payload.id
          ? { ...t, status: action.payload.status }
          : t
      )

      case 'TOGGLE':
      return state.map((t) =>
        t.id === action.payload.id
          ? { ...t, status: t.status === 'done' ? 'todo' : 'done' }
          : t
        )


    case 'CLEAR':
      return []

    default:
      // 兜底：未识别的 action 必须返回原 state
      return state
  }
}

