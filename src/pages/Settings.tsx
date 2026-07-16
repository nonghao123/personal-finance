// ========== 设置页 ==========
// 现阶段只放主题切换和清空数据，后面会加更多

import { useTheme } from '../contexts/ThemeContext'
import { useTransactions } from '../contexts/TransactionsContext.tsx'

function Settings() {
  const { theme, setTheme } = useTheme()
  const { clearAllTransactions, transactions } = useTransactions()

  const handleClear = () => {
    if (confirm(`确定清空所有 ${transactions.length} 笔交易？此操作不可恢复！`)) {
      clearAllTransactions()
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>设置</h2>

      {/* 主题设置 */}
      <div
        style={{
          backgroundColor: 'var(--card-bg)',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
          主题外观
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setTheme('light')}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: theme === 'light' ? 'var(--accent-blue)' : 'var(--bg-color)',
              color: theme === 'light' ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            ☀️ 浅色
          </button>
          <button
            onClick={() => setTheme('dark')}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: theme === 'dark' ? 'var(--accent-blue)' : 'var(--bg-color)',
              color: theme === 'dark' ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            🌙 深色
          </button>
        </div>
      </div>

      {/* 数据管理 */}
      <div
        style={{
          backgroundColor: 'var(--card-bg)',
          padding: '16px',
          borderRadius: '8px',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
          数据管理
        </div>
        <button
          onClick={handleClear}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: 'var(--accent-red)',
            color: '#ffffff',
            borderRadius: '6px',
            fontSize: '14px',
          }}
        >
          清空所有交易
        </button>
        <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '8px' }}>
          当前共 {transactions.length} 笔交易
        </p>
      </div>
    </div>
  )
}

export default Settings