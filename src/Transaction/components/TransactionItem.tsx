import type { Transaction } from '../types'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { formatDateTime } from '../../Pomodoro/utils/format'


const categoryMap: Record<string, { label: string; icon: string }> = {
  food:          { label: '餐饮',   icon: '🍔' },
  transport:     { label: '交通',   icon: '🚇' },
  shopping:      { label: '购物',   icon: '🛍️' },
  entertainment: { label: '娱乐',   icon: '🎮' },
  salary:        { label: '工资',   icon: '💼' },
  other:         { label: '其他',   icon: '📦' },
}

interface TransactionItemProps {
  transaction: Transaction
  onDelete?: (id: string) => void
}

function TransactionItem({ transaction, onDelete }: TransactionItemProps) {
  const { id, kind, amount, category, note, date } = transaction
  const cat = categoryMap[category] || categoryMap.other

  const amountColor = kind === 'expense' ? 'var(--accent-red)' : 'var(--accent-green)'
  const amountPrefix = kind === 'expense' ? '-' : '+'

  return (
    <Link
      to={`/detail/${id}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        backgroundColor: 'var(--card-bg)',
        borderRadius: '8px',
        marginBottom: '8px',
        boxShadow: 'var(--shadow)',
        textDecoration: 'none',  // 去掉下划线
        color: 'inherit',         // 继承父级颜色
        cursor: 'pointer',
        transition: 'transform 0.1s',
      }}
    >
      {/* 类别图标 */}
      <div
        style={{
          fontSize: '24px',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg-color)',
          borderRadius: '50%',
        }}
      >
        {cat.icon}
      </div>

      {/* 中间内容 */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '15px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {note || cat.label}
        </div>
        <div
          style={{
            fontSize: '12px',
            color: 'var(--text-tertiary)',
            marginTop: '2px',
          }}
        >
          {cat.label} · {formatDateTime(date)}
        </div>
      </div>

      {/* 右侧金额和删除 */}
      <div style={{ textAlign: 'right' }}>
        <div
          style={{
            fontSize: '16px',
            fontWeight: 600,
            color: amountColor,
          }}
        >
          {amountPrefix}¥{amount.toFixed(2)}
        </div>

        {onDelete && (
          <button
            onClick={(e) => {
              e.preventDefault()  // 阻止 Link 跳转
              e.stopPropagation() // 阻止冒泡
              onDelete(id)
              }}
            style={{
              marginTop: '4px',
              padding: '2px 8px',
              fontSize: '12px',
              color: 'var(--text-tertiary)',
              backgroundColor: 'transparent',
            }}
          >
            删除
          </button>
        )}
      </div>
    </Link>
  )
}

export default memo(TransactionItem)