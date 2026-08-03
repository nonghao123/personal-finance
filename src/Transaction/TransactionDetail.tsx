// ========== 交易详情页（带编辑）============

import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTransactions } from './contexts/TransactionsContext'
import EditTransactionModal from './components/EditTransactionModal'
import { formatDateTime } from '../Pomodoro/utils/format'
import { findById } from './utils/transaction'
import type { Transaction } from './types'

// 类别映射
const categoryMap: Record<string, { label: string; icon: string }> = {
  food:          { label: '餐饮',   icon: '🍔' },
  transport:     { label: '交通',   icon: '🚇' },
  shopping:      { label: '购物',   icon: '🛍️' },
  entertainment: { label: '娱乐',   icon: '🎮' },
  salary:        { label: '工资',   icon: '💼' },
  other:         { label: '其他',   icon: '📦' },
}

function TransactionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { transactions } = useTransactions()

  // ========== 弹窗状态 ==========
  // editing: 当前正在编辑的交易（null = 弹窗关闭）
  const [editing, setEditing] = useState<Transaction | null>(null)



  
  // 找到当前交易（用手写的 findById 替代 transactions.find(...)）
  const tx = id !== undefined ? findById(transactions, id) : undefined

  // 没找到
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            color: 'var(--text-secondary)',
            padding: '4px 0',
          }}
        >
          ← 返回
        </button>

        {/* 【新增】编辑按钮 */}
        <button
          onClick={() => setEditing(tx)}
          // 点击时把当前交易设到 editing state → 触发弹窗
          style={{
            backgroundColor: 'var(--accent-blue)',
            color: '#ffffff',
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          ✏️ 编辑
        </button>
      </div>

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
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>
          {cat.icon}
        </div>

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

        <div
          style={{
            textAlign: 'left',
            padding: '16px',
            backgroundColor: 'var(--bg-color)',
            borderRadius: '8px',
          }}
        >
          <DetailRow label="备注" value={tx.note} />
          <DetailRow label="时间" value={formatDateTime(tx.date)} />
          <DetailRow label="ID" value={tx.id} />
          <DetailRow
            label="类型"
            value={isExpense ? '支出' : '收入'}
            valueColor={color}
          />
        </div>
      </div>

      {/* 【新增】编辑弹窗 */}
      {/* editing 不为 null 时才渲染弹窗 */}
      <EditTransactionModal
        transaction={editing}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}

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