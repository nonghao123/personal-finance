// ========== 最近 6 个月支出趋势 ==========

import { useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import { useTransactions } from '../contexts/TransactionsContext'
import { getMonthlyExpenseTrend } from '../utils/chartData'



function MonthlyTrendChart() {
  const { transactions } = useTransactions()

  const data = useMemo(() => getMonthlyExpenseTrend(transactions), [transactions])

  return (
    <div
      style={{
        backgroundColor: 'var(--card-bg)',
        borderRadius: '8px',
        padding: '16px',
        boxShadow: 'var(--shadow)',
      }}
    >
      <h3
        style={{
          margin: 0,
          marginBottom: '12px',
          fontSize: '15px',
          fontWeight: 600,
          color: 'var(--text-primary)',
        }}
      >
        📈 最近 6 个月支出趋势
      </h3>

      {/* minWidth={1} 抑制 recharts 在父容器还没量出尺寸时 SVG width="" 的 warning */}
      <ResponsiveContainer width="100%" height={250} minWidth={1}>
        <LineChart
          data={data}
          margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
        >
          {/* 网格线 */}
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />

          {/* X 轴：月份 */}
          <XAxis
            dataKey="month"
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
          />

          {/* Y 轴：金额 */}
          <YAxis
            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            tickFormatter={(v) => `¥${v}`}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
            }}
            // recharts v3：formatter 的 value 是 number | undefined
            formatter={(value) => {
              const num = typeof value === 'number' ? value : 0
              return `¥${num.toFixed(2)}`
            }}
          />

          <Legend />

          <Line
            type="monotone"          // 平滑曲线
            dataKey="amount"         // 数据字段
            stroke="#ef4444"         // 红色
            strokeWidth={2}
            dot={{ r: 4 }}           // 数据点
            activeDot={{ r: 6 }}     // 悬浮时的点
            name="支出"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MonthlyTrendChart