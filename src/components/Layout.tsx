// ========== 全站布局 ==========

import { Outlet, NavLink } from 'react-router-dom'
import Header from './Header'
import PerformancePanel from './PerformancePanel'  // ← 新增

const navItems = [
  { to: '/',         label: '首页',   icon: '🏠' },
  { to: '/list',     label: '明细',   icon: '📋' },
  { to: '/settings', label: '设置',   icon: '⚙️' },
]

function Layout() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Header title="小金库" />

      <main
        style={{
          flex: 1,
          padding: '16px',
          maxWidth: '640px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <Outlet />
      </main>

      <nav
        style={{
          display: 'flex',
          backgroundColor: 'var(--card-bg)',
          borderTop: '1px solid var(--border-color)',
          padding: '8px 0',
          paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
        }}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '4px',
              color: isActive ? 'var(--accent-blue)' : 'var(--text-tertiary)',
              textDecoration: 'none',
              fontSize: '12px',
            })}
          >
            <span style={{ fontSize: '20px', marginBottom: '2px' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* 性能监控面板（浮在右下角） */}
      <PerformancePanel />
    </div>
  )
}

export default Layout