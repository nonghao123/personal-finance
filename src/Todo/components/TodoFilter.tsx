// ========== Todo 筛选器 ==========
// 底部那排按钮：[全部] [待办] [进行中] [已完成]

// 类型
export type FilterType = 'all' | 'todo' | 'doing' | 'done'




interface TodoFilterProps {
  current: FilterType                                    // 当前选中的筛选
  onChange: (filter: FilterType) => void                 // 切换时回调
  counts: Record<FilterType, number>                     // 各种状态的数量
}





function TodoFilter({ current, onChange, counts }: TodoFilterProps) {
  // 筛选选项配置
  const options: { key: FilterType; label: string }[] = [
    { key: 'all',       label: '全部' },
    { key: 'todo',      label: '待办' },
    { key: 'doing',     label: '进行中' },
    { key: 'done',      label: '已完成' },
  ]


  

  
  return (
    <div
      style={{
        display: 'flex',
        gap: '6px',
        marginBottom: '16px',
        flexWrap: 'wrap',     // 屏幕窄就换行
      }}
    >
      {options.map((opt) => {
        // 当前选中的：高亮 + 不一样的样式
        const isActive = current === opt.key

        return (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            style={{
              padding: '6px 12px',
              borderRadius: '16px',                  // 圆角胶囊
              border: '1px solid var(--border-color)',
              backgroundColor: isActive ? 'var(--accent-blue)' : 'var(--card-bg)',
              color: isActive ? '#ffffff' : 'var(--text-primary)',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            {opt.label} ({counts[opt.key]})
            {/* 显示数量，比如"待办 (3)" */}
          </button>
        )
      })}
    </div>
  )
}

export default TodoFilter
