// ========== 根组件（路由 + 懒加载）============

import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

import Layout from './components/Layout'

// 改造前：直接 import，所有页面代码打成一个包
// import Home from './pages/Home'

// 改造后：用 lazy 动态导入，每个页面一个独立 chunk
const Home = lazy(() => import('./pages/Home'))
const TransactionListPage = lazy(() => import('./pages/TransactionListPage'))
const TransactionDetail = lazy(() => import('./pages/TransactionDetail'))
const Settings = lazy(() => import('./pages/Settings'))

// 加载时显示的占位符
function LoadingFallback() {
  return (
    <div
      style={{
        padding: '40px',
        textAlign: 'center',
        color: 'var(--text-tertiary)',
      }}
    >
      加载中...
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/list" element={<TransactionListPage />} />
          <Route path="/detail/:id" element={<TransactionDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App