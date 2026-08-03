// ========== 筛选/搜索栏组件 ==========
// 顶部一个搜索框 + 类别下拉 + 类型 Tab

import type { FilterOptions } from '../utils/filter'
import { defaultFilter } from '../utils/filter'

// 组件 props：当前筛选条件 + 改变时的回调
interface FilterBarProps {
  filter: FilterOptions
  onFilterChange: (filter: FilterOptions) => void
}





function FilterBar({ filter, onFilterChange }: FilterBarProps) {
  // 工具函数：更新筛选条件中的某一项
  const updateFilter = <K extends keyof FilterOptions>(
    key: K,
    value: FilterOptions[K]
  ) => {
    onFilterChange({ ...filter, [key]: value })
    //                ↑ 展开旧 filter，覆盖指定字段
  }



  
  return (
    <div
      style={{
        backgroundColor: 'var(--card-bg)',
        borderRadius: '8px',
        padding: '12px',
        marginBottom: '12px',
        boxShadow: 'var(--shadow)',
      }}
    >



      {/* ========== 搜索框 ========== */}
      <input
        type="text"
        placeholder="🔍 搜索备注..."
        value={filter.keyword}
        // 受控组件：value 绑 state，onChange 更新 state
        onChange={(e) => updateFilter('keyword', e.target.value)}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: '1px solid var(--input-border)',
          borderRadius: '6px',
          fontSize: '14px',
          marginBottom: '8px',
          backgroundColor: 'var(--card-bg)',
          color: 'var(--text-primary)',
        }}
      />




      {/* ========== 类别下拉 ========== */}
      <select
        value={filter.category}
        onChange={(e) => updateFilter('category', e.target.value as any)}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: '1px solid var(--input-border)',
          borderRadius: '6px',
          fontSize: '14px',
          marginBottom: '8px',
          backgroundColor: 'var(--card-bg)',
          color: 'var(--text-primary)',
        }}
      >
        <option value="all">📂 全部类别</option>
        <option value="food">🍔 餐饮</option>
        <option value="transport">🚇 交通</option>
        <option value="shopping">🛍️ 购物</option>
        <option value="entertainment">🎮 娱乐</option>
        <option value="other">📦 其他</option>
        <option value="salary">💼 工资</option>
      </select>



      {/* ========== 类型 Tab（全部/支出/收入） ========== */}
      <div
        style={{
          display: 'flex',
          backgroundColor: 'var(--bg-color)',
          borderRadius: '6px',
          padding: '3px',
        }}
      >
        {(['all', 'expense', 'income'] as const).map((kindOption) => {
          const label = kindOption === 'all' ? '全部' : kindOption === 'expense' ? '支出' : '收入'
          const isActive = filter.kind === kindOption

          return (
            <button
              key={kindOption}
              onClick={() => updateFilter('kind', kindOption)}
              style={{
                flex: 1,
                padding: '6px',
                borderRadius: '4px',
                backgroundColor: isActive ? 'var(--card-bg)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
                fontWeight: isActive ? 600 : 400,
                fontSize: '13px',
                transition: 'all 0.15s',
              }}
            >
              {label}
            </button>
          )
        })}
      </div>






      {/* ========== 金额阈值 + 精确日期（同一行） ========== */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginTop: '8px',
        }}
      >
        {/* 金额阈值：只保留 amount >= minAmount 的记录 */}
        <input
          type="number"
          min="0"
          step="1"
          placeholder="💰 金额 ≥"
          value={filter.minAmount || ''}
          // 受控组件：value 绑 state，onChange 更新 state
          // 留空时存 0（表示不过滤），避免 undefined
          onChange={(e) => {
            const v = e.target.value
            updateFilter('minAmount', v === '' ? 0 : Number(v))
          }}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid var(--input-border)',
            borderRadius: '6px',
            fontSize: '14px',
            backgroundColor: 'var(--card-bg)',
            color: 'var(--text-primary)',
          }}
        />





        {/* 精确日期：只保留 date 前 10 位等于该日期的记录 */}
        <input
          type="date"
          value={filter.specificDate}
          onChange={(e) => updateFilter('specificDate', e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid var(--input-border)',
            borderRadius: '6px',
            fontSize: '14px',
            backgroundColor: 'var(--card-bg)',
            color: 'var(--text-primary)',
          }}
        />
      </div>






      {/* ========== 重置按钮 ========== */}
      {(filter.keyword !== '' ||
        filter.category !== 'all' ||
        filter.kind !== 'all' ||
        filter.minAmount !== 0 ||
        filter.specificDate !== '') && (
        // 有任意筛选条件时，才显示"重置"按钮
        <button
          onClick={() => onFilterChange(defaultFilter)}
          style={{
            marginTop: '8px',
            width: '100%',
            padding: '6px',
            fontSize: '12px',
            color: 'var(--accent-blue)',
            backgroundColor: 'transparent',
          }}
        >
          🔄 重置筛选
        </button>
      )}
    </div>
  )
}

export default FilterBar