import { useState } from 'react'
import type { Transaction, TransactionCategory, TransactionKind } from '../types'
import { createTransaction } from '../utils/transaction'

interface AddFormProps {
  onAdd: (transaction: Transaction) => void
}

function AddForm({ onAdd }: AddFormProps) {
  const [kind, setKind] = useState<TransactionKind>('expense')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [category, setCategory] = useState<TransactionCategory>('food')

  const expenseCategories = [
    { value: 'food',          label: '🍔 餐饮' },
    { value: 'transport',     label: '🚇 交通' },
    { value: 'shopping',      label: '🛍️ 购物' },
    { value: 'entertainment', label: '🎮 娱乐' },
    { value: 'other',         label: '📦 其他' },
  ] as const

  const incomeCategories = [
    { value: 'salary', label: '💼 工资' },
    { value: 'other',  label: '📦 其他' },
  ] as const

  const currentCategories = kind === 'expense' ? expenseCategories : incomeCategories

  const handleKindChange = (newKind: TransactionKind) => {
    setKind(newKind)
    const first = newKind === 'expense' ? expenseCategories[0] : incomeCategories[0]
    setCategory(first.value as TransactionCategory)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const num = parseFloat(amount)
    if (!num || num <= 0) {
      alert('请输入有效金额')
      return
    }

    const newTx = createTransaction({
      kind,
      amount: num,
      category,
      note,
    })

    onAdd(newTx)
    setAmount('')
    setNote('')
  }




  // 公共样式（提取出来，避免重复）
  const tabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '8px',
    borderRadius: '6px',
    backgroundColor: active ? 'var(--card-bg)' : 'transparent',
    color: active
      ? (kind === 'expense' ? 'var(--accent-red)' : 'var(--accent-green)')
      : 'var(--text-secondary)',
    fontWeight: active ? 600 : 400,
    boxShadow: active ? 'var(--shadow)' : 'none',
    transition: 'all 0.15s',
  })

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid var(--input-border)',
    borderRadius: '6px',
    fontSize: '15px',
    backgroundColor: 'var(--card-bg)',
    color: 'var(--text-primary)',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '13px',
    color: 'var(--text-secondary)',
    marginBottom: '4px',
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        backgroundColor: 'var(--card-bg)',
        padding: '16px',
        borderRadius: '8px',
        marginBottom: '16px',
        boxShadow: 'var(--shadow)',
      }}
    >
      {/* 类型切换 */}
      <div
        style={{
          display: 'flex',
          backgroundColor: 'var(--bg-color)',
          borderRadius: '8px',
          padding: '4px',
          marginBottom: '12px',
        }}
      >
        <button type="button" onClick={() => handleKindChange('expense')} style={tabStyle(kind === 'expense')}>
          支出
        </button>
        <button type="button" onClick={() => handleKindChange('income')} style={tabStyle(kind === 'income')}>
          收入
        </button>
      </div>

      {/* 金额 */}
      <div style={{ marginBottom: '12px' }}>
        <label style={labelStyle}>金额</label>
        <input
          type="number"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={inputStyle}
        />
      </div>

      {/* 类别 */}
      <div style={{ marginBottom: '12px' }}>
        <label style={labelStyle}>类别</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TransactionCategory)}
          style={inputStyle}
        >
          {currentCategories.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* 备注 */}
      <div style={{ marginBottom: '12px' }}>
        <label style={labelStyle}>备注</label>
        <input
          type="text"
          placeholder="例如：午餐、打车..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={inputStyle}
        />
      </div>

      <button
        type="submit"
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: kind === 'expense' ? 'var(--accent-blue)' : 'var(--accent-green)',
          color: '#ffffff',
          borderRadius: '6px',
          fontSize: '15px',
          fontWeight: 500,
        }}
      >
        添加{kind === 'expense' ? '支出' : '收入'}
      </button>
    </form>
  )
}

export default AddForm