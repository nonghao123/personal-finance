// ========== 交易列表页（带筛选 + 排序）============
import { useState, useMemo } from 'react'
import AddForm from './components/AddForm'
import FilterBar from './components/FilterBar'
import { useTransactions } from './contexts/TransactionsContext'
import { filterTransactions, defaultFilter, type FilterOptions } from './utils/filter'
import { useDebounce } from '../Pomodoro/hooks/useDebounce'
import dayjs from 'dayjs'
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import CategoryPieChart from './components/CategoryPieChart'
import MonthlyTrendChart from './components/MonthlyTrendChart'
// 不再使用 .filter / .reduce / .slice / .sort
// 改用 utils/transaction.ts 里手写的 sliceRange（截取折叠阈值内）
import { sliceRange } from './utils/transaction'
import type { Transaction } from './types'








// ========== 智能日期显示（今天/昨天/周几/具体日期）==========
function formatDateLabel(dateStr: string): string {
  const date = dayjs(dateStr)
  const today = dayjs()
  const yesterday = today.subtract(1, 'day')

  if (date.isSame(today, 'day')) return '今天'
  if (date.isSame(yesterday, 'day')) return '昨天'

  // 一周内：显示周几
  if (date.isAfter(today.subtract(7, 'day'))) {
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return weekDays[date.day()]
  }

  // 更早：显示具体日期
  return date.format('MM月DD日')
}







