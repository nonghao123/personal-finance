// ========== 全站布局 ==========

import { Outlet, NavLink } from 'react-router-dom'
import Header from './Header'
import PerformancePanel from './PerformancePanel'  // ← 新增

const navItems = [
  { to: '/',         label: '首页',   icon: '🏠' },
  { to: '/todo',     label: '待办',   icon: '📝' },
  { to: '/pomodoro', label: '专注',   icon: '🍅' },
  { to: '/list',     label: '记账',   icon: '📋' },
  { to: '/settings', label: '设置',   icon: '⚙️' },
  
]

const headerActions =(
  <nav
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
        }}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({
              maxWidth: '900px',
              marginleft: '20px',   
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 10px',
              borderRadius: '8px',
              color: isActive ? 'var(--accent-blue)' : 'var(--text-tertiary)',
              textDecoration: 'none',
              backgroundColor: isActive ? 'var(--bg-color)' : 'transparent',
              fontSize: '12px',
              transition: 'all 0.15s',
            })}
          >
            <span style={{ fontSize: '20px', marginBottom: '2px' }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
)
function Layout() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Header title="LifeHub"  action={headerActions} />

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

      

      {/* 性能监控面板（浮在右下角） */}
      <PerformancePanel />
    </div>
  )
}

export default Layout