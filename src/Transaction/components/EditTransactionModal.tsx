// 编辑交易弹窗
// 重要：父组件用 key={transaction.id} 强制重新创建，所以不需要 useEffect 重置 state

import { useState } from 'react'
import type { Transaction, TransactionCategory, TransactionKind } from '../types'
import { useTransactions } from '../contexts/TransactionsContext'
import { isoToLocalInput, localInputToIso } from '../../Pomodoro/utils/format'

// props：当前编辑的交易 + 关闭回调
interface EditTransactionModalProps {
  transaction: Transaction | null
  onClose: () => void
}

function EditTransactionModal({ transaction, onClose }: EditTransactionModalProps) {
  // 拿到更新函数
  const { updateTransaction } = useTransactions()

  // ========== 表单 state（用"惰性初始化"直接用 transaction） ==========
  // 因为父组件用 key 强制重新挂载，这些 useState 只跑一次
  const [kind, setKind] = useState<TransactionKind>(() => transaction?.kind || 'expense')
  const [amount, setAmount] = useState(() => transaction?.amount.toString() || '')
  const [note, setNote] = useState(() => transaction?.note || '')
  const [category, setCategory] = useState<TransactionCategory>(() => transaction?.category || 'food')
  const [datetime, setDatetime] = useState(() => transaction ? isoToLocalInput(transaction.date) : '')

  // ========== 类别选项 ==========
  const expenseCategories: { value: TransactionCategory; label: string }[] = [
    { value: 'food',          label: '🍔 餐饮' },
    { value: 'transport',     label: '🚇 交通' },
    { value: 'shopping',      label: '🛍️ 购物' },
    { value: 'entertainment', label: '🎮 娱乐' },
    { value: 'other',         label: '📦 其他' },
  ]

  const incomeCategories: { value: TransactionCategory; label: string }[] = [
    { value: 'salary', label: '💼 工资' },
    { value: 'other',  label: '📦 其他' },
  ]

  const currentCategories = kind === 'expense' ? expenseCategories : incomeCategories

  // ========== 切换类型时重置类别 ==========
  const handleKindChange = (newKind: TransactionKind) => {
    setKind(newKind)
    const first = newKind === 'expense' ? expenseCategories[0] : incomeCategories[0]
    setCategory(first.value as TransactionCategory)
  }

  // ========== 保存修改 ==========
  const handleSave = () => {
    if (!transaction) return

    const num = parseFloat(amount)
    if (!num || num <= 0) {
      alert('请输入有效金额')
      return
    }

    updateTransaction({
      ...transaction,
      kind,
      amount: num,
      category,
      note: note.trim() || '一笔交易',
      date: localInputToIso(datetime),
    })

    onClose()
  }

  if (!transaction) return null

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--card-bg)',
          borderRadius: '12px',
          padding: '20px',
          width: '90%',
          maxWidth: '400px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        }}
      >
        <h2 style={{ margin: 0, marginBottom: '16px', fontSize: '18px', color: 'var(--text-primary)' }}>
          ✏️ 编辑交易
        </h2>

        {/* 类型 Tab */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-color)',
            borderRadius: '8px',
            padding: '4px',
            marginBottom: '12px',
          }}
        >
          <button
            type="button"
            onClick={() => handleKindChange('expense')}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: kind === 'expense' ? 'var(--card-bg)' : 'transparent',
              color: kind === 'expense' ? 'var(--accent-red)' : 'var(--text-secondary)',
              fontWeight: kind === 'expense' ? 600 : 400,
            }}
          >
            支出
          </button>
          <button
            type="button"
            onClick={() => handleKindChange('income')}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: kind === 'income' ? 'var(--card-bg)' : 'transparent',
              color: kind === 'income' ? 'var(--accent-green)' : 'var(--text-secondary)',
              fontWeight: kind === 'income' ? 600 : 400,
            }}
          >
            收入
          </button>
        </div>

        {/* 金额 */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            金额
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid var(--input-border)',
              borderRadius: '6px',
              fontSize: '15px',
              backgroundColor: 'var(--card-bg)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* 时间 */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            时间
          </label>
          <input
            type="datetime-local"
            value={datetime}
            onChange={(e) => setDatetime(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid var(--input-border)',
              borderRadius: '6px',
              fontSize: '15px',
              backgroundColor: 'var(--card-bg)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* 类别 */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            类别
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TransactionCategory)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid var(--input-border)',
              borderRadius: '6px',
              fontSize: '15px',
              backgroundColor: 'var(--card-bg)',
              color: 'var(--text-primary)',
            }}
          >
            {currentCategories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        {/* 备注 */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            备注
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid var(--input-border)',
              borderRadius: '6px',
              fontSize: '15px',
              backgroundColor: 'var(--card-bg)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* 按钮组 */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '6px',
              backgroundColor: 'var(--bg-color)',
              color: 'var(--text-secondary)',
              fontSize: '14px',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSave}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '6px',
              backgroundColor: 'var(--accent-blue)',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditTransactionModal