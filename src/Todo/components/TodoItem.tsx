// ========== 一行 Todo ==========
// 展示一条 todo：复选框 + 标题 + 优先级 + 截止日期 + 删除按钮

// 引入类型
import type { Todo } from '../types/todo'

// 引入图标（lucide-react）
import { Trash2, Calendar } from 'lucide-react'
// ↑ Trash2 = 垃圾桶图标
// ↑ Calendar = 日历图标

// 引入 dayjs 处理日期（你已经装过了）
import dayjs from 'dayjs'


// 这个组件需要接收什么
interface TodoItemProps {
  todo: Todo                                  // 一条 todo 数据
  onToggle: (id: string) => void              // 点击复选框（切换完成/未完成）
  onDelete: (id: string) => void              // 点击删除
  onChangeStatus: (id: string, status: Todo['status']) => void  // 改状态
}



// 优先级对应的颜色
const priorityColor: Record<Todo['priority'], string> = {
  high: '#ef4444',     // 红
  medium: '#f59e0b',   // 黄
  low: '#10b981',      // 绿
}

// 状态对应的中文
const statusText: Record<Todo['status'], string> = {
  todo: '待办',
  doing: '进行中',
  done: '已完成',
}

function TodoItem({ todo, onToggle, onDelete, onChangeStatus }: TodoItemProps) {
  // 是否过期
  const isOverdue =
    todo.dueDate &&
    todo.status !== 'done' &&
    dayjs(todo.dueDate).isBefore(dayjs(), 'day')

return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px',
        backgroundColor: 'var(--card-bg)',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        opacity: todo.status === 'done' ? 0.6 : 1,
      }}
    >
      {/* 1. 复选框 */}
      <input
        type="checkbox"
        checked={todo.status === 'done'}
        onChange={() => onToggle(todo.id)}
        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
      />

      {/* 2. 标题 */}
      <span
        style={{
          flex: 1,
          color: 'var(--text-primary)',
          textDecoration: todo.status === 'done' ? 'line-through' : 'none',
        }}
      >
        {todo.title}
      </span>

      {/* 3. 优先级小圆点 */}
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: priorityColor[todo.priority],
          flexShrink: 0,
        }}
        title={`优先级：${
          todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'
        }`}
      />

      {/* 4. 截止日期 */}
      {todo.dueDate && (
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            color: isOverdue ? '#ef4444' : 'var(--text-tertiary)',
          }}
        >
          <Calendar size={12} />
          {dayjs(todo.dueDate).format('MM-DD')}
        </span>
      )}





      {/* 5. 状态切换按钮 */}
      <button
        onClick={() => {
          const nextStatus: Todo['status'] =
            todo.status === 'todo' ? 'doing' :
            todo.status === 'doing' ? 'done' :
            'todo'
          onChangeStatus(todo.id, nextStatus)
        }}
        style={{
          fontSize: '12px',
          padding: '2px 8px',
          borderRadius: '4px',
          border: 'none',
          backgroundColor:
            todo.status === 'done' ? '#d1fae5' :
            todo.status === 'doing' ? '#dbeafe' :
            'var(--bg-color)',
          color:
            todo.status === 'done' ? '#065f46' :
            todo.status === 'doing' ? '#1e40af' :
            'var(--text-secondary)',
          cursor: 'pointer',
        }}
      >
        {statusText[todo.status]}
      </button>







      {/* 6. 删除按钮 */}
      <button
        onClick={() => onDelete(todo.id)}
        aria-label="删除"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-tertiary)',
          padding: '4px',
          display: 'flex',
        }}
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

export default TodoItem
