// ========== 排序栏组件 ==========
// 顶部一个下拉框，让用户选择排序方式

import type { SortOption } from '../utils/sort'
import { sortLabels } from '../utils/sort'


// props：当前排序 + 改变时的回调
interface SortBarProps {
  sort: SortOption
  onSortChange: (sort: SortOption) => void
}

function SortBar({ sort, onSortChange }: SortBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px',
        padding: '8px 12px',
        backgroundColor: 'var(--card-bg)',
        borderRadius: '6px',
        boxShadow: 'var(--shadow)',
      }}
    >
      {/* 标签 */}
      <span
        style={{
          fontSize: '13px',
          color: 'var(--text-secondary)',
          whiteSpace: 'nowrap',  // 不换行
        }}
      >
        排序：
      </span>

      {/* 下拉选择 */}
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortOption)}
        style={{
          flex: 1,
          padding: '4px 8px',
          border: '1px solid var(--input-border)',
          borderRadius: '4px',
          fontSize: '13px',
          backgroundColor: 'var(--card-bg)',
          color: 'var(--text-primary)',
        }}
      >
        {/* 遍历所有排序选项 */}
        {(Object.keys(sortLabels) as SortOption[]).map((option) => (
          <option key={option} value={option}>
            {sortLabels[option]}
          </option>
        ))}
      </select>
    </div>
  )
}

export default SortBar