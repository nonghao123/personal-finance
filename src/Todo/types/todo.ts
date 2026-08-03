//Todo相关类型定义，定义待办事项在代码里面长什么样子

//优先级
export type TodoPriority = 'low'|'medium'|'high'

//状态（3 个状态：todo 待办、doing 进行中、done 完成）
export type TodoStatus = 'todo' | 'doing' | 'done'

//一条Todo的完整结构
export interface Todo{
  id: string                    // 唯一 ID
  title: string                 // 标题（如"买菜"）
  priority: TodoPriority        // 优先级（用上面定义的类型）
  status: TodoStatus            // 状态（用上面定义的类型）
  dueDate?: string              // 截止日期（可选，没截止就不填）
  createdAt: string             // 创建时间
}
