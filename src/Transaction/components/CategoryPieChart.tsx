// ========== 各类别支出饼图 ==========

import { useMemo } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useTransactions } from '../contexts/TransactionsContext'
import { getExpenseByCategory } from '../utils/chartData'





// 颜色配置：6 种颜色对应不同类别
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6b7280']

function CategoryPieChart() {
  const { transactions } = useTransactions()

  // 用 useMemo 缓存计算结果（交易变了才重算）
  const data = useMemo(() => getExpenseByCategory(transactions), [transactions])



  // 没数据时不渲染（避免空饼图）
  if (data.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          color: 'var(--text-tertiary)',
          padding: '40px 20px',
          backgroundColor: 'var(--card-bg)',
          borderRadius: '8px',
          boxShadow: 'var(--shadow)',
        }}
      >
        📊 还没有支出数据
        <br />
        <span style={{ fontSize: '12px' }}>添加几笔支出后会显示饼图</span>
      </div>
    )
  }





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
        🥧 各类别支出
      </h3>



      {/* ResponsiveContainer 让图表自适应宽度 */}
      {/* 增加高度和外边距，给饼图外侧标签留出空间，避免标签被裁切 */}
      {/* minWidth={1} 抑制 recharts 在父容器还没量出尺寸时 SVG width="" 的 warning */}
      <ResponsiveContainer width="100%" height={280} minWidth={1}>
        <PieChart margin={{ top: 16, right: 16, bottom: 16, left: 16 }}>
          <Pie
            data={data}
            cx="50%"        // 圆心 X 位置
            cy="50%"        // 圆心 Y 位置
            outerRadius={70}
            innerRadius={0}
            dataKey="value" // 数据字段名
            // 不在扇形外/内画标签：底部 Legend 已展示「类别 + 金额 + 颜色」，避免类别多时标签重叠遮挡饼图
            label={false}
            labelLine={false}
          >


            {/* 每个扇形一种颜色 */}
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>


          <Tooltip
            // 悬浮提示框，显示完整类别名 + 金额
            // recharts v3：formatter 的 value 是 number | undefined，name 是 string
            contentStyle={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
            }}
            formatter={(value, name) => {
              const num = typeof value === 'number' ? value : 0
              return [`¥${num.toFixed(2)}`, String(name ?? '')]
            }}
          />

          
          <Legend
            // 图例放在底部，左对齐，显示完整「类别 + 金额」
            verticalAlign="bottom"
            align="left"
            iconType="circle"
            formatter={(value, entry) => {
              const v = (entry as { payload?: { value?: number } })?.payload?.value
              return `${value}${v !== undefined ? `: ¥${v}` : ''}`
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export default CategoryPieChart