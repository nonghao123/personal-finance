// ========== 番茄钟相关类型 ==========
// 一次"专注记录"长什么样

// 一条专注记录
export interface PomodoroRecord {
  id: string               // 唯一 ID
  duration: number         // 专注时长（秒，比如 1500 = 25 分 0 秒）
  startedAt: string        // 开始时间的 ISO 字符串
  finishedAt: string       // 完成时间的 ISO 字符串
  note?: string            // 可选备注（"这 25 分钟做了啥"）
  linkedTodoId?: string    // 可选：关联的待办 ID（专注完成后自动标记为 done）
  linkedTodoTitle?: string // 可选：关联的待办标题（快照，便于历史回看）
}

