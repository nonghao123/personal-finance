//Todo数据Context : useReducer + Context + localStorage
import { createContext, useContext, useEffect, useReducer } from 'react'
// ↑ 引入 React 的 3 个东西：
//   createContext = 创建"全局数据池"
//   useContext     = 使用"全局数据池"
//   useReducer     = 管理复杂状态（比 useState 更强）
//   useEffect      = 副作用（数据变了就保存到硬盘）

import type { ReactNode } from 'react'
// ↑ 类型：ReactNode 表示"任意 React 内容"（用于 props）

import type { Todo } from '../types/todo'
// ↑ 引入我们刚定义的 Todo 类型

import { todosReducer } from '../reducers/todos'
// ↑ reducer（动作处理器）下个文件会写，先引用进来

import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../Home/utils/storage'
// ↑ 3 个工具函数：读、存、key 名字

// Context 的"形状"：告诉外部能拿到什么
interface TodoContextValue {
  todos: Todo[]                              // 所有 Todo 列表
  addTodo: (todo: Todo) => void             // 添加
  deleteTodo: (id: string) => void          // 删除
  updateTodo: (todo: Todo) => void          // 更新
  updateTodoStatus: (id: string, status: Todo['status']) => void  // 快速改状态
  clearAllTodos: () => void                 // 清空（备用）
  toggleTodo: (id: string) => void  
}

// 创建 Context（默认 null，使用时必须用 useTodos()）
const TodoContext = createContext<TodoContextValue | null>(null)

// 默认数据：第一次打开时显示的示例（方便看到效果）
const fallbackTodos: Todo[] = [
  {
    id: 'init-1',
    title: '买菜',
    priority: 'medium',
    status: 'todo',
    dueDate: '2026-07-18',
    createdAt: '2026-07-17T10:00:00.000Z',
  },
  {
    id: 'init-2',
    title: '写周报',
    priority: 'high',
    status: 'doing',
    dueDate: '2026-07-17',
    createdAt: '2026-07-17T09:00:00.000Z',
  },
  {
    id: 'init-3',
    title: '去看电影',
    priority: 'low',
    status: 'done',
    createdAt: '2026-07-16T20:00:00.000Z',
  },
]

// 兼容迁移：旧的"已取消"功能已移除，把历史数据里的 'cancelled' 状态还原为 'todo'
// （避免出现 statusText 查不到、显示 undefined 的情况，同时保留任务不丢失）
// 'cancelled' 已经从 TodoStatus 移除，但 localStorage 里可能还残留，
// 所以这里把 status 当作字符串比较，故意绕过 TS 的类型收窄检查
function migrateOldTodos(todos: Todo[]): Todo[] {
  const result: Todo[] = []
  for (let i = 0; i < todos.length; i++) {
    const t = todos[i]
    // t.status 在编译时是 TodoStatus（'todo' | 'doing' | 'done'），
    // 但运行时可能是旧数据里的 'cancelled'。这里把它当 string 比对。
    if ((t.status as string) === 'cancelled') {
      result[result.length] = { ...t, status: 'todo' }
    } else {
      result[result.length] = t
    }
  }
  return result
}




// Provider 组件：包在根组件外面，给所有子组件提供 Todo 数据
export function TodoProvider({ children }: { children: ReactNode }) {
  // useReducer：跟 useState 类似，但更适合"动作复杂"的状态
  // 第 1 个参数：reducer 函数（处理"添加/删除/更新"的逻辑）
  // 第 2 个参数：fallbackTodos（默认数据）
  // 第 3 个参数：lazy init 函数（从 localStorage 读旧数据，没有就用 fallback）
  
  
  
  
  const [todos, dispatch] = useReducer(
    todosReducer,
    fallbackTodos,
    (initial) => migrateOldTodos(loadFromStorage<Todo[]>(STORAGE_KEYS.TODOS, initial))
  )

  // 自动保存：todos 变了就存到 localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TODOS, todos)
  }, [todos])

  
  
  
  
  // 包装 dispatch，给外部更友好的 API
  const value: TodoContextValue = {
    todos,
    addTodo: (todo) => dispatch({ type: 'ADD', payload: todo }),
    deleteTodo: (id) => dispatch({ type: 'DELETE', payload: { id } }),
    updateTodo: (todo) => dispatch({ type: 'UPDATE', payload: todo }),
    updateTodoStatus: (id, status) =>
      dispatch({ type: 'UPDATE_STATUS', payload: { id, status } }),
    clearAllTodos: () => dispatch({ type: 'CLEAR' }),
    toggleTodo: (id) => dispatch({ type: 'TOGGLE', payload: { id } }),  
  }

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  )
}


// 自定义 Hook：让外部用 useTodos() 就能拿到 todo 数据
// 不用每次都写 useContext(TodoContext)
export function useTodos() {
  const ctx = useContext(TodoContext)
  if (!ctx) {
    // 如果忘了用 <TodoProvider> 包裹，就直接报错提示
    throw new Error('useTodos 必须在 TodoProvider 内部使用')
  }
  return ctx
}


