// ========== 首页：Dashboard 概览 ==========

import { useTransactions } from '../contexts/TransactionsContext'
import { getTotalIncome, getTotalExpense, getBalance } from '../utils/transaction'

function Home() {
  const { transactions } = useTransactions()

  const income = getTotalIncome(transactions)
  const expense = getTotalExpense(transactions)
  const balance = getBalance(transactions)

  return (
    <div>
      {/* 概览卡片 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',  // 3 列网格
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <StatCard label="收入" value={income} color="var(--accent-green)" prefix="+" />
        <StatCard label="支出" value={expense} color="var(--accent-red)" prefix="-" />
        <StatCard
          label="结余"
          value={balance}
          color={balance >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}
          prefix=""
        />
      </div>

      {/* 提示文字 */}
      <p
        style={{
          textAlign: 'center',
          color: 'var(--text-tertiary)',
          fontSize: '14px',
        }}
      >
        📊 图表将在阶段 13 加入
      </p>
    </div>
  )
}

// 统计卡片子组件
function StatCard({
  label,
  value,
  color,
  prefix,
}: {
  label: string
  value: number
  color: string
  prefix: string
}) {
  return (
    <div
      style={{
        padding: '16px',
        backgroundColor: 'var(--card-bg)',
        borderRadius: '8px',
        textAlign: 'center',
        boxShadow: 'var(--shadow)',
      }}
    >
      <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
        {label}
      </div>
      <div
        style={{
          fontSize: '20px',
          fontWeight: 600,
          color,
          marginTop: '4px',
        }}
      >
        {prefix}¥{value.toFixed(2)}
      </div>
    </div>
  )
}

export default Home
