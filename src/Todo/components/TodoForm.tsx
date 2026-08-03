// ========== 添加 Todo 表单 ==========
// 顶部那个输入框：标题 + 优先级 + 截止日期 + 添加按钮

// 引入 React Hook
import { useState } from 'react'
// ↑ useState 用来"记住"用户输入的内容

// 引入类型
import type { Todo, TodoPriority } from '../types/todo'
// ↑ TodoPriority 是 'low' | 'medium' | 'high'

// 引入图标
import { Plus } from 'lucide-react'
// ↑ Plus = "+" 号图标

// 引入 nanoid（你已经装了，用来生成唯一 id）
import { nanoid } from 'nanoid'

// 这个组件需要接收什么
interface TodoFormProps {
  onAdd: (todo: Todo) => void  // 添加 todo 的回调
}

function TodoForm({ onAdd }: TodoFormProps) {
  // ========== 状态：记住用户输入 ==========
  const [title, setTitle] = useState('')
  // ↑ title 是字符串，setTitle 用来更新它

  const [priority, setPriority] = useState<TodoPriority>('medium')
  // ↑ 默认中等优先级

  const [dueDate, setDueDate] = useState('')
  // ↑ 默认空（没截止日期）






  // ========== 提交：用户点"添加"按钮时执行 ==========
  const handleSubmit = () => {
    // 1. 标题为空就不提交（提示一下）
    if (!title.trim()) {
      alert('请输入待办事项')
      return
    }

    // 2. 构造一个新 todo 对象
    const newTodo: Todo = {
      id: nanoid(),                          // 生成唯一 id
      title: title.trim(),                   // 去掉首尾空格
      priority,                              // 当前选的优先级
      status: 'todo',                        // 新建的永远是"待办"状态
      dueDate: dueDate || undefined,         // 空字符串就设为 undefined
      createdAt: new Date().toISOString(),   // 当前时间的 ISO 字符串
    }

    // 3. 通知外面（传到 Context 里）
    onAdd(newTodo)

    // 4. 清空输入框（方便连续添加）
    setTitle('')
    setDueDate('')
    // 优先级保持不变（用户可能想连续添加同优先级的）
  }


  // ========== 回车也能提交 ==========
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
  }




  return (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        padding: '12px',
        backgroundColor: 'var(--card-bg)',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        marginBottom: '16px',
      }}
    >
      {/* 1. 标题输入框 */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="想做点什么？"
        style={{
          flex: 1,                        // 占满剩余空间
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-color)',
          color: 'var(--text-primary)',
          fontSize: '14px',
        }}
      />




      {/* 2. 优先级选择 */}
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as TodoPriority)}
        style={{
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-color)',
          color: 'var(--text-primary)',
          fontSize: '14px',
        }}
      >
        <option value="high">🔴 高</option>
        <option value="medium">🟡 中</option>
        <option value="low">🟢 低</option>
      </select>





      {/* 3. 截止日期 */}
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        style={{
          padding: '8px 12px',
          borderRadius: '6px',
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-color)',
          color: 'var(--text-primary)',
          fontSize: '14px',
        }}
      />




      {/* 4. 添加按钮 */}
      <button
        onClick={handleSubmit}
        style={{
          padding: '8px 16px',
          borderRadius: '6px',
          border: 'none',
          backgroundColor: 'var(--accent-blue)',
          color: '#ffffff',
          fontSize: '14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <Plus size={16} />
        添加
      </button>
    </div>
  )
}

export default TodoForm
