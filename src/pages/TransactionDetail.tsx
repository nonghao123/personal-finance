// ========== 交易详情页 ==========
// 从 URL 参数 :id 读取要显示哪一笔

import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTransactions } from '../contexts/TransactionsContext.tsx'

// 类别映射（和 TransactionItem 里一样）
const categoryMap: Record<string, { label: string; icon: string }> = {
  food:          { label: '餐饮',   icon: '🍔' },
  transport:     { label: '交通',   icon: '🚇' },
  shopping:      { label: '购物',   icon: '🛍️' },
  entertainment: { label: '娱乐',   icon: '🎮' },
  salary:        { label: '工资',   icon: '💼' },
  other:         { label: '其他',   icon: '📦' },
}

function TransactionDetail() {
  // 1. 拿 URL 参数：比如 /detail/abc-123 → id = "abc-123"
  const { id } = useParams<{ id: string }>()

  // 2. 编程式跳转：用来"返回上一页"
  const navigate = useNavigate()

  // 3. 拿所有交易
  const { transactions } = useTransactions()

  // 4. 找到对应的那笔
  const tx = transactions.find((t) => t.id === id)

  // 5. 没找到（删了 / 输错 URL）
  if (!tx) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p style={{ color: 'var(--text-tertiary)', marginBottom: '16px' }}>
          😢 没找到这笔交易
        </p>
        <Link to="/list" style={{ color: 'var(--accent-blue)' }}>
          ← 返回列表
        </Link>
      </div>
    )
  }

  const cat = categoryMap[tx.category] || categoryMap.other
  const isExpense = tx.kind === 'expense'
  const color = isExpense ? 'var(--accent-red)' : 'var(--accent-green)'
  const prefix = isExpense ? '-' : '+'

  return (
    <div>
      {/* 返回按钮 */}
      <button
        onClick={() => navigate(-1)}  // -1 = 返回上一页
        style={{
          background: 'none',
          color: 'var(--text-secondary)',
          marginBottom: '16px',
          padding: '4px 0',
        }}
      >
        ← 返回
      </button>

      {/* 详情卡片 */}
      <div
        style={{
          backgroundColor: 'var(--card-bg)',
          borderRadius: '12px',
          padding: '32px 24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow)',
        }}
      >
        {/* 类别图标 */}
        <div
          style={{
            fontSize: '64px',
            marginBottom: '16px',
          }}
        >
          {cat.icon}
        </div>

        {/* 金额（大字） */}
        <div
          style={{
            fontSize: '40px',
            fontWeight: 700,
            color,
            marginBottom: '8px',
          }}
        >
          {prefix}¥{tx.amount.toFixed(2)}
        </div>

        {/* 类别 */}
        <div
          style={{
            display: 'inline-block',
            padding: '4px 12px',
            backgroundColor: 'var(--bg-color)',
            borderRadius: '12px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginBottom: '24px',
          }}
        >
          {cat.label}
        </div>

        {/* 详情信息 */}
        <div
          style={{
            textAlign: 'left',
            padding: '16px',
            backgroundColor: 'var(--bg-color)',
            borderRadius: '8px',
          }}
        >
          <DetailRow label="备注" value={tx.note} />
          <DetailRow label="日期" value={tx.date} />
          <DetailRow label="ID" value={tx.id} />
          <DetailRow
            label="类型"
            value={isExpense ? '支出' : '收入'}
            valueColor={color}
          />
        </div>
      </div>
    </div>
  )
}

// 辅助组件：详情行
function DetailRow({
  label,
  value,
  valueColor,
}: {
  label: string
  value: string
  valueColor?: string
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '8px 0',
        borderBottom: '1px solid var(--border-color)',
        fontSize: '14px',
      }}
    >
      <span style={{ color: 'var(--text-tertiary)' }}>{label}</span>
      <span style={{ color: valueColor || 'var(--text-primary)' }}>
        {value}
      </span>
    </div>
  )
}

export default TransactionDetail