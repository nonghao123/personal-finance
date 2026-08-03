// ========== Todo 页面 ==========
// 重构版：Hero 统计 + 优先级分组 + 进度条
import { useState, useMemo } from 'react'
import { useTodos } from './contexts/TodoContext'
import type { Todo, TodoPriority } from './types/todo'
import TodoForm from './components/TodoForm'
import TodoItem from './components/TodoItem'
import TodoFilter, { type FilterType } from './components/TodoFilter'
import {
  CheckCircle2, Inbox, ListTodo, Flame, Target,
} from 'lucide-react'
import styles from './Todo.module.css'






// 优先级配置
const priorityConfig: Record<TodoPriority, { label: string; icon: string }> = {
  high:   { label: '高优先级', icon: '🔥' },
  medium: { label: '中优先级', icon: '⚡' },
  low:    { label: '低优先级', icon: '🌱' },
}
const priorityClassConfig = {
  high: {
    label: styles.groupLabelHigh,
    count: styles.groupCountHigh,
    list: styles.groupListHigh,
  },
  medium: {
    label: styles.groupLabelMedium,
    count: styles.groupCountMedium,
    list: styles.groupListMedium,
  },
  low: {
    label: styles.groupLabelLow,
    count: styles.groupCountLow,
    list: styles.groupListLow,
  },
} satisfies Record<TodoPriority, { label: string; count: string; list: string }>





function Todo() {
  // 1. 拿数据和方法
  const { todos, addTodo, deleteTodo, updateTodoStatus } = useTodos()

  
  // 2. 当前的筛选
  const [filter, setFilter] = useState<FilterType>('all')




  // 3. 各种状态的数量
  const counts: Record<FilterType, number> = useMemo(() => ({
    all: todos.length,
    todo: todos.filter((t) => t.status === 'todo').length,
    doing: todos.filter((t) => t.status === 'doing').length,
    done: todos.filter((t) => t.status === 'done').length,
  }), [todos])




  

  // 4. 计算完成率
  const completionRate = todos.length === 0
    ? 0
    : Math.round((counts.done / todos.length) * 100)








  // 5. 按筛选过滤
  const filteredTodos = useMemo(() => {
    if (filter === 'all') return todos
    return todos.filter((t) => t.status === filter)
  }, [todos, filter])

  // 6. 按优先级分组（高 → 中 → 低）
  const groupedByPriority = useMemo(() => {
    const groups: Record<TodoPriority, Todo[]> = {
      high: [],
      medium: [],
      low: [],
    }
    filteredTodos.forEach((t) => {
      // 已完成的按它原来的优先级分组
      groups[t.priority].push(t)
    })
    return groups
  }, [filteredTodos])

  // 7. 操作
  const handleToggle = (id: string) => {
    const todo = todos.find((t) => t.id === id)
    if (!todo) return
    const newStatus = todo.status === 'done' ? 'todo' : 'done'
    updateTodoStatus(id, newStatus)
  }

  const handleChangeStatus = (id: string, status: Todo['status']) => {
    updateTodoStatus(id, status)
  }












  return (
    <div>
      {/* ========== 1. Hero 统计区（3 卡）========== */}
      <div className={styles.statGrid}>
        {/* 总数 */}
        <div className={`${styles.statCard} ${styles.statCardTotal}`}>
          <ListTodo size={24} color="#3b82f6" className={styles.statIcon} />
          <div className={styles.statLabelTotal}>总待办</div>
          <div className={styles.statValueTotal}>{todos.length}</div>
        </div>

        {/* 进行中 */}
        <div className={`${styles.statCard} ${styles.statCardDoing}`}>
          <Flame size={24} color="#f59e0b" className={styles.statIcon} />
          <div className={styles.statLabelDoing}>进行中</div>
          <div className={styles.statValueDoing}>{counts.doing}</div>
        </div>

        {/* 已完成 */}
        <div className={`${styles.statCard} ${styles.statCardDone}`}>
          <CheckCircle2 size={24} color="#10b981" className={styles.statIcon} />
          <div className={styles.statLabelDone}>已完成</div>
          <div className={styles.statValueDone}>{counts.done}</div>
        </div>
      </div>







      {/* ========== 2. 完成进度条 ========== */}
      {todos.length > 0 && (
        <div className={styles.progressCard}>


          <div className={styles.progressHeader}>
            <div className={styles.progressTitle}>
              <Target size={16} />
              完成进度
            </div>



            <div
              className={`${styles.progressRate} ${completionRate === 100 ? styles.progressRateDone : ''}`}
            >
              {completionRate}%
            </div>
          </div>





          {/* 进度条：宽度是运行时计算值，保留内联 style */}
          <div className={styles.progressTrack}>
            <div
              className={`${styles.progressBar} ${completionRate === 100 ? styles.progressBarDone : ''}`}
              style={{ width: `${completionRate}%` }}
            />
          </div>



          {completionRate === 100 && (
            <div className={styles.completeHint}>
              🎉 太棒了！全部完成！
            </div>
          )}


          
        </div>
      )}







      {/* ========== 3. 添加表单 ========== */}
      <TodoForm onAdd={addTodo} />

      {/* ========== 4. 筛选器 ========== */}
      <TodoFilter current={filter} onChange={setFilter} counts={counts} />

      {/* ========== 5. 按优先级分组的列表 ========== */}
      {filteredTodos.length === 0 ? (
        // 空状态
        <div className={styles.emptyState}>
          <Inbox size={48} className={styles.emptyIcon} />
          <div className={styles.emptyText}>
            {filter === 'all' ? '还没有待办，添加一个吧！' : '这个分类下没有待办'}
          </div>
        </div>
      ) : (


        <div className={styles.groupList}>
          {/* 按优先级顺序遍历：高 → 中 → 低 */}
          {(['high', 'medium', 'low'] as TodoPriority[]).map((priority) => {
            const items = groupedByPriority[priority]
            if (items.length === 0) return null
            const config = priorityConfig[priority]
            const classConfig = priorityClassConfig[priority]




            return (
              <div key={priority}>
                {/* 分组标题 */}
                <div className={styles.groupHeader}>
                  <span className={styles.groupIcon}>{config.icon}</span>
                  <span className={`${styles.groupLabel} ${classConfig.label}`}>
                    {config.label}
                  </span>
                  <span className={`${styles.groupCount} ${classConfig.count}`}>
                    {items.length}
                  </span>
                </div>

                {/* 这一组的 todo */}
                <div className={`${styles.groupListInner} ${classConfig.list}`}>
                  {items.map((todo, index) => (
                    <div
                      key={todo.id}
                      className={index === items.length - 1 ? undefined : styles.itemDivider}
                    >
                      <TodoItem
                        todo={todo}
                        onToggle={handleToggle}
                        onDelete={deleteTodo}
                        onChangeStatus={handleChangeStatus}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ========== 6. 底部统计 / 鼓励语 ========== */}
      {todos.length > 0 && (
        <div className={styles.footer}>
          {counts.done === todos.length ? (
            <>🎉 全部搞定！享受成就感吧！</>
          ) : counts.todo > 0 ? (
            <>💪 还有 {counts.todo} 项待办，加油！</>
          ) : (
            <>✨ 状态不错，继续保持！</>
          )}
        </div>
      )}
    </div>
  )
}

export default Todo
