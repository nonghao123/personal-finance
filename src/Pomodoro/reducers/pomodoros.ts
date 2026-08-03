// ========== 番茄钟历史的 Reducer ==========
// 只做 2 件事：添加记录、清空所有

import type { PomodoroRecord } from '../types/pomodoro'

// ===== 第一步：定义 Action =====

// 添加一条专注记录
export type AddRecordAction = {
  type: 'ADD_RECORD'
  payload: PomodoroRecord
}

// 清空所有记录
export type ClearRecordsAction = {
  type: 'CLEAR_RECORDS'
}

// 所有 action 的并集
export type PomodoroAction = AddRecordAction | ClearRecordsAction

// ===== 第二步：Reducer 函数 =====

export function pomodorosReducer(
  state: PomodoroRecord[],
  action: PomodoroAction
): PomodoroRecord[] {
  switch (action.type) {
    case 'ADD_RECORD':
      // 新的放最前面（最近完成的在最上面）
      return [action.payload, ...state]

    case 'CLEAR_RECORDS':
      return []

    default:
      return state
  }
}
