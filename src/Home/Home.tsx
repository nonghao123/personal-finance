// ========== 首页：个人 Dashboard ==========
// 聚合所有模块的数据：记账 + 待办 + 番茄钟
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'
import {
  TrendingDown, TrendingUp, Wallet, Plus,
  CheckSquare, Timer, ArrowRight,
} from 'lucide-react'



import { useTransactions } from '../Transaction/contexts/TransactionsContext'
import { useTodos } from '../Todo/contexts/TodoContext'
import { usePomodoro } from '../Pomodoro/contexts/PomodoroContext'
import { useBudget } from '../Settings/contexts/BudgetContext'

import styles from './Home.module.css'




const priorityDotClass = {
  high: 'todoDotHigh',
  medium: 'todoDotMedium',
  low: 'todoDotLow',
} as const






function Home() {
  // ========== 1. 拿所有模块的数据 ==========
  const { transactions } = useTransactions()
  const { todos } = useTodos()
  const { records } = usePomodoro()
  const { budget } = useBudget()






  // ========== 2. 动态问候语 ==========
  const greeting = useMemo(() => {
    const hour = dayjs().hour()
    if (hour < 6)  return { text: '夜深了', emoji: '🌙' }
    if (hour < 12) return { text: '早上好', emoji: '☀️' }
    if (hour < 14) return { text: '中午好', emoji: '🍚' }
    if (hour < 18) return { text: '下午好', emoji: '🌤️' }
    if (hour < 22) return { text: '晚上好', emoji: '🌆' }
    return { text: '夜深了', emoji: '🌙' }
  }, [])






  // ========== 3. 本月财务统计 ==========
  const monthlyFinance = useMemo(() => {
    const now = dayjs()
    const thisMonth = transactions.filter(t =>
      dayjs(t.date).isSame(now, 'month')
    )

    const expense = thisMonth
      .filter(t => t.kind === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    const income = thisMonth
      .filter(t => t.kind === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    return { expense, income, balance: income - expense }
  }, [transactions])









  // ========== 4. 今日待办（未完成的）==========
  // 注意：这里返回"全部未完成"，不再 slice(0, 5)。
  // 卡片副标题要显示真实总数；下方列表展示时再 slice(0, 5)。
  const pendingTodos = useMemo(() => {
    return todos
      .filter(t => t.status !== 'done')
      .sort((a, b) => {
        // 优先级：高 > 中 > 低
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        }

        // 截止日期：早的在前
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
        if (a.dueDate) return -1
        if (b.dueDate) return 1
        return 0
      })
  }, [todos])













  // ========== 5. 今日番茄钟数 ==========
  const todayPomodoros = useMemo(() => {
    return records.filter(r => dayjs(r.finishedAt).isSame(dayjs(), 'day'))
  }, [records])



  // ========== 6. 预算使用情况 ==========
  const budgetUsage = useMemo(() => {
    const expense = monthlyFinance.expense
    const ratio = budget > 0 ? expense / budget : 0
    const percent = Math.min(999, Math.round(ratio * 100))
    const remaining = budget - expense
    const isWarn = percent >= 80 && percent < 100
    const isOver = percent >= 100
    return { ratio, percent, remaining, isWarn, isOver }
  }, [monthlyFinance.expense, budget])






  // ========== 6. 总交易数 ==========
  const totalTransactions = transactions.length

  const balanceIsPositive = monthlyFinance.balance >= 0









  return (
    <div>
      {/* ========== 1. 欢迎区 ========== */}
      <div className={styles.hero}>
        <div className={styles.heroTitle}>
          {greeting.emoji} {greeting.text}
        </div>
        <div className={styles.heroSubtitle}>
          今天也要加油哦！
        </div>
      </div>








      {/* ========== 2. 财务 Hero（3 卡）========== */}
      <div className={styles.statGrid}>
        {/* 支出 */}
        <div className={`${styles.statCard} ${styles.statCardExpense}`}>
          <TrendingDown size={24} color="#ef4444" className={styles.statIcon} />
          <div className={`${styles.statLabel} ${styles.statLabelExpense}`}>本月支出</div>
          <div className={`${styles.statValue} ${styles.statValueExpense}`}>
            ¥{monthlyFinance.expense.toFixed(2)}
          </div>
        </div>

        {/* 收入 */}
        <div className={`${styles.statCard} ${styles.statCardIncome}`}>
          <TrendingUp size={24} color="#10b981" className={styles.statIcon} />
          <div className={`${styles.statLabel} ${styles.statLabelIncome}`}>本月收入</div>
          <div className={`${styles.statValue} ${styles.statValueIncome}`}>
            ¥{monthlyFinance.income.toFixed(2)}
          </div>
        </div>

        {/* 结余 */}
        <div
          className={`${styles.statCard} ${
            balanceIsPositive ? styles.statCardBalancePositive : styles.statCardBalanceNegative
          }`}
        >
          <Wallet
            size={24}
            color={balanceIsPositive ? '#3b82f6' : '#ef4444'}
            className={styles.statIcon}
          />
          <div
            className={`${styles.statLabel} ${
              balanceIsPositive ? styles.statLabelBalancePositive : styles.statLabelBalanceNegative
            }`}
          >
            结余
          </div>
          <div
            className={`${styles.statValue} ${
              balanceIsPositive ? styles.statValueBalancePositive : styles.statValueBalanceNegative
            }`}
          >
            ¥{monthlyFinance.balance.toFixed(2)}
          </div>
        </div>
      </div>

      {/* ========== 2.5 月度预算进度 ========== */}
      {budget > 0 && (
        <div className={styles.budgetCard}>
          <div className={styles.budgetHeader}>
            <div className={styles.budgetTitle}>🎯 本月预算</div>
            <div
              className={`${styles.budgetRatio} ${
                budgetUsage.isOver
                  ? styles.budgetRatioOver
                  : budgetUsage.isWarn
                    ? styles.budgetRatioWarn
                    : ''
              }`}
            >
              {budgetUsage.percent}%
            </div>
          </div>
          <div className={styles.budgetTrack}>
            <div
              className={`${styles.budgetBar} ${
                budgetUsage.isOver
                  ? styles.budgetBarOver
                  : budgetUsage.isWarn
                    ? styles.budgetBarWarn
                    : ''
              }`}
              style={{ width: `${Math.min(100, budgetUsage.percent)}%` }}
            />
          </div>
          {budgetUsage.isOver ? (
            <div className={styles.budgetMetaOver}>
              ⚠️ 已超支 ¥{Math.abs(budgetUsage.remaining).toFixed(2)}，注意控制支出
            </div>
          ) : (
            <div className={styles.budgetMeta}>
              <span>已花 ¥{monthlyFinance.expense.toFixed(2)}</span>
              <span>剩余 ¥{budgetUsage.remaining.toFixed(2)}</span>
            </div>
          )}
        </div>
      )}











      {/* ========== 3. 快速入口（横滑）========== */}
      <div className={styles.quickRow}>


        {/* 添加交易 */}
        <Link to="/list" className={styles.quickLink}>
          <div className={styles.quickCard}>
            <Plus size={28} color="#3b82f6" className={styles.quickIcon} />
            <div className={styles.quickTitle}>添加交易</div>
            <div className={styles.quickSubtitle}>共 {totalTransactions} 笔</div>
          </div>
        </Link>





        {/* 待办 */}
        <Link to="/todo" className={styles.quickLink}>
          <div className={styles.quickCard}>
            <CheckSquare size={28} color="#f59e0b" className={styles.quickIcon} />
            <div className={styles.quickTitle}>待办事项</div>
            <div className={styles.quickSubtitle}>待完成 {pendingTodos.length} 项</div>
          </div>
        </Link>




        {/* 番茄钟 */}
        <Link to="/pomodoro" className={styles.quickLink}>
          <div className={styles.quickCard}>
            <Timer size={28} color="#ef4444" className={styles.quickIcon} />
            <div className={styles.quickTitle}>专注计时</div>
            <div className={styles.quickSubtitle}>今日 {todayPomodoros.length} 个番茄</div>
          </div>
        </Link>

        
      </div>

      {/* ========== 4. 今日待办（Top 5）========== */}
      <div className={styles.todoCard}>
        <div className={styles.todoHeader}>
          <div className={styles.todoHeaderTitle}>📋 今日待办</div>
          <Link to="/todo" className={styles.todoHeaderLink}>
            查看全部 <ArrowRight size={12} />
          </Link>
        </div>

        {pendingTodos.length === 0 ? (
          <div className={styles.todoEmpty}>
            ✨ 暂无待办，享受当下
          </div>
        ) : (
          <div className={styles.todoList}>
            {pendingTodos.slice(0, 5).map(todo => (
              <div key={todo.id} className={styles.todoItem}>
                {/* 优先级圆点 */}
                <div
                  className={`${styles.todoDot} ${styles[priorityDotClass[todo.priority]]}`}
                />
                {/* 标题 */}
                <span className={styles.todoItemTitle}>
                  {todo.title}
                </span>
                {/* 截止日期 */}
                {todo.dueDate && (
                  <span className={styles.todoItemDate}>
                    {dayjs(todo.dueDate).format('MM-DD')}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========== 5. 底部统计 ========== */}
      <div className={styles.footer}>
        🎉 LifeHub · 个人效率管理平台
      </div>
    </div>
  )
}

export default Home
