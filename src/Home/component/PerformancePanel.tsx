// ========== 性能数据查看面板（仅开发用）============
// 在右下角浮一个小按钮，点击看当前的性能数据

import { useState } from 'react'
import { Activity } from 'lucide-react'

interface VitalRecord {
  name: string
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  timestamp: string
}

function PerformancePanel() {
  const [open, setOpen] = useState(false)
  const [vitals, setVitals] = useState<VitalRecord[]>([])

  const loadVitals = () => {
    try {
      const raw = localStorage.getItem('app:vitals')
      setVitals(raw ? JSON.parse(raw) : [])
    } catch {
      setVitals([])
    }
  }

  const ratingColor = (rating: string) => {
    switch (rating) {
      case 'good': return '#10b981'  // 绿
      case 'needs-improvement': return '#f59e0b'  // 黄
      case 'poor': return '#ef4444'  // 红
      default: return '#6b7280'
    }
  }

  const ratingLabel = (rating: string) => {
    switch (rating) {
      case 'good': return '好'
      case 'needs-improvement': return '需改进'
      case 'poor': return '差'
      default: return rating
    }
  }

  return (
    <>
      {/* 浮动按钮 */}
      <button
        onClick={() => {
          setOpen(!open)
          if (!open) loadVitals()
        }}
        style={{
          position: 'fixed',
          right: '16px',
          bottom: '80px',  // 在底部 Tab 上方
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: 'var(--accent-blue)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          zIndex: 100,
        }}
        title="查看性能数据"
      >
        <Activity size={20} />
      </button>

      {/* 面板 */}
      {open && (
        <div
          style={{
            position: 'fixed',
            right: '16px',
            bottom: '140px',
            width: '320px',
            maxHeight: '400px',
            overflow: 'auto',
            backgroundColor: 'var(--card-bg)',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 100,
            padding: '16px',
            fontSize: '13px',
          }}
        >
          <h3 style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>
            📊 性能数据
          </h3>

          {vitals.length === 0 ? (
            <p style={{ color: 'var(--text-tertiary)' }}>
              暂无数据。刷新页面或与页面交互后会自动采集。
            </p>
          ) : (
            <div>
              {vitals.slice().reverse().map((v, i) => (
                <div
                  key={i}
                  style={{
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                      {v.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                      {new Date(v.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {v.name === 'CLS' ? v.value.toFixed(3) : `${Math.round(v.value)}ms`}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: ratingColor(v.rating),
                      }}
                    >
                      {ratingLabel(v.rating)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => {
              localStorage.removeItem('app:vitals')
              setVitals([])
            }}
            style={{
              marginTop: '12px',
              padding: '6px 12px',
              fontSize: '12px',
              color: 'var(--text-tertiary)',
              backgroundColor: 'var(--bg-color)',
              borderRadius: '4px',
            }}
          >
            清空数据
          </button>
        </div>
      )}
    </>
  )
}

export default PerformancePanel