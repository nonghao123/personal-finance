// ========== 设置页 ==========
// 主题 / 预算 / 关于

import { useState, useEffect } from 'react'
import { useTheme } from './contexts/ThemeContext'
import { loadFromStorage, saveToStorage } from '../Home/utils/storage'
import styles from './Settings.module.css'



// 预算的 key（单独存，不跟其他数据混）
const BUDGET_KEY = 'app:budget'

function Settings() {
  const { theme, setTheme } = useTheme()

  // 当前选中的菜单项（默认 'appearance'）
  const [activeMenu, setActiveMenu] = useState('appearance')

  // 预算（从 localStorage 读）
  const [budget, setBudget] = useState<number>(() =>
    loadFromStorage<number>(BUDGET_KEY, 5000)
  )

  // 预算改动时自动保存
  useEffect(() => {
    saveToStorage(BUDGET_KEY, budget)
  }, [budget])

  return (
    <div className={styles.layout}>
      {/* ========== 左侧菜单 ========== */}
      <aside className={styles.aside}>
        <h2 className={styles.asideTitle}>⚙️ 设置</h2>

        {[
          { key: 'appearance', label: '外观' },
          { key: 'budget',     label: '预算' },
          { key: 'about',      label: '关于' },
        ].map((item) => {
          const isActive = activeMenu === item.key
          return (
            <button
              key={item.key}
              onClick={() => setActiveMenu(item.key)}
              className={`${styles.menuItem} ${isActive ? styles.menuItemActive : ''}`}
            >
              {item.label}
            </button>
          )
        })}
      </aside>

      {/* ========== 右侧内容 ========== */}
      <div className={styles.content}>

        {/* --- 外观 --- */}
        {activeMenu === 'appearance' && (
          <div className={styles.card}>
            <div className={styles.cardTitle}>🎨 主题外观</div>
            <div className={styles.themeRow}>
              <button
                onClick={() => setTheme('light')}
                className={`${styles.themeButton} ${theme === 'light' ? styles.themeButtonActive : ''}`}
              >
                ☀️ 浅色模式
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`${styles.themeButton} ${theme === 'dark' ? styles.themeButtonActive : ''}`}
              >
                🌙 深色模式
              </button>
            </div>
          </div>
        )}

        {/* --- 预算 --- */}
        {activeMenu === 'budget' && (
          <div className={styles.card}>
            <div className={styles.cardTitle}>💰 每月预算</div>

            <div className={styles.budgetRow}>
              <span className={styles.budgetIcon}>¥</span>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value) || 0)}
                className={styles.budgetInput}
              />
              <span className={styles.budgetUnit}>元/月</span>
            </div>

            <p className={styles.hint}>
              💡 设置后会在首页显示预算使用进度
            </p>
          </div>
        )}

        {/* --- 关于 --- */}
        {activeMenu === 'about' && (
          <div className={styles.card}>
            <div className={styles.cardTitle}>ℹ️ 关于 LifeHub</div>

            <div className={styles.aboutHero}>
              <div className={styles.aboutTitle}>LifeHub</div>
              <div className={styles.aboutSubtitle}>
                v1.0.0 · 个人效率管理平台
              </div>
            </div>

            <div className={styles.aboutList}>
              <div className={styles.aboutItem}>
                <span className={styles.aboutIcon}>👤</span>
                <span>作者：陈洁</span>
              </div>
              <div className={styles.aboutItem}>
                <span className={styles.aboutIcon}>📅</span>
                <span>发布日期：2026-07-17</span>
              </div>
              <div className={styles.aboutItem}>
                <span className={styles.aboutIcon}>🛠️</span>
                <span>技术栈：React + TypeScript + Vite</span>
              </div>
              <div className={styles.aboutItem}>
                <span className={styles.aboutIcon}>💾</span>
                <span>存储：本地浏览器（localStorage）</span>
              </div>
            </div>

            <div className={styles.aboutFooter}>
              💡 一个简单实用的个人效率管理工具<br />
              整合了记账、待办、专注计时、统计分析
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default Settings