function TransactionListPage() {
  const { transactions, addTransaction, deleteTransaction } = useTransactions()

  // ========== 状态 ==========
  const [filter, setFilter] = useState<FilterOptions>(defaultFilter)
  // 是否展开"添加表单"（默认折叠）
  const [showAddForm, setShowAddForm] = useState(false)
  // 哪些日期组已展开（默认全部折叠，超过 5 条的卡片才需要）
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set())
  // 单组最多展示多少条，超过则折叠
  const COLLAPSE_THRESHOLD = 5





  // ========== 本月统计 ==========
  const monthlyStats = useMemo(() => {
    const now = dayjs()
    // 用一个手写 for 循环代替原先的
    //   transactions.filter(月).filter(kind).reduce(...)
    // 一次循环搞定过滤 + 累加（更高效，代码也更直白）
    let expense = 0
    let income = 0
    let count = 0
    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i]
      if (!dayjs(t.date).isSame(now, 'month')) continue
      count = count + 1
      if (t.kind === 'expense') {
        expense = expense + t.amount
      } else if (t.kind === 'income') {
        income = income + t.amount
      }
    }
    const balance = income - expense
    return { expense, income, balance, count }
  }, [transactions])






  // ========== 分类配置（图标 + 颜色）==========
  const categoryConfig: Record<string, { icon: string; bg: string; color: string; label: string }> = {
    food:           { icon: '🍔', bg: '#fef3c7', color: '#92400e', label: '餐饮' },
    transport:      { icon: '🚇', bg: '#dbeafe', color: '#1e40af', label: '交通' },
    shopping:       { icon: '🛒', bg: '#fce7f3', color: '#9d174d', label: '购物' },
    entertainment:  { icon: '🎬', bg: '#e0e7ff', color: '#3730a3', label: '娱乐' },
    salary:         { icon: '💰', bg: '#d1fae5', color: '#065f46', label: '工资' },
    other:          { icon: '📦', bg: '#f3f4f6', color: '#374151', label: '其他' },
  }





  // ========== 按分类聚合数据（本月支出）==========
  const categoryStats = useMemo(() => {
    const now = dayjs()
    const map: Record<string, { total: number; count: number }> = {}
    // 手写循环替代 transactions.filter().filter().forEach(...)
    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i]
      if (t.kind !== 'expense') continue              // 只看支出
      if (!dayjs(t.date).isSame(now, 'month')) continue // 本月
      const existing = map[t.category]
      if (!existing) {
        map[t.category] = { total: t.amount, count: 1 }
      } else {
        existing.total = existing.total + t.amount
        existing.count = existing.count + 1
      }
    }
    return map
  }, [transactions])







  // ========== 防抖搜索词 ==========
  const debouncedKeyword = useDebounce(filter.keyword, 300)




  // ========== 1. 先过滤 ==========
  const filteredTransactions = useMemo(() => {
    return filterTransactions(transactions, {
      ...filter,
      keyword: debouncedKeyword,
    })
  }, [transactions, filter, debouncedKeyword])  // 修复：加上 filter 依赖








  // ========== 2. 按日期分组（时间线）==========
  // 修复：挪到 sortedTransactions 后面，避免"访问未声明"
  // 修复：删除排序后，直接基于 filteredTransactions 分组
  const groupedByDate = useMemo(() => {
    // 1. 按日期分组（手写循环，替代 filteredTransactions.forEach(...)）
    const groups: Record<string, Transaction[]> = {}
    for (let i = 0; i < filteredTransactions.length; i++) {
      const t = filteredTransactions[i]
      const dateKey = dayjs(t.date).format('YYYY-MM-DD')
      const list = groups[dateKey]
      if (list === undefined) {
        groups[dateKey] = [t]
      } else {
        list[list.length] = t
      }
    }

    // 2. 把日期键整理成数组（手写，替代 Object.entries(...)）
    const dateKeys: string[] = []
    for (const key in groups) {
      dateKeys[dateKeys.length] = key
    }

    // 3. 按日期字符串降序排序（手写选择排序，替代 .sort()）
    //    新的日期排前面，所以用 localeCompare 返回 < 0 的判定
    for (let i = 0; i < dateKeys.length - 1; i++) {
      let maxIdx = i
      for (let j = i + 1; j < dateKeys.length; j++) {
        if (dateKeys[maxIdx].localeCompare(dateKeys[j]) < 0) {
          maxIdx = j
        }
      }
      if (maxIdx !== i) {
        const tmp = dateKeys[i]
        dateKeys[i] = dateKeys[maxIdx]
        dateKeys[maxIdx] = tmp
      }
    }

    // 4. 转成 { date, items, total } 数组（手写循环，替代 .map() + .reduce()）
    const result: { date: string; items: Transaction[]; total: number }[] = []
    for (let i = 0; i < dateKeys.length; i++) {
      const date = dateKeys[i]
      const items = groups[date]
      let total = 0
      for (let j = 0; j < items.length; j++) {
        const t = items[j]
        total = total + (t.kind === 'expense' ? -t.amount : t.amount)
      }
      result[result.length] = { date, items, total }
    }
    return result
  }, [filteredTransactions])










  
  return (
    <div>
      {/* ========== 添加按钮 / 表单（可折叠）========== */}
   
        <div
          style={{
            position: 'relative',
            marginBottom: '16px',
            display:showAddForm?"block":"none"
          }}
        >
          <AddForm
            onAdd={(t) => {
              addTransaction(t)
              setShowAddForm(false)  // 提交后自动折叠
            }}
          />
          <button
            onClick={() => setShowAddForm(false)}
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              background: 'var(--bg-color)',
              border: '1px solid var(--border-color)',
              borderRadius: '50%',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              fontSize: '14px',
            }}
            title="关闭"
          >
            ✕
          </button>
        </div>
     
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '16px',
            borderRadius: '8px',
            border: '1px dashed var(--border-color)',
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)',
            fontSize: '14px',
            cursor: 'pointer',
            display: showAddForm?'none':"flex",
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          ➕ 添加交易
        </button>
    












      {/* ============================================== */}
            {/* ========== 分类色块（横滑）========== */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          overflowX: 'auto',       // 关键：横向滚动
          padding: '4px 4px 12px',  // 上下留点空
          marginBottom: '16px',
        }}
      >
        {Object.entries(categoryConfig).map(([key, cfg]) => {
          const stat = categoryStats[key] || { total: 0, count: 0 }
          return (
            <div
              key={key}
              style={{
                minWidth: '140px',           // 固定宽度
                flexShrink: 0,               // 不被压缩
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: cfg.bg,     // 用配置里的背景色
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '28px', marginBottom: '4px' }}>
                {cfg.icon}
              </div>
              <div style={{ fontSize: '13px', color: cfg.color, fontWeight: 600 }}>
                {cfg.label}
              </div>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 700,
                  color: cfg.color,
                  marginTop: '4px',
                }}
              >
                ¥{stat.total.toFixed(2)}
              </div>
              <div style={{ fontSize: '11px', color: cfg.color, opacity: 0.7, marginTop: '2px' }}>
                {stat.count} 笔
              </div>
            </div>
          )
        })}
      </div>













      {/* ============================================ */}

            {/* ========== Hero 统计区 ========== */}
      <div
        style={{
          backgroundColor: 'var(--card-bg)',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '12px',
            color: 'var(--text-primary)',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          📊 本月总览
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',  // 3 列等宽
            gap: '12px',
          }}
        >
          {/* 支出 */}
          <div
            style={{
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: '#fef2f2',  // 浅红背景
              textAlign: 'center',
            }}
          >
            <TrendingDown size={20} color="#ef4444" style={{ margin: '0 auto 4px' }} />
            <div style={{ fontSize: '12px', color: '#991b1b' }}>支出</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#ef4444' }}>
              ¥{monthlyStats.expense.toFixed(2)}
            </div>
          </div>

          {/* 收入 */}
          <div
            style={{
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: '#f0fdf4',  // 浅绿背景
              textAlign: 'center',
            }}
          >
            <TrendingUp size={20} color="#10b981" style={{ margin: '0 auto 4px' }} />
            <div style={{ fontSize: '12px', color: '#065f46' }}>收入</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#10b981' }}>
              ¥{monthlyStats.income.toFixed(2)}
            </div>
          </div>

          {/* 结余 */}
          <div
            style={{
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: monthlyStats.balance >= 0 ? '#eff6ff' : '#fef2f2',
              textAlign: 'center',
            }}
          >
            <Wallet
              size={20}
              color={monthlyStats.balance >= 0 ? '#3b82f6' : '#ef4444'}
              style={{ margin: '0 auto 4px' }}
            />
            <div
              style={{
                fontSize: '12px',
                color: monthlyStats.balance >= 0 ? '#1e40af' : '#991b1b',
              }}
            >
              结余
            </div>
            <div
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: monthlyStats.balance >= 0 ? '#3b82f6' : '#ef4444',
              }}
            >
              ¥{monthlyStats.balance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
      {/* ============================================ */}











      {/* ========== 图表区（不规则布局：饼图 + 趋势图）========== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',  // 12 列网格系统
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        {/* 饼图：占 5 列（中等） */}
        <div style={{ gridColumn: 'span 5' }}>
          <CategoryPieChart />
        </div>

        {/* 趋势图：占 7 列（大） */}
        <div style={{ gridColumn: 'span 7' }}>
          <MonthlyTrendChart />
        </div>
      </div>
      {/* ===================================================== */}

      <FilterBar filter={filter} onFilterChange={setFilter} />

      {/* ========== 按日期分组的时间线列表 ========== */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {groupedByDate.length === 0 ? (
          // 空状态
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--text-tertiary)',
              backgroundColor: 'var(--card-bg)',
              borderRadius: '8px',
            }}
          >
            📭 还没有交易记录
          </div>
        ) : (
          groupedByDate.map((group) => (
            <div key={group.date}>
              {/* 日期标题 + 小计 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  padding: '0 4px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  📅 {formatDateLabel(group.date)}
                  <span
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-tertiary)',
                      fontWeight: 400,
                    }}
                  >
                    {dayjs(group.date).format('MM-DD')}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: group.total >= 0 ? '#10b981' : '#ef4444',
                  }}
                >
                  {group.total >= 0 ? '+' : ''}¥{group.total.toFixed(2)}
                </div>
              </div>

              {/* 这天的交易卡片 */}
              <div
                style={{
                  backgroundColor: 'var(--card-bg)',
                  borderRadius: '8px',
                  boxShadow: 'var(--shadow)',
                  overflow: 'hidden',
                }}
              >
                {(() => {
                  // 折叠逻辑：单日交易 > COLLAPSE_THRESHOLD 条时默认只展示前 N 条
                  const shouldCollapse = group.items.length > COLLAPSE_THRESHOLD
                  const isExpanded = expandedDates.has(group.date)
                  const visibleItems = shouldCollapse && !isExpanded
                    ? sliceRange(group.items, 0, COLLAPSE_THRESHOLD)
                    : group.items
                  const hiddenCount = group.items.length - visibleItems.length

                  return (
                    <>
                      {visibleItems.map((t, index) => {
                        const cfg = categoryConfig[t.category] || categoryConfig.other
                        const isLast = index === visibleItems.length - 1
                        return (
                          <div
                            key={t.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '12px 16px',
                              borderBottom: isLast ? 'none' : '1px solid var(--border-color)',
                            }}
                          >
                            {/* 分类图标 */}
                            <div
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: cfg.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '20px',
                                flexShrink: 0,
                              }}
                            >
                              {cfg.icon}
                            </div>

                            {/* 备注 + 分类 + 时间 */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: '14px',
                                  color: 'var(--text-primary)',
                                  fontWeight: 500,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {t.note || cfg.label}
                              </div>
                              <div
                                style={{
                                  fontSize: '12px',
                                  color: 'var(--text-tertiary)',
                                  marginTop: '2px',
                                }}
                              >
                                {cfg.label} · {dayjs(t.date).format('HH:mm')}
                              </div>
                            </div>

                            {/* 金额 */}
                            <div
                              style={{
                                fontSize: '15px',
                                fontWeight: 600,
                                color: t.kind === 'expense' ? '#ef4444' : '#10b981',
                                flexShrink: 0,
                              }}
                            >
                              {t.kind === 'expense' ? '-' : '+'}¥{t.amount.toFixed(2)}
                            </div>

                            {/* 删除按钮 */}
                            <button
                              onClick={() => {
                                if (confirm('确定删除这笔交易？')) {
                                  deleteTransaction(t.id)
                                }
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--text-tertiary)',
                                cursor: 'pointer',
                                fontSize: '12px',
                                padding: '4px 8px',
                                flexShrink: 0,
                              }}
                            >
                              删除
                            </button>
                          </div>
                        )
                      })}

                      {/* 折叠 / 展开 按钮：仅当单日交易超过阈值时显示 */}
                      {shouldCollapse && (
                        <button
                          onClick={() => {
                            setExpandedDates((prev) => {
                              const next = new Set(prev)
                              if (next.has(group.date)) {
                                next.delete(group.date)
                              } else {
                                next.add(group.date)
                              }
                              return next
                            })
                          }}
                          style={{
                            width: '100%',
                            padding: '10px 16px',
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          {isExpanded
                            ? <>收起 <span style={{ fontSize: '11px' }}>▴</span></>
                            : <>展开全部（还有 {hiddenCount} 条）<span style={{ fontSize: '11px' }}>▾</span></>}
                        </button>
                      )}
                    </>
                  )
                })()}
              </div>
            </div>
          ))
        )}
      </div>
      {/* ================================================== */}













      {/* 搜索结果提示 */}
      {filter.keyword !== '' && (
        <p
          style={{
            textAlign: 'center',
            color: 'var(--text-tertiary)',
            fontSize: '12px',
            marginTop: '8px',
          }}
        >
          {filteredTransactions.length === 0
            ? '没找到匹配的交易'
            : `找到 ${filteredTransactions.length} 笔交易`}
        </p>
      )}
    </div>
  )
}

export default TransactionListPage