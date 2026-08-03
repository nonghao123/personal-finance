// ========== 设置页 ==========
// 主题 / 预算 / 分类 / 数据 / 关于

import { useRef, useState } from 'react'
import { useTheme } from './contexts/ThemeContext'
import { useBudget } from './contexts/BudgetContext'
import { useCategories } from '../Transaction/contexts/CategoriesContext'
import type { TransactionKind } from '../Transaction/types'
import { exportAllData, importAllData, type ImportSummary } from '../Home/utils/dataIO'
import styles from './Settings.module.css'

function Settings() {
  const { theme, setTheme } = useTheme()
  const { budget, setBudget } = useBudget()
  const { categories, addCategory, removeCategory } = useCategories()

  // 当前选中的菜单项（默认 'appearance'）
  const [activeMenu, setActiveMenu] = useState('appearance')

  // 数据导入相关状态
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  // 分类管理输入
  const [newCatLabel, setNewCatLabel] = useState('')
  const [newCatIcon, setNewCatIcon] = useState('🏷️')
  const [newCatKind, setNewCatKind] = useState<TransactionKind>('expense')

  const handleExport = () => {
    exportAllData()
  }

  const handleImportClick = () => {
    setImportError(null)
    setImportSummary(null)
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const summary = importAllData(text)
      setImportSummary(summary)
      // 让 Context 重新读取 localStorage
      window.setTimeout(() => window.location.reload(), 800)
    } catch (err) {
      const msg = err instanceof Error ? err.message : '未知错误'
      setImportError(msg)
    } finally {
      // 清掉 input，否则连续选同一文件不触发 change
      e.target.value = ''
    }
  }

  const handleAddCategory = () => {
    const label = newCatLabel.trim()
    if (!label) return
    addCategory({ label, icon: newCatIcon || '🏷️', kind: newCatKind })
    setNewCatLabel('')
    setNewCatIcon('🏷️')
  }

  return (
    <div className={styles.layout}>
      {/* ========== 左侧菜单 ========== */}
      <aside className={styles.aside}>
        <h2 className={styles.asideTitle}>⚙️ 设置</h2>

        {[
          { key: 'appearance', label: '外观' },
          { key: 'budget',     label: '预算' },
          { key: 'category',   label: '分类' },
          { key: 'data',       label: '数据' },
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

        {/* --- 分类管理 --- */}
        {activeMenu === 'category' && (
          <div className={styles.card}>
            <div className={styles.cardTitle}>🏷️ 交易分类</div>

            {/* 系统默认分类（只读） */}
            <div className={styles.categoryGroup}>
              <div className={styles.categoryGroupTitle}>系统默认（不可删除）</div>
              {categories.filter((c) => c.isSystem).map((c) => (
                <div key={c.id} className={styles.categoryItem}>
                  <div className={styles.categoryItemIcon} style={{ backgroundColor: c.bg }}>
                    {c.icon}
                  </div>
                  <span className={styles.categoryItemLabel}>{c.label}</span>
                  <span className={styles.categoryItemBadge}>
                    {c.kind === 'expense' ? '支出' : '收入'}
                  </span>
                </div>
              ))}
            </div>

            {/* 自定义分类 */}
            <div className={styles.categoryGroup}>
              <div className={styles.categoryGroupTitle}>我的自定义</div>
              {categories.filter((c) => !c.isSystem).length === 0 ? (
                <p className={styles.hint}>还没有自定义分类，在下面添加一个吧～</p>
              ) : (
                categories.filter((c) => !c.isSystem).map((c) => (
                  <div key={c.id} className={styles.categoryItem}>
                    <div className={styles.categoryItemIcon} style={{ backgroundColor: c.bg }}>
                      {c.icon}
                    </div>
                    <span className={styles.categoryItemLabel}>{c.label}</span>
                    <span className={styles.categoryItemBadge}>
                      {c.kind === 'expense' ? '支出' : '收入'}
                    </span>
                    <button
                      onClick={() => {
                        if (confirm(`确定删除分类"${c.label}"？\n已有的交易仍会保留该分类。`)) {
                          removeCategory(c.id)
                        }
                      }}
                      className={styles.categoryItemDelete}
                    >
                      删除
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* 新增表单 */}
            <div className={styles.categoryGroup}>
              <div className={styles.categoryGroupTitle}>➕ 新增分类</div>
              <div className={styles.categoryAddRow}>
                <input
                  type="text"
                  placeholder="图标（emoji）"
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  className={styles.categoryAddInput}
                  style={{ maxWidth: 80 }}
                  maxLength={2}
                />
                <input
                  type="text"
                  placeholder="分类名称（如：宠物）"
                  value={newCatLabel}
                  onChange={(e) => setNewCatLabel(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddCategory() }}
                  className={styles.categoryAddInput}
                />
                <select
                  value={newCatKind}
                  onChange={(e) => setNewCatKind(e.target.value as TransactionKind)}
                  className={styles.categoryAddSelect}
                >
                  <option value="expense">支出</option>
                  <option value="income">收入</option>
                </select>
                <button
                  onClick={handleAddCategory}
                  className={styles.categoryAddButton}
                >
                  添加
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- 分类管理 --- */}
        {activeMenu === 'category' && (
          <div className={styles.card}>
            <div className={styles.cardTitle}>🏷️ 分类管理</div>

            {/* 已有分类（系统 + 自定义）*/}
            <div className={styles.categoryGroup}>
              <div className={styles.categoryGroupTitle}>支出分类</div>
              {categories.filter((c) => c.kind === 'expense').map((c) => (
                <div key={c.id} className={styles.categoryItem}>
                  <div
                    className={styles.categoryItemIcon}
                    style={{ backgroundColor: c.bg, color: c.color }}
                  >
                    {c.icon}
                  </div>
                  <div className={styles.categoryItemLabel}>{c.label}</div>
                  {c.isSystem ? (
                    <span className={styles.categoryItemBadge}>系统</span>
                  ) : (
                    <button
                      className={styles.categoryItemDelete}
                      onClick={() => {
                        if (confirm(`确定删除分类「${c.label}」？历史交易不受影响。`)) {
                          removeCategory(c.id)
                        }
                      }}
                    >
                      删除
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.categoryGroup}>
              <div className={styles.categoryGroupTitle}>收入分类</div>
              {categories.filter((c) => c.kind === 'income').map((c) => (
                <div key={c.id} className={styles.categoryItem}>
                  <div
                    className={styles.categoryItemIcon}
                    style={{ backgroundColor: c.bg, color: c.color }}
                  >
                    {c.icon}
                  </div>
                  <div className={styles.categoryItemLabel}>{c.label}</div>
                  {c.isSystem ? (
                    <span className={styles.categoryItemBadge}>系统</span>
                  ) : (
                    <button
                      className={styles.categoryItemDelete}
                      onClick={() => {
                        if (confirm(`确定删除分类「${c.label}」？历史交易不受影响。`)) {
                          removeCategory(c.id)
                        }
                      }}
                    >
                      删除
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* 新增 */}
            <div className={styles.categoryGroup}>
              <div className={styles.categoryGroupTitle}>新增自定义分类</div>
              <div className={styles.categoryAddRow}>
                <input
                  type="text"
                  value={newCatLabel}
                  onChange={(e) => setNewCatLabel(e.target.value)}
                  placeholder="分类名"
                  className={styles.categoryAddInput}
                />
                <input
                  type="text"
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  placeholder="图标"
                  maxLength={2}
                  className={styles.categoryAddInput}
                  style={{ maxWidth: '60px' }}
                />
                <select
                  value={newCatKind}
                  onChange={(e) => setNewCatKind(e.target.value as TransactionKind)}
                  className={styles.categoryAddSelect}
                >
                  <option value="expense">支出</option>
                  <option value="income">收入</option>
                </select>
                <button onClick={handleAddCategory} className={styles.categoryAddButton}>
                  添加
                </button>
              </div>
            </div>

            <p className={styles.hint}>
              💡 系统默认分类不能删除；删除自定义分类后，相关交易仍会保留原 id
            </p>
          </div>
        )}

        {/* --- 数据：导入 / 导出 --- */}
        {activeMenu === 'data' && (
          <div className={styles.card}>
            <div className={styles.cardTitle}>💾 数据备份</div>

            <div className={styles.dataRow}>
              <button
                onClick={handleExport}
                className={`${styles.dataButton} ${styles.dataButtonPrimary}`}
              >
                📤 导出全部数据
              </button>
              <button
                onClick={handleImportClick}
                className={styles.dataButton}
              >
                📥 从备份文件导入
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className={styles.dataHiddenInput}
              />
            </div>

            {importSummary && (
              <div className={styles.dataSummary}>
                <div>✅ 导入成功，即将刷新页面…</div>
                <div className={styles.dataSummaryLine}>
                  <span>交易记录</span>
                  <span>{importSummary.transactions} 条</span>
                </div>
                <div className={styles.dataSummaryLine}>
                  <span>待办事项</span>
                  <span>{importSummary.todos} 条</span>
                </div>
                <div className={styles.dataSummaryLine}>
                  <span>专注记录</span>
                  <span>{importSummary.pomodoros} 条</span>
                </div>
                <div className={styles.dataSummaryLine}>
                  <span>预算</span>
                  <span>¥{importSummary.budget}</span>
                </div>
              </div>
            )}

            {importError && (
              <div className={styles.dataError}>
                ❌ 导入失败：{importError}
              </div>
            )}

            <p className={styles.hint}>
              💡 导出文件为 JSON，可保存到云盘或邮箱；导入会覆盖当前所有数据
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